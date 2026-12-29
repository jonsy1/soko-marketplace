import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';
import { sendContactMessage } from '@/lib/contactMail';

const WINDOW_MS = 60 * 60 * 1000; // 1 hour
const lastRequest = new Map<string, number>();

// Emails the admin a request to delete the logged-in account. Deletes nothing.
export async function POST() {
  const session = await auth();
  const userId = (session?.user as any)?.id;
  if (!userId) return NextResponse.json({ error: 'LOGIN' }, { status: 401 });

  if (Date.now() - (lastRequest.get(userId) || 0) < WINDOW_MS) {
    return NextResponse.json({ ok: true });
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true, email: true, phone: true, role: true },
  });
  if (!user) return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });

  const sent = await sendContactMessage({
    name: user.name || 'Soko user',
    email: user.email || 'jonson.jackson06@gmail.com',
    message: [
      'OMBI LA KUFUTA AKAUNTI / ACCOUNT DELETION REQUEST',
      `User ID: ${userId}`,
      `Email: ${user.email || '-'}`,
      `Phone: ${user.phone || '-'}`,
      `Role: ${user.role}`,
      'Hakiki oda, salio na kamisheni kabla ya kufuta.',
    ].join('\n'),
  });
  if (!sent) return NextResponse.json({ error: 'SEND' }, { status: 500 });

  lastRequest.set(userId, Date.now());
  return NextResponse.json({ ok: true });
}