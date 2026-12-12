import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/store-catalog';
import { SensorAssistView } from '@/components/sensor-assist-view';

export const metadata: Metadata = {
  title: 'Inside Assist — Urgent Diabetes Support, Sensor Replacement & Travel Guide | Insulin Inside',
  description:
    'I Need Help Today hub: emergency 108/112 escalation, CGM sensor replacement request builder & case tracker, urgent local insulin reserves, and airport travel checklists.',
  alternates: { canonical: `${SITE_URL}/assist` },
};

export default function AssistPage() {
  return (
    <div className="bg-transparent py-10 sm:py-14">
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl space-y-8">
        <div className="space-y-2 max-w-3xl">
          <span className="inline-block bg-white border border-sky-200 text-sky-900 text-xs font-bold uppercase tracking-wider px-3.5 py-1 rounded-full">
            Pillar 09 · Inside Assist — I Need Help Today
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            Immediate Help When Sensors Fail or Supplies Run Out
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Built from lived Type 1 experience — generate manufacturer CGM replacement requests,
            locate urgent cold-chain reserves, or get clear travel documentation steps.
          </p>
        </div>

        <SensorAssistView />
      </div>
    </div>
  );
}
