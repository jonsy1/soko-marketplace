import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';

const MIN_PAYOUT = 10000;
// Tanzanian mobile numbers: 07XXXXXXXX, 06XXXXXXXX, 2557XXXXXXXX or +2556XXXXXXXX.
const PHONE_RE = /^(0|255|\+255)[67]\d{8}$/;

// What the affiliate can request now, plus their latest requests.
export async function GET() {
  const session = await auth();
  const userId = (session?.user as any)?.id;
  if (!userId) return NextResponse.json({ error: 'LOGIN' }, { status: 401 });

  const affiliate = await prisma.affiliate.findUnique({
    where: { userId },
    select: { id: true, payoutPhone: true },
  });
  if (!affiliate) return NextResponse.json({ error: 'NOT_ACTIVE' }, { status: 404 });

  const ready = await prisma.commission.aggregate({
    where: { affiliateId: affiliate.id, status: 'AVAILABLE', payoutId: null },
    _sum: { affiliateAmount: true },
  });
  const history = await prisma.payout.findMany({
    where: { affiliateId: affiliate.id },
    orderBy: { createdAt: 'desc' },
    take: 5,
    select: { id: true, amount: true, status: true, note: true, createdAt: true },
  });

  return NextResponse.json({
    min: MIN_PAYOUT,
    requestable: ready._sum.affiliateAmount ?? 0,
    phone: affiliate.payoutPhone || '',
    hasOpen: history.some((p) => String(p.status) === 'REQUESTED'),
    history,
  });
}

// The affiliate asks to be paid. No money is sent here: the admin pays by mobile money.
export async function POST(req: Request) {
  const session = await auth();
  const userId = (session?.user as any)?.id;
  if (!userId) return NextResponse.json({ error: 'LOGIN' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const phone = typeof body?.phone === 'string' ? body.phone.replace(/[\s-]/g, '') : '';
  if (!PHONE_RE.test(phone)) return NextResponse.json({ error: 'PHONE' }, { status: 400 });

  const affiliate = await prisma.affiliate.findUnique({
    where: { userId },
    select: { id: true, status: true },
  });
  if (!affiliate || String(affiliate.status) !== 'ACTIVE') {
    return NextResponse.json({ error: 'NOT_ACTIVE' }, { status: 403 });
  }

  try {
    const amount = await prisma.$transaction(async (tx) => {
      const open = await tx.payout.findFirst({
        where: { affiliateId: affiliate.id, status: 'REQUESTED' },
        select: { id: true },
      });
      if (open) throw new Error('OPEN');

      const ready = await tx.commission.findMany({
        where: { affiliateId: affiliate.id, status: 'AVAILABLE', payoutId: null },
        select: { id: true, affiliateAmount: true },
      });
      const total = ready.reduce((sum, c) => sum + c.affiliateAmount, 0);
      if (total < MIN_PAYOUT) throw new Error('MIN');

      const payout = await tx.payout.create({
        data: { affiliateId: affiliate.id, amount: total, phone },
      });

      // Only take commissions that nobody else has taken in the meantime.
      const linked = await tx.commission.updateMany({
        where: { id: { in: ready.map((c) => c.id) }, payoutId: null },
        data: { payoutId: payout.id },
      });
      if (linked.count !== ready.length) throw new Error('OPEN');

      await tx.affiliate.update({ where: { id: affiliate.id }, data: { payoutPhone: phone } });
      return total;
    });

    return NextResponse.json({ ok: true, amount });
  } catch (err: any) {
    if (err?.message === 'OPEN' || err?.message === 'MIN') {
      return NextResponse.json({ error: err.message }, { status: 409 });
    }
    console.error('Payout request failed:', err);
    return NextResponse.json({ error: 'SERVER' }, { status: 500 });
  }
}