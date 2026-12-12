import type { Metadata } from 'next';
import { HeartHandshake, Phone, ShieldAlert, Users } from 'lucide-react';
import { SITE_URL } from '@/lib/store-catalog';
import { EcosystemRequestForm } from '@/components/ecosystem-request-form';

export const metadata: Metadata = {
  title: 'Inside Mind — Diabetes Burnout, Peer & Mental Health Support | Insulin Inside',
  description:
    'Compassionate emotional support for diabetes burnout, fear of hypoglycemia, parental stress, and diagnosis anxiety in English, Hindi, and Telugu.',
  alternates: { canonical: `${SITE_URL}/mind` },
};

const MIND_TOPICS = [
  'Diabetes burnout & daily decision fatigue',
  'Fear of nighttime hypoglycemia / sleeping alone',
  'Post-fluctuation guilt & HbA1c anxiety',
  'Newly diagnosed adjustment & shock',
  'Relationship, marriage & workplace stigma',
  'Parental anxiety & caregiver exhaustion',
];

export default function MindPage() {
  return (
    <div className="bg-transparent py-10 sm:py-14">
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl space-y-8">
        <div className="space-y-2 max-w-3xl">
          <span className="inline-block bg-white border border-sky-200 text-sky-900 text-xs font-bold uppercase tracking-wider px-3.5 py-1 rounded-full">
            Pillar 03 · Inside Mind — Emotional Wellbeing
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            You Are Not Defined by a Glucose Number
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Access to insulin and CGM sensors is half the journey — the invisible emotional load
            matters just as much. Connect safely in English, Hindi, or Telugu without judgment.
          </p>
        </div>

        {/* TELE MANAS URGENT CRISIS BANNER */}
        <div className="bg-[#081B33] text-white rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-6 h-6 text-amber-300 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display font-bold text-base sm:text-lg">
                Immediate Confidential Mental Health Crisis Support (Free, 24×7 India)
              </h2>
              <p className="text-xs sm:text-sm text-sky-100 mt-1">
                Govt. of India <strong>Tele MANAS</strong> offers free, confidential multilingual
                counseling round the clock. Peer volunteers are never a substitute for urgent crisis care.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 text-xs font-bold">
            <a href="tel:14416" className="bg-amber-400 hover:bg-amber-300 text-slate-950 px-4 py-2.5 rounded-full inline-flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5" /> Tele MANAS 14416
            </a>
          </div>
        </div>

        {/* THREE SUPPORT TIERS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white border border-sky-100 rounded-3xl p-6 space-y-2">
            <span className="text-[11px] font-bold uppercase text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
              Tier 1 · Free
            </span>
            <h2 className="font-display text-lg font-extrabold text-slate-900 pt-1 flex items-center gap-2">
              <HeartHandshake className="w-5 h-5 text-sky-600" /> Someone to Talk To
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Trained peer volunteers living with diabetes (with clear safeguarding boundaries and no
              medical prescribing). Available in English, Hindi &amp; Telugu. Also benchmarked with{' '}
              <a
                href="https://www.bluecircle.foundation/projects/buddy-project-helpline"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sky-700 underline font-semibold"
              >
                Blue Circle Buddy Project
              </a>
              .
            </p>
          </div>

          <div className="bg-white border border-sky-100 rounded-3xl p-6 space-y-2">
            <span className="text-[11px] font-bold uppercase text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
              Tier 2 · Free
            </span>
            <h2 className="font-display text-lg font-extrabold text-slate-900 pt-1 flex items-center gap-2">
              <Users className="w-5 h-5 text-sky-600" /> Facilitated Peer Circles
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Weekly small-group online &amp; Hyderabad/Vizag sessions for young adults, working
              professionals, and T1D parents to share everyday strategies openly.
            </p>
          </div>

          <div className="bg-white border border-sky-100 rounded-3xl p-6 space-y-2">
            <span className="text-[11px] font-bold uppercase text-sky-800 bg-sky-50 px-2.5 py-0.5 rounded-full">
              Tier 3 · Subsidized / Referral
            </span>
            <h2 className="font-display text-lg font-extrabold text-slate-900 pt-1">
              Qualified Mental Health Therapists
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Warm referrals to licensed psychologists and clinical counselors experienced in chronic
              health anxiety and diabetes distress.
            </p>
          </div>
        </div>

        <div className="bg-white border border-sky-100 rounded-3xl p-6 space-y-3">
          <h2 className="font-display text-lg font-extrabold text-slate-900">
            Topics We Talk About Without Shame
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs font-semibold text-slate-700">
            {MIND_TOPICS.map((topic) => (
              <div key={topic} className="bg-sky-50/70 border border-sky-100 rounded-xl px-4 py-3">
                {topic}
              </div>
            ))}
          </div>
        </div>

        <EcosystemRequestForm
          title="Request a Confidential Peer Listening Call or Circle Invite"
          subtitle="Available in Telugu, Hindi, and English. Share your preferred callback window — avoid posting full medical reports."
          subjectOptions={[
            'Inside Mind — Free Peer Listening Call',
            'Inside Mind — Group Support Circle',
            'Inside Mind — Subsidized Therapist Referral',
          ]}
          messagePlaceholder="Example: Prefer Telugu or English call on weekday evenings around 7 PM; navigating diabetes burnout."
          ctaLabel="Request Confidential Support Callback"
        />
      </div>
    </div>
  );
}
