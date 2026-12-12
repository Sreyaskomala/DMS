import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_URL } from '@/lib/store-catalog';
import { COMMUNITY_CIRCLES } from '@/lib/vision2030-data';
import { EcosystemRequestForm } from '@/components/ecosystem-request-form';

export const metadata: Metadata = {
  title: 'Community Connect | Insulin Inside',
  description: 'Choose a diabetes discussion topic, suggest a question or request a peer buddy.',
  alternates: { canonical: `${SITE_URL}/community` },
};

export default function CommunityPage() {
  return (
    <div className="bg-transparent py-10 sm:py-14">
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl space-y-8">
        <div className="space-y-2 max-w-3xl">
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            Community Connect
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Pick a topic and request an invite to talk with others living with diabetes. You can also just listen.
          </p>
        </div>

        <EcosystemRequestForm
          title="What would you like to talk about?"
          subtitle="Peer discussions are for sharing experiences. Please leave treatment decisions to your care team."
          topics={COMMUNITY_CIRCLES}
          subjectOptions={[
            'Community Connect — Discussion invite',
            'Community — Request a Diabetes Buddy',
            'Community — Join T1D / T2D Regional Circle',
            'Community — Volunteer / Peer Mentor Signup',
          ]}
          messagePlaceholder="Tell us your preferred language and when you’re free."
          ctaLabel="Send request"
        />

        <Link href="/mind" className="inline-block font-semibold text-sky-800 underline">
          Prefer a private call? Find emotional support
        </Link>
      </div>
    </div>
  );
}
