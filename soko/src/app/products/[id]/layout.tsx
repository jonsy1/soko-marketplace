import type { Metadata } from 'next';
import { prisma } from '@/lib/prisma';

const BASE = 'https://www.sokotz.com';

// Gives every product page its own title, description and official (canonical) address.
export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  try {
    const product = await prisma.product.findUnique({
      where: { id: params.id },
      select: {
        name: true,
        imageUrl: true,
        business: { select: { name: true, location: true } },
      },
    });
    if (!product) return {};

    const url = `${BASE}/products/${params.id}`;
    const title = `${product.name} — ${product.business.name} | Soko`;
    const description = `Buy ${product.name} from ${product.business.name}${
      product.business.location ? `, ${product.business.location}` : ''
    } on Soko, Tanzania.`;
    const images = product.imageUrl?.startsWith('http') ? [product.imageUrl] : undefined;

    return {
      title,
      description,
      alternates: { canonical: url },
      openGraph: { title, description, url, images },
    };
  } catch (e) {
    console.error('product metadata: database error', e);
    return {};
  }
}

export default function ProductLayout({ children }: { children: React.ReactNode }) {
  return children;
}