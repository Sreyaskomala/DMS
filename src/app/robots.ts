import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/store-catalog';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/admin/',
          '/pharmacy-portal',
          '/partner-portal',
          '/dashboard',
          '/tracker',
          '/doctors',
          '/community',
          '/donate',
          '/devices',
          '/guides',
          '/library',
          '/resources',
          '/help-grievance',
          '/login',
        ],
      },
      {
        userAgent: ['Googlebot', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot'],
        allow: '/',
        disallow: ['/api/', '/pharmacy-portal', '/partner-portal', '/dashboard', '/tracker'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
