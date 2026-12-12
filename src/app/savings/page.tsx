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
          <span className="inline-block bg-white border border-sky-200 text-sky-900 text-xs font-bold uppercase tracking-wider px-3.5 py-1 rounded-full">
            Pillar 01 · Inside Pharmacy Affordability Engine
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            Make Diabetes Manageable &amp; Transparently Affordable
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            See every rupee clearly: compare MRP against Insulin Inside direct prices (all taxes
            and Pan-India courier included), calculate annual savings, or locate cold-chain stock
            across Telangana &amp; Andhra Pradesh.
          </p>
        </div>

        <ExpenseReducerView />
      </div>
    </div>
  );
}
