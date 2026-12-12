import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/store-catalog';
import { AccessDirectoryView } from '@/components/access-directory-view';

export const metadata: Metadata = {
  title: 'Inside Access — Govt Diabetes Schemes, Jan Aushadhi & NGO Support | Insulin Inside',
  description:
    'Searchable directory of PMBJP Jan Aushadhi Kendras, CDiC India free pediatric insulin clinics, Telangana Rajiv Aarogyasri, Andhra Pradesh NTR Vaidya Seva, and patient helplines.',
  alternates: { canonical: `${SITE_URL}/access` },
};

export default function AccessPage() {
  return (
    <div className="bg-transparent py-10 sm:py-14">
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl space-y-8">
        <div className="space-y-2 max-w-3xl">
          <span className="inline-block bg-white border border-sky-200 text-sky-900 text-xs font-bold uppercase tracking-wider px-3.5 py-1 rounded-full">
            Pillar 11 · Inside Access — Government Schemes &amp; Aid Directory
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            Free &amp; Subsidized Diabetes Care Programs Across India
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Whether or not you ever buy from our pharmacy, nobody in India should go without
            insulin because they didn’t know where free assistance existed.
          </p>
        </div>

        <AccessDirectoryView />
      </div>
    </div>
  );
}
