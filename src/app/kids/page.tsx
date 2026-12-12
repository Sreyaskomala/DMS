import type { Metadata } from 'next';
import Link from 'next/link';
import { Backpack, GraduationCap, ShieldCheck } from 'lucide-react';
import { SITE_URL } from '@/lib/store-catalog';
import { EcosystemRequestForm } from '@/components/ecosystem-request-form';

export const metadata: Metadata = {
  title: 'Inside Kids — Children With Type 1 Diabetes & School Care | Insulin Inside',
  description:
    'Parent orientation, clinician-approved school emergency preparedness templates, sports/exam accommodations, and guardian-mediated pediatric Type 1 support in India.',
  alternates: { canonical: `${SITE_URL}/kids` },
};

export default function KidsPage() {
  return (
    <div className="bg-transparent py-10 sm:py-14">
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl space-y-8">
        <div className="space-y-2 max-w-3xl">
          <span className="inline-block bg-white border border-sky-200 text-sky-900 text-xs font-bold uppercase tracking-wider px-3.5 py-1 rounded-full">
            Pillar 10 · Inside Kids — Pediatric &amp; School Support
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            Supporting Children With Diabetes &amp; Their Parents Safely
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Helping families explain Type 1 diabetes to school teachers, prepare safe exam/picnic
            kits, connect with parent mentors, and access pediatric financial assistance.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white border border-sky-100 rounded-3xl p-6 space-y-2">
            <GraduationCap className="w-6 h-6 text-sky-700" />
            <h2 className="font-display text-lg font-extrabold text-slate-900">
              Diabetes-Friendly School Kit
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Practical checklist for class teachers &amp; PT instructors: low-sugar signs, zero
              punishment for restroom/water breaks, and keeping dextrose tablets within reach during
              exams &amp; sports.
            </p>
          </div>

          <div className="bg-white border border-sky-100 rounded-3xl p-6 space-y-2">
            <Backpack className="w-6 h-6 text-sky-700" />
            <h2 className="font-display text-lg font-extrabold text-slate-900">
              Daily School Bag Checklist
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Fast-acting glucose tabs/juice carton, backup glucometer strips, doctor-signed
              individualized emergency action sheet, and spare pen/needle in thermal pouch if
              prescribed at lunch.
            </p>
          </div>

          <div className="bg-white border border-sky-100 rounded-3xl p-6 space-y-2">
            <ShieldCheck className="w-6 h-6 text-emerald-700" />
            <h2 className="font-display text-lg font-extrabold text-slate-900">
              Guardian-Mediated Safeguarding
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              All youth &amp; parent peer mentoring on Insulin Inside requires verified parent or
              legal guardian participation. Explore{' '}
              <Link href="/access" className="text-sky-700 underline font-semibold">
                CDiC India pediatric insulin clinics
              </Link>{' '}
              for free clinical aid.
            </p>
          </div>
        </div>

        <EcosystemRequestForm
          title="Connect With a Parent Mentor or Request School Awareness Materials"
          subtitle="All pediatric support requests are strictly guardian-mediated."
          subjectOptions={[
            'Inside Kids — Parent Mentor Connection',
            'Inside Kids — Teacher & School Awareness Pack',
            'Inside Kids — Pediatric T1D Aid Guidance',
          ]}
          messagePlaceholder="Parent/guardian name, child age group, city, preferred language (Telugu/Hindi/English)."
          ctaLabel="Request Pediatric Support"
        />
      </div>
    </div>
  );
}
