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
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            Carbs in Indian meals
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Choose foods and portions to estimate carbs and fibre on your plate.
          </p>
        </div>

        <NutritionPlateView />
      </div>
    </div>
  );
}
