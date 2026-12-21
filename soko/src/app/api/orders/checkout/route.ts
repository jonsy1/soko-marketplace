import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';
import { sendPushToUser } from '@/lib/push';
import { sendEmail, newOrderEmailForSeller } from '@/lib/email';
import { getEffectivePrice } from '@/lib/pricing';

function formatTZS(n: number) {
  return 'TZS ' + Math.round(n).toLocaleString('en-US');
}

export async function POST(req: Request) {
  const session = await auth();
  const userId = (session?.user as any)?.id;
  const customerName = (session?.user as any)?.name || 'A customer';
  if (!userId) return NextResponse.json({ error: 'You must be logged in.' }, { status: 401 });

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const { items, deliveryOption, note, refCode } = body || {};
  if (!Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ error: 'Your cart is empty.' }, { status: 400 });
  }

  // Clean the quantities: whole numbers, at least 1. Same product twice is added together.
  const wanted = new Map<string, number>();
  for (const i of items) {
    const productId = typeof i?.productId === 'string' ? i.productId : '';
    const qty = Math.floor(Number(i?.quantity));
    if (!productId || !Number.isFinite(qty) || qty < 1) {
      return NextResponse.json({ error: 'Invalid product or quantity in your cart.' }, { status: 400 });
    }
    wanted.set(productId, (wanted.get(productId) || 0) + qty);
  }

  const products = await prisma.product.findMany({
    where: { id: { in: Array.from(wanted.keys()) } },
    include: { business: { include: { owner: { select: { email: true } } } } },
  });

  type Line = { productId: string; quantity: number; price: number; costPrice: number | null; name: string };
  const byBusiness: Record<string, Line[]> = {};

  for (const [productId, quantity] of Array.from(wanted.entries())) {
    const product = products.find((p) => p.id === productId);
    if (!product || !product.active) {
      return NextResponse.json({ error: 'A product in your cart is no longer available.' }, { status: 400 });
    }
    if (product.business.status !== 'VERIFIED' || !product.business.isOpen) {
      return NextResponse.json({ error: `${product.name} is no longer available from its seller.` }, { status: 400 });
    }
    if (product.quantity < quantity) {
      return NextResponse.json({ error: `Only ${product.quantity} of "${product.name}" in stock.` }, { status: 400 });
    }
    if (!byBusiness[product.businessId]) byBusiness[product.businessId] = [];
    byBusiness[product.businessId].push({
      productId: product.id,
      quantity,
      price: getEffectivePrice(product.price, product.discountPercent),
      costPrice: product.costPrice,
      name: product.name,
    });
  }

  // Affiliate referral: only used for a real, active affiliate who is not the buyer.
  // It is later checked per shop (the affiliate must not own that shop).
  // A bad or missing code never blocks the order.
  let affiliate: { code: string; userId: string } | null = null;
  if (typeof refCode === 'string' && refCode.trim() && refCode.trim().length <= 32) {
    try {
      const found = await prisma.affiliate.findUnique({ where: { code: refCode.trim().toUpperCase() } });
      if (found && found.status === 'ACTIVE' && found.userId !== userId) {
        affiliate = { code: found.code, userId: found.userId };
      }
    } catch (err) {
      console.error('Referral lookup failed (order continues):', err);
    }
  }

  // Step 1: reserve the stock, one atomic step per product. The database only lets
  // this succeed while enough stock is left, so two buyers can never take the same items.
  const reserved: { productId: string; quantity: number }[] = [];
  async function restoreReserved() {
    for (const r of reserved) {
      await prisma.product
        .update({ where: { id: r.productId }, data: { quantity: { increment: r.quantity } } })
        .catch(() => {});
    }
  }

  for (const businessId of Object.keys(byBusiness)) {
    for (const li of byBusiness[businessId]) {
      const res = await prisma.product.updateMany({
        where: { id: li.productId, active: true, quantity: { gte: li.quantity } },
        data: { quantity: { decrement: li.quantity } },
      });
      if (res.count === 0) {
        await restoreReserved();
        return NextResponse.json(
          { error: `"${li.name}" just ran out of stock, or there is not enough left. Please refresh and try again.` },
          { status: 400 }
        );
      }
      reserved.push({ productId: li.productId, quantity: li.quantity });
    }
  }

  // Step 2: create all the orders together. If this fails, give all the stock back.
  const businessIds = Object.keys(byBusiness);
  let createdOrders: any[];
  try {
    createdOrders = await prisma.$transaction(
      businessIds.map((businessId) => {
        const lineItems = byBusiness[businessId];
        const totalPrice = lineItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
        const ownerId = products.find((p) => p.businessId === businessId)?.business.ownerId;
        const referredByCode = affiliate && affiliate.userId !== ownerId ? affiliate.code : null;
        return prisma.order.create({
          data: {
            customerId: userId,
            businessId,
            totalPrice,
            deliveryOption: deliveryOption || 'CUSTOMER_PICKUP',
            note,
            referredByCode,
            items: {
              create: lineItems.map((l) => ({
                productId: l.productId,
                quantity: l.quantity,
                price: l.price,
                costPrice: l.costPrice,
              })),
            },
          },
        });
      })
    );
  } catch (err) {
    console.error('Cart checkout failed, restoring stock:', err);
    await restoreReserved();
    return NextResponse.json({ error: 'Could not place the order. Please try again.' }, { status: 500 });
  }

  // Step 3: tell each seller (push and email). Failures here never break the order.
  for (let idx = 0; idx < businessIds.length; idx++) {
    const businessId = businessIds[idx];
    const lineItems = byBusiness[businessId];
    const order = createdOrders[idx];
    const business = products.find((p) => p.businessId === businessId)?.business;
    if (!business) continue;

    const itemCount = lineItems.reduce((sum, i) => sum + i.quantity, 0);
    const totalPrice = lineItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

    sendPushToUser(business.ownerId, {
      title: '🛍️ New order received!',
      body: `${itemCount} item${itemCount > 1 ? 's' : ''} — ${formatTZS(totalPrice)}`,
      url: '/dashboard/business/orders',
    }).catch(() => {});

    if (business.owner?.email) {
      const { subject, html } = newOrderEmailForSeller({
        orderNumber: order.orderNumber,
        customerName,
        totalPrice,
        itemsSummary: lineItems.map((l) => `${l.quantity}× ${l.name}`).join(', '),
      });
      sendEmail(business.owner.email, subject, html).catch(() => {});
    }
  }

  return NextResponse.json({ orders: createdOrders });
}