import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Insulin Inside | India’s Dedicated Diabetes, Insulin & CGM Store',
    short_name: 'Insulin Inside',
    description:
      'Shop genuine FreeStyle Libre 2 Plus, FreeStyle Libre, Sinocare iCan i6, Linx CGM sensors, cold-chain insulins, and Type 1 (TD1) & Type 2 diabetes medicines across India.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F0F9FF',
    theme_color: '#0284C7',
    icons: [
      { src: '/icon', sizes: '512x512', type: 'image/png' },
      { src: '/apple-icon', sizes: '180x180', type: 'image/png' },
    ],
  };
}
