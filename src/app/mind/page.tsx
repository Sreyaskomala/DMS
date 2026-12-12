import type { Metadata } from 'next';
import Link from 'next/link';
import { Phone, ShieldAlert } from 'lucide-react';
import { SITE_URL } from '@/lib/store-catalog';
import { EcosystemRequestForm } from '@/components/ecosystem-request-form';

export const metadata: Metadata = {
  title: 'Inside Mind — Diabetes Burnout, Peer & Mental Health Support | Insulin Inside',
  description:
    'Compassionate emotional support for diabetes burnout, fear of hypoglycemia, parental stress, and diagnosis anxiety in English, Hindi, and Telugu.',
  alternates: { canonical: `${SITE_URL}/mind` },
};

export default function MindPage() {
  return (
    <div className="bg-transparent py-10 sm:py-14">
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl space-y-8">
        <div className="space-y-2 max-w-3xl">
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            Emotional support
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Talk to a peer in English, Hindi or Telugu, or ask for a therapist referral.
          </p>
        </div>

        {/* TELE MANAS URGENT CRISIS BANNER */}
        <div className="bg-[#081B33] text-white rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-6 h-6 text-amber-300 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display font-bold text-base sm:text-lg">
                Need urgent support?
              </h2>
              <p className="text-xs sm:text-sm text-sky-100 mt-1">
                Tele MANAS offers free, confidential counselling in multiple languages, 24/7 in India.
                For a crisis, call directly instead of waiting for a callback.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 text-xs font-bold">
            <a href="tel:14416" className="bg-amber-400 hover:bg-amber-300 text-slate-950 px-4 py-2.5 rounded-full inline-flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5" /> Tele MANAS 14416
            </a>
          </div>
        </div>

        <Link href="/community" className="block rounded-3xl border border-sky-200 bg-white p-6 hover:border-sky-500">
          <h2 className="font-display text-xl font-bold text-sky-800">Community Connect →</h2>
          <p className="mt-2 text-sm text-slate-700">
            How do you handle burnout, a new diagnosis or an awkward question at work?
            Choose a group discussion or suggest your own topic.
          </p>
        </Link>

        <EcosystemRequestForm
          title="Talk to someone"
          subtitle="Peer calls are free. Volunteers share experiences and cannot prescribe treatment. Ask about fees for therapist referrals."
          subjectOptions={[
            'Inside Mind — Free Peer Listening Call',
            'Inside Mind — Subsidized Therapist Referral',
          ]}
          messagePlaceholder="I’d prefer a call in Telugu after 6 pm."
          ctaLabel="Request a callback"
        />
      </div>
    </div>
  );
}
