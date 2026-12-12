import type { Metadata } from 'next';
import Link from 'next/link';
import { Users } from 'lucide-react';
import { SITE_URL } from '@/lib/store-catalog';
import { COMMUNITY_CIRCLES } from '@/lib/vision2030-data';
import { EcosystemRequestForm } from '@/components/ecosystem-request-form';

export const metadata: Metadata = {
  title: 'Inside Community — Patient-Led Diabetes Circles & Buddy Program | Insulin Inside',
  description:
    'Join condition-specific diabetes circles (T1D India, Newly Diagnosed, Parents Circle, Campus Connect, Diabetes at Work) and request a trained diabetes buddy.',
  alternates: { canonical: `${SITE_URL}/community` },
};

export default function CommunityPage() {
  return (
    <div className="bg-transparent py-10 sm:py-14">
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl space-y-8">
        <div className="space-y-2 max-w-3xl">
          <span className="inline-block bg-white border border-sky-200 text-sky-900 text-xs font-bold uppercase tracking-wider px-3.5 py-1 rounded-full">
            Pillar 04 · Inside Community — A Diabetes Family
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            Patient-Led Circles Built Around Real Life in India
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Living with diabetes shouldn’t feel isolating — whether you are newly diagnosed, in
            college hostel life, navigating workplace shifts, or parenting a child with Type 1.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {COMMUNITY_CIRCLES.map((circle) => (
            <div key={circle.name} className="bg-white border border-sky-100 rounded-2xl p-5 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-sky-700">
                <Users className="w-4 h-4" /> Support Circle
              </div>
              <h2 className="font-display text-lg font-extrabold text-slate-900">{circle.name}</h2>
              <p className="text-xs text-slate-600">{circle.audience}</p>
            </div>
          ))}
        </div>

        <div className="bg-sky-50 border border-sky-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs sm:text-sm text-slate-700">
          <span>
            Looking for multilingual psychosocial volunteer helpline support right now? Check{' '}
            <a
              href="https://www.bluecircle.foundation/projects/buddy-project-helpline"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sky-700 font-bold underline"
            >
              Blue Circle Buddy Project Helpline
            </a>{' '}
            or visit <Link href="/mind" className="text-sky-700 font-bold underline">Inside Mind</Link>.
          </span>
        </div>

        <EcosystemRequestForm
          title="Request a Diabetes Buddy or Join a Regional Circle"
          subtitle="Matched by language (Telugu, Hindi, Tamil, English), stage, and life stage (student, working adult, parent/guardian)."
          subjectOptions={[
            'Community — Request a Diabetes Buddy',
            'Community — Join T1D / T2D Regional Circle',
            'Community — Volunteer / Peer Mentor Signup',
          ]}
          messagePlaceholder="Tell us which circle you'd like to join, preferred language, city, and whether you are newly diagnosed or experienced."
          ctaLabel="Join Circle / Request Buddy"
        />
      </div>
    </div>
  );
}
