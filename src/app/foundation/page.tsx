import type { Metadata } from 'next';
import Link from 'next/link';
import { HandHeart, ShieldCheck } from 'lucide-react';
import { SITE_URL } from '@/lib/store-catalog';
import { EcosystemRequestForm } from '@/components/ecosystem-request-form';

export const metadata: Metadata = {
  title: 'Inside Foundation — Sponsor a Life & Patient Assistance | Insulin Inside',
  description:
    'Nobody should manage diabetes alone due to cost. Explore Sponsor a Sensor, Sponsor a Child, and Sponsor a Month dignity-first patient assistance initiatives.',
  alternates: { canonical: `${SITE_URL}/foundation` },
};

const SPONSOR_PROGRAMS = [
  {
    name: 'Sponsor a Sensor',
    purpose: 'Help an economically constrained Type 1 student or child experience 14–15 days of fingerprick-free glucose visibility.',
  },
  {
    name: 'Sponsor a Month of Essential Supplies',
    purpose: 'Fund verified prescribed insulin, pen needles, and glucose strips for a 30-day cycle.',
  },
  {
    name: 'Sponsor a Child (Pediatric T1D Care)',
    purpose: 'Bridge transport, strips, or supplemental supplies alongside CDiC / government clinic access.',
  },
  {
    name: 'Sponsor Rural Care & Consultations',
    purpose: 'Support cold-chain delivery access and qualified clinician consults in Tier-2/rural districts.',
  },
];

export default function FoundationPage() {
  return (
    <div className="bg-transparent py-10 sm:py-14">
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl space-y-8">
        <div className="space-y-2 max-w-3xl">
          <span className="inline-block bg-white border border-sky-200 text-sky-900 text-xs font-bold uppercase tracking-wider px-3.5 py-1 rounded-full">
            Pillar 05 · Inside Foundation — Affordability, Dignity &amp; Belonging
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            Inside Foundation: Nobody Should Ration Insulin
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Our long-term social impact commitment: structured charitable separation, beneficiary
            dignity protection, and transparent ledger reporting so families in acute financial
            need are connected with verified help.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {SPONSOR_PROGRAMS.map((item) => (
            <div key={item.name} className="bg-white border border-sky-100 rounded-3xl p-6 space-y-2 shadow-xs">
              <div className="flex items-center gap-2 text-sky-700 font-bold text-xs uppercase">
                <HandHeart className="w-4 h-4" /> Sponsor a Life Track
              </div>
              <h2 className="font-display text-xl font-extrabold text-slate-900">{item.name}</h2>
              <p className="text-sm text-slate-600">{item.purpose}</p>
            </div>
          ))}
        </div>

        <div className="bg-[#081B33] text-white rounded-3xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" /> Governance &amp; Transparency Commitment
          </div>
          <h2 className="font-display text-2xl font-extrabold">
            Separate Charitable Accounts &amp; Public Monthly Ledger
          </h2>
          <p className="text-sm text-sky-100 leading-relaxed max-w-3xl">
            Donations and CSR sponsorships are being structured exclusively under separate
            eligible NGO/trust governance — never commingled with commercial store accounts. We
            never expose beneficiary identities or photographs without guardian/patient dignity
            consent, and we never pay commercial middlemen from relief pledges.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/access"
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs px-5 py-2.5 rounded-full"
            >
              Existing Govt &amp; CDiC Free Aid Directory →
            </Link>
          </div>
        </div>

        <EcosystemRequestForm
          title="Apply for Urgent Supply Support or Pledge a Sponsorship"
          subtitle="Patients needing urgent help (first route is PMBJP/CDiC/Govt NCD eligibility check) or families/organizations wishing to sponsor a verified child/student pack."
          subjectOptions={[
            'Foundation — Apply for Patient Assistance',
            'Foundation — Sponsor a Sensor / Month',
            'Foundation — NGO / CSR Partnership Inquiry',
          ]}
          messagePlaceholder="Tell us whether you are requesting emergency assistance (city, age group, prescribed items) or pledging a sponsorship."
          ctaLabel="Submit Foundation Request"
        />
      </div>
    </div>
  );
}
