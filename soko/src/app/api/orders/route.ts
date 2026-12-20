import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';
import { sendPushToUser } from '@/lib/push';
import { sendEmail, newOrderEmailForSeller } from '@/lib/email';
import { getEffectivePrice } from '@/lib/pricing';

function formatTZS(n: number) {
  return 'TZS ' + Math.round(n).toLocaleString('en-US');
}

export async function GET(req: Request) {
  const session = await auth();
  const userId = (session?.user as any)?.id;
  const role = (session?.user as any)?.role;
  if (!userId) return NextResponse.json({ error: 'You must be logged in.' }, { status: 401 });

  let where: any = {};

  if (role === 'ADMIN') {
    where = {};
  } else if (role === 'BUSINESS') {
    const business = await prisma.business.findUnique({ where: { ownerId: userId } });
    if (!business) return NextResponse.json([]);
    where = { businessId: business.id };
  } else {
    where = { customerId: userId };
  }

  const { searchParams } = new URL(req.url);

  if (searchParams.get('counts') === '1') {
    const grouped = await prisma.order.groupBy({
      by: ['status'],
      where,
      _count: { _all: true },
    });
    const counts: Record<string, number> = {
      NEW: 0, CONFIRMED: 0, PROCESSING: 0, READY: 0, DELIVERED: 0, CANCELLED: 0,
    };
    let all = 0;
    for (const g of grouped) {
      counts[g.status] = g._count._all;
      all += g._count._all;
    }
    return NextResponse.json({ ALL: all, ...counts });
  }

  const status = searchParams.get('status');
  const paymentStatus = searchParams.get('paymentStatus');
  const deliveryOption = searchParams.get('deliveryOption');
  const customerName = searchParams.get('customer');
  const productName = searchParams.get('product');
  const orderNumberQuery = searchParams.get('orderNumber');
  const dateFrom = searchParams.get('dateFrom');
  const dateTo = searchParams.get('dateTo');

  if (status && status !== 'ALL') where.status = status;
  if (paymentStatus) where.paymentStatus = paymentStatus;
  if (deliveryOption) where.deliveryOption = deliveryOption;

  if (customerName) {
    where.customer = { name: { contains: customerName, mode: 'insensitive' } };
  }

  if (productName) {
    where.items = { some: { product: { name: { contains: productName, mode: 'insensitive' } } } };
  }

  if (orderNumberQuery) {
    const digits = orderNumberQuery.replace(/\D/g, '');
    const parsed = parseInt(digits, 10);
    if (!isNaN(parsed)) where.orderNumber = parsed;
  }

  if (dateFrom || dateTo) {
    where.createdAt = {};
    if (dateFrom) where.createdAt.gte = new Date(dateFrom);
    if (dateTo) where.createdAt.lte = new Date(dateTo);
  }

  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      customer: { select: { name: true, phone: true } },
      business: { select: { name: true, slug: true } },
      items: { include: { product: { select: { name: true, imageUrl: true } } } },
    },
    take: 200,
  });

  return NextResponse.json(orders);
}

export async function POST(req: Request) {
  const session = await auth();
  const userId = (session?.user as any)?.id;
  if (!userId) return NextResponse.json({ error: 'You must be logged in.' }, { status: 401 });

  const { productId, quantity: rawQuantity, deliveryOption, note, refCode } = await req.json();
  const quantity = Math.floor(Number(rawQuantity));
  if (!productId || !Number.isFinite(quantity) || quantity < 1) {
    return NextResponse.json({ error: 'Product and quantity are required.' }, { status: 400 });
  }

  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { business: { include: { owner: { select: { email: true } } } } },
  });

  if (!product || !product.active) {
    return NextResponse.json({ error: 'This product is no longer available.' }, { status: 400 });
  }
  if (product.business.status !== 'VERIFIED' || !product.business.isOpen) {
    return NextResponse.json({ error: `${product.name} is no longer available from its seller.` }, { status: 400 });
  }
  if (product.quantity < quantity) {
    return NextResponse.json({ error: `Only ${product.quantity} of "${product.name}" in stock.` }, { status: 400 });
  }

  const effectivePrice = getEffectivePrice(product.price, product.discountPercent);
  const totalPrice = effectivePrice * quantity;

  // Affiliate referral: only recorded when the code belongs to a real, active
  // affiliate who is neither the buyer nor the owner of the shop being bought from.
  // A bad or missing code never blocks the order.
  let referredByCode: string | null = null;
  if (typeof refCode === 'string' && refCode.trim() && refCode.trim().length <= 32) {
    try {
      const affiliate = await prisma.affiliate.findUnique({
        where: { code: refCode.trim().toUpperCase() },
      });
      if (
        affiliate &&
        affiliate.status === 'ACTIVE' &&
        affiliate.userId !== userId &&
        affiliate.userId !== product.business.ownerId
      ) {
        referredByCode = affiliate.code;
      }
    } catch (err) {
      console.error('Referral lookup failed (order continues):', err);
    }
  }

  // Reserve the stock FIRST, in one atomic step. The database only lets this succeed
  // while enough stock is left, so two buyers can never take the same last items.
  const reserved = await prisma.product.updateMany({
    where: { id: product.id, active: true, quantity: { gte: quantity } },
    data: { quantity: { decrement: quantity } },
  });
  if (reserved.count === 0) {
    return NextResponse.json(
      { error: `"${product.name}" just ran out of stock, or there is not enough left. Please refresh and try again.` },
      { status: 400 }
    );
  }

  let order: any;
  try {
    order = await prisma.order.create({
      data: {
        customerId: userId,
        businessId: product.businessId,
        totalPrice,
        deliveryOption: deliveryOption || 'CUSTOMER_PICKUP',
        note,
        referredByCode,
        items: {
          create: [
            {
              productId: product.id,
              quantity,
              price: effectivePrice,
              costPrice: product.costPrice,
            },
          ],
        },
      },
      include: { customer: { select: { name: true } } },
    });
  } catch (err) {
    // The order could not be saved, so give the reserved stock back.
    console.error('Order creation failed, restoring stock:', err);
    await prisma.product
      .update({ where: { id: product.id }, data: { quantity: { increment: quantity } } })
      .catch(() => {});
    return NextResponse.json({ error: 'Could not place the order. Please try again.' }, { status: 500 });
  }

  sendPushToUser(product.business.ownerId, {
    title: '🛍️ New order received!',
    body: `${quantity} item${quantity > 1 ? 's' : ''} — ${formatTZS(totalPrice)}`,
    url: '/dashboard/business/orders',
  }).catch(() => {});

  if (product.business.owner?.email) {
    const { subject, html } = newOrderEmailForSeller({
      orderNumber: order.orderNumber,
      customerName: order.customer.name,
      totalPrice,
      itemsSummary: `${quantity}× ${product.name}`,
    });
    sendEmail(product.business.owner.email, subject, html).catch(() => {});
  }

  return NextResponse.json({ order });
}