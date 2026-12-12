import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/store-catalog';
import { InsideTrackView } from '@/components/inside-track-view';

export const metadata: Metadata = {
  title: 'Inside Track — Personal Diabetes Dashboard & CGM Analyzer | Insulin Inside',
  description:
    'Log daily blood glucose, meals, carbs, exercise, sleep, and diabetes expenses, review labelled glucose CSV readings, and export structured consultation summaries for your doctor.',
  alternates: { canonical: `${SITE_URL}/track` },
};

export default function InsideTrackPage() {
  return (
    <div className="bg-transparent py-10 sm:py-14">
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl space-y-8">
        <div className="space-y-2 max-w-3xl">
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            Glucose tracker
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Log readings, review a CSV or print a summary for your next appointment.
          </p>
        </div>

        <InsideTrackView />
      </div>
    </div>
  );
}
