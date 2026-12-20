import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';

// No look-alike characters (O/0, I/1) so codes are easy to read and share.
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function makeCode(len = 6) {
  let out = '';
  for (let i = 0; i < len; i++) {
    out += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  }
  return out;
}

export async function GET() {
  const session = await auth();
  const userId = (session?.user as any)?.id;
  if (!userId) return NextResponse.json({ error: 'You must be logged in.' }, { status: 401 });

  const affiliate = await prisma.affiliate.findUnique({
    where: { userId },
    select: { code: true, status: true, payoutPhone: true, createdAt: true },
  });

  return NextResponse.json({ affiliate });
}

export async function POST() {
  const session = await auth();
  const userId = (session?.user as any)?.id;
  if (!userId) return NextResponse.json({ error: 'You must be logged in.' }, { status: 401 });

  const existing = await prisma.affiliate.findUnique({
    where: { userId },
    select: { code: true, status: true, payoutPhone: true, createdAt: true },
  });
  if (existing) return NextResponse.json({ affiliate: existing });

  // Try a few times in case a random code is already taken.
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      const created = await prisma.affiliate.create({
        data: { userId, code: makeCode() },
        select: { code: true, status: true, payoutPhone: true, createdAt: true },
      });
      return NextResponse.json({ affiliate: created });
    } catch (err: any) {
      // P2002 = unique constraint (code or userId already exists): retry / re-read.
      if (err?.code === 'P2002') {
        const again = await prisma.affiliate.findUnique({
          where: { userId },
          select: { code: true, status: true, payoutPhone: true, createdAt: true },
        });
        if (again) return NextResponse.json({ affiliate: again });
        continue;
      }
      console.error('Affiliate signup failed:', err);
      return NextResponse.json({ error: 'Could not create your affiliate code. Please try again.' }, { status: 500 });
    }
  }

  return NextResponse.json({ error: 'Could not create your affiliate code. Please try again.' }, { status: 500 });
}