import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/store-catalog';
import { ExpenseReducerView } from '@/components/expense-reducer-view';

export const metadata: Metadata = {
  title: 'Inside Pharmacy — Diabetes Price Comparison & Cost Optimizer | Insulin Inside',
  description:
    'Calculate and reduce monthly CGM & insulin expenses, compare manufacturer MRP vs Insulin Inside direct prices, and find cold-chain pharmacy availability across Telangana & Andhra Pradesh.',
  alternates: { canonical: `${SITE_URL}/savings` },
};

export default function SavingsPage() {
  return (
    <div className="bg-transparent py-10 sm:py-14">
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl space-y-8">
        <div className="space-y-2 max-w-3xl">
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            Compare diabetes costs
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Check prices, estimate your savings and find pharmacies in Telangana and Andhra Pradesh.
          </p>
        </div>

        <ExpenseReducerView />
      </div>
    </div>
  );
}
