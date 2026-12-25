import { prisma } from '@/lib/prisma';

const AFFILIATE_SHARE = 0.7;
const HOLD_DAYS = 7;

// Called when an order becomes DELIVERED. Safe to call twice: one commission per order.
export async function createCommissionForOrder(orderId: string): Promise<void> {
  try {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: { include: { product: { select: { commissionPercent: true } } } },
        business: { select: { id: true, ownerId: true } },
      },
    });
    if (!order || order.status !== 'DELIVERED' || !order.referredByCode) return;

    const affiliate = await prisma.affiliate.findUnique({ where: { code: order.referredByCode } });
    if (!affiliate || affiliate.status !== 'ACTIVE') return;
    // Never pay a commission to the buyer or to the shop owner.
    if (affiliate.userId === order.customerId || affiliate.userId === order.business.ownerId) return;

    let total = 0;
    for (const it of order.items) {
      const pct = it.product?.commissionPercent;
      if (pct && pct >= 3 && pct <= 10) total += it.price * it.quantity * (pct / 100);
    }
    total = Math.round(total);
    if (total < 1) return;

    const affiliateAmount = Math.round(total * AFFILIATE_SHARE);
    const sokoAmount = total - affiliateAmount;
    const availableAt = new Date(Date.now() + HOLD_DAYS * 24 * 60 * 60 * 1000);

    await prisma.commission.create({
      data: {
        orderId: order.id,
        affiliateId: affiliate.id,
        businessId: order.business.id,
        totalAmount: total,
        affiliateAmount,
        sokoAmount,
        availableAt,
        status: 'PENDING',
      },
    });
  } catch (err: any) {
    // P2002 = a commission already exists for this order: fine.
    if (err?.code !== 'P2002') console.error('createCommissionForOrder failed:', err);
  }
}

// Moves due commissions to AVAILABLE by charging the shop wallet.
// If the wallet is too low, the commission stays PENDING and is tried again next time.
export async function settleDueCommissions(): Promise<{ settled: number; waiting: number }> {
  let settled = 0;
  let waiting = 0;

  const due = await prisma.commission.findMany({
    where: { status: 'PENDING', availableAt: { lte: new Date() } },
    include: { order: { select: { status: true } } },
    take: 100,
  });

  for (const c of due) {
    // Cancelled orders earn nothing.
    if (c.order.status === 'CANCELLED') {
      await prisma.commission.updateMany({ where: { id: c.id, status: 'PENDING' }, data: { status: 'CANCELLED' } });
      continue;
    }
    try {
      const ok = await prisma.$transaction(async (tx) => {
        const wallet = await tx.sellerWallet.findUnique({ where: { businessId: c.businessId } });
        if (!wallet) return false;
        // Only succeeds while the balance is enough.
        const charged = await tx.sellerWallet.updateMany({
          where: { id: wallet.id, balance: { gte: c.totalAmount } },
          data: { balance: { decrement: c.totalAmount } },
        });
        if (charged.count === 0) return false;
        const flipped = await tx.commission.updateMany({
          where: { id: c.id, status: 'PENDING' },
          data: { status: 'AVAILABLE' },
        });
        if (flipped.count === 0) throw new Error('ALREADY_SETTLED');
        await tx.walletTransaction.create({
          data: {
            walletId: wallet.id,
            type: 'COMMISSION_CHARGE',
            amount: -c.totalAmount,
            note: 'Affiliate commission, order ' + c.orderId.slice(0, 8),
          },
        });
        return true;
      });
      if (ok) settled++;
      else waiting++;
    } catch (err: any) {
      if (err?.message !== 'ALREADY_SETTLED') console.error('settle commission failed:', err);
    }
  }
  return { settled, waiting };
}