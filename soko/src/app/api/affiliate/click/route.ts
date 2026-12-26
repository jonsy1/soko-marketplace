import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';

const CODE_RE = /^[A-Za-z0-9]{3,32}$/;

// Records one visit through an affiliate link. Stores nothing about the visitor.
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const code = typeof body?.code === 'string' ? body.code.trim().toUpperCase() : '';
    if (!CODE_RE.test(code)) return NextResponse.json({ ok: false }, { status: 400 });

    const affiliate = await prisma.affiliate.findUnique({
      where: { code },
      select: { id: true, userId: true, status: true },
    });
    if (!affiliate || String(affiliate.status) !== 'ACTIVE') {
      return NextResponse.json({ ok: false });
    }

    // Do not count affiliates opening their own link.
    const session = await auth();
    const userId = (session?.user as any)?.id;
    if (userId === affiliate.userId) return NextResponse.json({ ok: false });

    await prisma.affiliateClick.create({ data: { affiliateId: affiliate.id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Affiliate click failed:', err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}