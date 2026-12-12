import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/store-catalog';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin',
          '/admin/',
          '/account',
          '/account/',
          '/checkout',
          '/login',
          '/wishlist',
          '/api/',
          '/pharmacy-portal',
          '/partner-portal',
          '/dashboard',
          '/doctors',
          '/devices',
          '/guides',
          '/library',
          '/resources',
          '/help-grievance',
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
