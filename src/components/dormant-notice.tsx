import Link from 'next/link';
import { ArrowRight, Store } from 'lucide-react';

export function DormantNotice({ moduleName }: { moduleName: string }) {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-20">
      <div className="max-w-lg w-full bg-white border border-sky-100 rounded-3xl p-8 sm:p-10 text-center shadow-sm space-y-5">
        <span className="inline-block text-xs font-mono font-bold uppercase tracking-wider text-amber-700 bg-amber-50 border border-amber-200 px-3.5 py-1 rounded-full">
          Module Paused · E-Commerce Active
        </span>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
          {moduleName} is Currently Dormant
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          Insulin Inside is focused exclusively on direct-to-patient CGM sensors, cold-chain
          insulins, and Type 1 (TD1) &amp; Type 2 diabetes medicines across India.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
          <Link
            href="/marketplace"
            className="bg-sky-600 hover:bg-sky-700 text-white px-6 py-3 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <Store className="w-4 h-4" /> Shop CGMs &amp; Medicines
          </Link>
          <Link
            href="/"
            className="bg-white border border-sky-200 hover:border-sky-300 text-slate-800 px-6 py-3 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            Back Home <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
