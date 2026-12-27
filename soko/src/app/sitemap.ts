import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';

const BASE = 'https://www.sokotz.com';

// Sitemap inajengwa upya mara moja kwa saa, ili isizidishe matumizi ya database
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticPaths = [
    '/',
    '/categories',
    '/nearby',
    '/buyer-tools',
    '/services',
    '/register-business',
    '/affiliate',
    '/scan',
    '/contact',
    '/about',
    '/terms',
    '/privacy',
  ];

  const entries: MetadataRoute.Sitemap = staticPaths.map((p) => ({
    url: `${BASE}${p}`,
    lastModified: now,
    changeFrequency: p === '/' ? 'daily' : 'weekly',
    priority: p === '/' ? 1 : 0.6,
  }));

  try {
    const [categories, businesses, products] = await Promise.all([
      prisma.category.findMany({ select: { slug: true } }),
      prisma.business.findMany({
        where: { status: { not: 'SUSPENDED' } },
        select: { id: true, createdAt: true },
        take: 5000,
      }),
      prisma.product.findMany({
        where: { active: true, business: { status: { not: 'SUSPENDED' } } },
        select: { id: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
        take: 5000,
      }),
    ]);

    for (const c of categories) {
      entries.push({
        url: `${BASE}/categories/${c.slug}`,
        lastModified: now,
        changeFrequency: 'daily',
        priority: 0.7,
      });
    }

    for (const b of businesses) {
      entries.push({
        url: `${BASE}/business/${b.id}`,
        lastModified: b.createdAt,
        changeFrequency: 'weekly',
        priority: 0.7,
      });
    }

    for (const p of products) {
      entries.push({
        url: `${BASE}/products/${p.id}`,
        lastModified: p.createdAt,
        changeFrequency: 'weekly',
        priority: 0.8,
      });
    }
  } catch (e) {
    console.error('sitemap: database error', e);
  }

  return entries;
}