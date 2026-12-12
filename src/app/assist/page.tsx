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
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            Sensor and travel help
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Draft a sensor replacement request, check travel documents or ask about supplies.
          </p>
        </div>

        <SensorAssistView />
      </div>
    </div>
  );
}
