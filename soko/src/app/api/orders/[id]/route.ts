import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';
import { sendPushToUser } from '@/lib/push';
import { sendEmail, orderStatusEmailForCustomer } from '@/lib/email';
import { createCommissionForOrder, settleDueCommissions } from '@/lib/commission';

const VALID_NEXT_STATUS: Record<string, string[]> = {
  NEW: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['READY', 'CANCELLED'],
  READY: ['DELIVERED', 'CANCELLED'],
  DELIVERED: [],
  CANCELLED: [],
};

function escapeHtml(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const session = await auth();
  const userId = (session?.user as any)?.id;
  const role = (session?.user as any)?.role;
  if (!userId) return NextResponse.json({ error: 'You must be logged in.' }, { status: 401 });

  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: {
      business: { select: { id: true, name: true, slug: true, phone: true, location: true, ownerId: true } },
      customer: { select: { id: true, name: true, phone: true } },
      items: { include: { product: { select: { id: true, name: true, imageUrl: true } } } },
    },
  });

  if (!order) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });

  const isSeller = order.business.ownerId === userId;
  const isCustomer = order.customerId === userId;
  if (!isSeller && !isCustomer && role !== 'ADMIN') {
    return NextResponse.json({ error: 'Not authorized.' }, { status: 403 });
  }

  let customerHistory: { previousOrders: number; totalSpent: number } | null = null;
  if (isSeller || role === 'ADMIN') {
    const previous = await prisma.order.findMany({
      where: {
        customerId: order.customerId,
        businessId: order.businessId,
        id: { not: order.id },
      },
      select: { totalPrice: true },
    });
    customerHistory = {
      previousOrders: previous.length,
      totalSpent: previous.reduce((sum, o) => sum + o.totalPrice, 0),
    };
  }

  return NextResponse.json({ ...order, customerHistory });
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const session = await auth();
  const userId = (session?.user as any)?.id;
  const role = (session?.user as any)?.role;
  if (!userId) return NextResponse.json({ error: 'You must be logged in.' }, { status: 401 });

  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: {
      business: { include: { owner: { select: { email: true } } } },
      customer: { select: { name: true, email: true } },
      items: { select: { productId: true, quantity: true } },
    },
  });
  if (!order) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });

  const isSeller = order.business.ownerId === userId;
  const isCustomer = order.customerId === userId;
  if (!isSeller && !isCustomer && role !== 'ADMIN') {
    return NextResponse.json({ error: 'Not authorized.' }, { status: 403 });
  }

  const { status, paymentStatus, cancellationReason } = await req.json();

  const data: any = {};

  if (status) {
    const allowed = ['NEW', 'CONFIRMED', 'PROCESSING', 'READY', 'DELIVERED', 'CANCELLED'];
    if (!allowed.includes(status)) {
      return NextResponse.json({ error: 'Invalid status.' }, { status: 400 });
    }

    if (isCustomer && !isSeller && role !== 'ADMIN') {
      if (status !== 'CANCELLED') {
        return NextResponse.json({ error: 'Customers can only cancel an order.' }, { status: 403 });
      }
      if (order.status !== 'NEW') {
        return NextResponse.json({ error: 'This order can no longer be cancelled.' }, { status: 400 });
      }
    } else {
      const allowedNext = VALID_NEXT_STATUS[order.status] || [];
      if (!allowedNext.includes(status)) {
        return NextResponse.json(
          { error: `Cannot move an order from ${order.status} to ${status}.` },
          { status: 400 }
        );
      }
    }

    if (status === 'CANCELLED' && !cancellationReason) {
      return NextResponse.json({ error: 'A cancellation reason is required.' }, { status: 400 });
    }

    data.status = status;
    if (status === 'CANCELLED') data.cancellationReason = cancellationReason;
    if (status === 'DELIVERED') data.deliveredAt = new Date();
  }

  if (paymentStatus) {
    if (!isSeller && role !== 'ADMIN') {
      return NextResponse.json({ error: 'Not authorized to change payment status.' }, { status: 403 });
    }
    const allowedPayment = ['PENDING', 'PAID', 'FAILED', 'REFUNDED', 'CASH_ON_DELIVERY'];
    if (!allowedPayment.includes(paymentStatus)) {
      return NextResponse.json({ error: 'Invalid payment status.' }, { status: 400 });
    }
    data.paymentStatus = paymentStatus;
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: 'Nothing to update.' }, { status: 400 });
  }

  let updated: any;

  if (status === 'CANCELLED') {
    // Cancel and give the stock back in ONE transaction. The status change only
    // succeeds if the order is not already cancelled, so stock can never be
    // returned twice, even if two requests arrive at the same time.
    try {
      updated = await prisma.$transaction(async (tx) => {
        const changed = await tx.order.updateMany({
          where: { id: params.id, status: { not: 'CANCELLED' } },
          data,
        });
        if (changed.count === 0) {
          throw new Error('ALREADY_CANCELLED');
        }
        for (const item of order.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { quantity: { increment: item.quantity } },
          });
        }
        return tx.order.findUnique({ where: { id: params.id } });
      });
    } catch (err: any) {
      if (err?.message === 'ALREADY_CANCELLED') {
        return NextResponse.json({ error: 'This order is already cancelled.' }, { status: 400 });
      }
      console.error('Cancel order failed:', err);
      return NextResponse.json({ error: 'Could not cancel the order. Please try again.' }, { status: 500 });
    }
  } else {
    updated = await prisma.order.update({ where: { id: params.id }, data });
  }

  // Affiliate commission. Never blocks or breaks the order update.
  try {
    if (status === 'DELIVERED') {
      await createCommissionForOrder(params.id);
    }
    if (status) {
      await settleDueCommissions();
    }
  } catch (err) {
    console.error('Commission step failed (order is fine):', err);
  }

  if (status === 'CONFIRMED') {
    sendPushToUser(order.customerId, {
      title: '✅ Order confirmed!',
      body: `${order.business.name} confirmed your order.`,
      url: '/orders',
    }).catch(() => {});
  }

  // Email the customer on any status change made by the seller/admin (not
  // triggered when the customer themself cancels their own order).
  if (status && (isSeller || role === 'ADMIN') && order.customer.email) {
    const { subject, html } = orderStatusEmailForCustomer({
      orderNumber: order.orderNumber,
      businessName: order.business.name,
      status,
    });
    sendEmail(order.customer.email, subject, html).catch(() => {});
  }

  // When the customer cancels their own order, tell the seller WHY: by email
  // and by push notification.
  if (status === 'CANCELLED' && isCustomer && !isSeller) {
    const orderRef = `#SK-${order.orderNumber.toString().padStart(5, '0')}`;
    const reasonText = String(cancellationReason || '').slice(0, 300);

    if (order.business.owner?.email) {
      const subject = `Order ${orderRef} was cancelled`;
      const html = `
        <div style="font-family: sans-serif; max-width: 480px;">
          <h2>Order cancelled</h2>
          <p><strong>${escapeHtml(order.customer.name || 'A customer')}</strong> cancelled order <strong>${orderRef}</strong>.</p>
          <p><strong>Reason:</strong> ${escapeHtml(reasonText)}</p>
          <p>The stock for this order has been returned to your products automatically.</p>
        </div>
      `;
      sendEmail(order.business.owner.email, subject, html).catch(() => {});
    }

    sendPushToUser(order.business.ownerId, {
      title: `❌ Order ${orderRef} cancelled`,
      body: `Reason: ${reasonText}`,
      url: '/dashboard/business/orders',
    }).catch(() => {});
  }

  return NextResponse.json(updated);
}