import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';

// A seller sees only the wallet of their own shop.
export async function GET() {
  const session = await auth();
  const userId = (session?.user as any)?.id;
  if (!userId) {
    return NextResponse.json({ error: 'You must be logged in.' }, { status: 401 });
  }

  const business = await prisma.business.findUnique({
    where: { ownerId: userId },
    select: { id: true, name: true },
  });
  if (!business) {
    return NextResponse.json({ error: 'You do not have a shop.' }, { status: 404 });
  }

  const wallet = await prisma.sellerWallet.findUnique({
    where: { businessId: business.id },
    select: {
      balance: true,
      transactions: {
        orderBy: { createdAt: 'desc' },
        take: 30,
        select: { id: true, type: true, amount: true, note: true, createdAt: true },
      },
    },
  });

  return NextResponse.json({
    shopName: business.name,
    balance: wallet?.balance ?? 0,
    transactions: wallet?.transactions ?? [],
  });
}