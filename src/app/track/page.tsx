import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/store-catalog';
import { InsideTrackView } from '@/components/inside-track-view';

export const metadata: Metadata = {
  title: 'Inside Track — Personal Diabetes Dashboard & CGM Analyzer | Insulin Inside',
  description:
    'Log daily blood glucose, meals, carbs, exercise, sleep, and diabetes expenses, upload LibreView/iCan/Linx CSV reports for Time-in-Range, and export structured consultation summaries for your doctor.',
  alternates: { canonical: `${SITE_URL}/track` },
};

export default function InsideTrackPage() {
  return (
    <div className="bg-transparent py-10 sm:py-14">
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl space-y-8">
        <div className="space-y-2 max-w-3xl">
          <span className="inline-block bg-white border border-sky-200 text-sky-900 text-xs font-bold uppercase tracking-wider px-3.5 py-1 rounded-full">
            Pillar 07 · Inside Track Personal Health Hub
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            Inside Track: Understand Your Glucose &amp; Daily Patterns
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Keep your glucose readings, CGM CSV Time-in-Range summaries, food &amp; activity diary,
            sensor expiry countdown, and doctor consultation report organized in one place.
          </p>
        </div>

        <InsideTrackView />
      </div>
    </div>
  );
}
