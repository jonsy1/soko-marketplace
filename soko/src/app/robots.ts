import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/dashboard/', '/checkout', '/account'],
      },
    ],
    sitemap: 'https://www.sokotz.com/sitemap.xml',
  };
}