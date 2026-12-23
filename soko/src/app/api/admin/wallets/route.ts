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

// Search shops by name (or list shops that already have a wallet) with their balance.
export async function GET(req: Request) {
  const check = await requireAdmin();
  if ('error' in check) return check.error;

  const q = (new URL(req.url).searchParams.get('q') || '').trim();

  const businesses = await prisma.business.findMany({
    where: q
      ? { name: { contains: q, mode: 'insensitive' } }
      : { wallet: { isNot: null } },
    select: {
      id: true,
      name: true,
      location: true,
      wallet: { select: { balance: true } },
    },
    orderBy: { name: 'asc' },
    take: 20,
  });

  return NextResponse.json(businesses);
}

// Add money to a shop wallet after the seller has paid you (mobile money).
export async function POST(req: Request) {
  const check = await requireAdmin();
  if ('error' in check) return check.error;

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const businessId = typeof body?.businessId === 'string' ? body.businessId : '';
  const amount = Number(body?.amount);
  const note = typeof body?.note === 'string' ? body.note.trim().slice(0, 200) : '';

  if (!businessId) {
    return NextResponse.json({ error: 'Choose a shop.' }, { status: 400 });
  }
  if (!Number.isInteger(amount) || amount < 1000 || amount > 50000000) {
    return NextResponse.json(
      { error: 'Amount must be a whole number from 1,000 to 50,000,000.' },
      { status: 400 }
    );
  }

  const business = await prisma.business.findUnique({
    where: { id: businessId },
    select: { id: true, name: true },
  });
  if (!business) {
    return NextResponse.json({ error: 'Shop not found.' }, { status: 404 });
  }

  try {
    const wallet = await prisma.$transaction(async (tx) => {
      const w = await tx.sellerWallet.upsert({
        where: { businessId },
        create: { businessId, balance: amount },
        update: { balance: { increment: amount } },
      });
      await tx.walletTransaction.create({
        data: { walletId: w.id, type: 'TOPUP', amount, note: note || null },
      });
      return w;
    });
    return NextResponse.json({ id: business.id, name: business.name, balance: wallet.balance });
  } catch (err) {
    console.error('Wallet top-up failed:', err);
    return NextResponse.json({ error: 'Could not add the balance. Please try again.' }, { status: 500 });
  }
}