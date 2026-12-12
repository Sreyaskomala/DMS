import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/store-catalog';
import { NutritionPlateView } from '@/components/nutrition-plate-view';

export const metadata: Metadata = {
  title: 'Inside Nutrition — Indian Diabetes Food & Carb Database | Insulin Inside',
  description:
    'Search Indian carbohydrates, calories, protein, and fibre for idli, pesarattu, Hyderabad biryani, chapati, ragi, hostel tiffin, and regional curries with Build My Plate.',
  alternates: { canonical: `${SITE_URL}/nutrition` },
};

export default function NutritionPage() {
  return (
    <div className="bg-transparent py-10 sm:py-14">
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl space-y-8">
        <div className="space-y-2 max-w-3xl">
          <span className="inline-block bg-white border border-sky-200 text-sky-900 text-xs font-bold uppercase tracking-wider px-3.5 py-1 rounded-full">
            Pillar 08 · Inside Nutrition Food &amp; Carb Intelligence
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            India’s Everyday Diabetes Food Database &amp; Build My Plate
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Built for real Indian plates — Telugu breakfast, office lunchboxes, hostel thalis, and
            Telangana/AP favourites with household measures and carb/fibre counts.
          </p>
        </div>

        <NutritionPlateView />
      </div>
    </div>
  );
}
