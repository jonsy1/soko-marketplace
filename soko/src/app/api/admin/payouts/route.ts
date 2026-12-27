import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';

async function requireAdmin() {
  const session = await auth();
  const userId = (session?.user as any)?.id;
  const role = (session?.user as any)?.role;
  if (!userId) {
    return { error: NextResponse.json({ error: 'You must be logged in.' }, { status: 401 }) };
  }
  if (role !== 'ADMIN') {
    return { error: NextResponse.json({ error: 'Not authorized.' }, { status: 403 }) };
  }
  return { userId };
}

// Open requests first, then the latest handled ones.
export async function GET() {
  const check = await requireAdmin();
  if ('error' in check) return check.error;

  const select = {
    id: true,
    amount: true,
    phone: true,
    status: true,
    note: true,
    createdAt: true,
    paidAt: true,
    affiliate: { select: { code: true, user: { select: { name: true, email: true } } } },
  };

  const open = await prisma.payout.findMany({
    where: { status: 'REQUESTED' },
    orderBy: { createdAt: 'asc' },
    select,
  });
  const done = await prisma.payout.findMany({
    where: { status: { in: ['PAID', 'REJECTED'] } },
    orderBy: { createdAt: 'desc' },
    take: 20,
    select,
  });

  return NextResponse.json({ open, done });
}

// Mark a request as paid (after you sent the money) or reject it.
export async function POST(req: Request) {
  const check = await requireAdmin();
  if ('error' in check) return check.error;

  const body = await req.json().catch(() => ({}));
  const payoutId = typeof body?.payoutId === 'string' ? body.payoutId : '';
  const action = body?.action === 'PAID' || body?.action === 'REJECTED' ? body.action : '';
  const note = typeof body?.note === 'string' ? body.note.trim().slice(0, 200) : '';

  if (!payoutId || !action) {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  if (action === 'PAID' && note.length < 4) {
    return NextResponse.json({ error: 'Enter the mobile money transaction reference.' }, { status: 400 });
  }

  try {
    await prisma.$transaction(async (tx) => {
      const changed = await tx.payout.updateMany({
        where: { id: payoutId, status: 'REQUESTED' },
        data: { status: action, note: note || null, paidAt: action === 'PAID' ? new Date() : null },
      });
      if (changed.count !== 1) throw new Error('DONE');

      if (action === 'PAID') {
        await tx.commission.updateMany({ where: { payoutId }, data: { status: 'PAID' } });
      } else {
        await tx.commission.updateMany({ where: { payoutId }, data: { payoutId: null } });
      }
    });
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    if (err?.message === 'DONE') {
      return NextResponse.json({ error: 'This request was already handled.' }, { status: 409 });
    }
    console.error('Payout update failed:', err);
    return NextResponse.json({ error: 'Could not update the request.' }, { status: 500 });
  }
}