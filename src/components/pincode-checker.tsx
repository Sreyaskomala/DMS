'use client';

import { useId, useState } from 'react';
import { AlertCircle, MapPin, Truck } from 'lucide-react';
import {
  evaluatePincodeDelivery,
  type DeliveryQuote,
} from '@/lib/pincode-serviceability';

export function PincodeChecker({ coldChain = false }: { coldChain?: boolean }) {
  const inputId = useId();
  const [pin, setPin] = useState('');
  const [quote, setQuote] = useState<DeliveryQuote | null>(null);

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    setQuote(evaluatePincodeDelivery(pin, coldChain));
  };

  return (
    <div className="bg-sky-50/70 border border-sky-100 rounded-2xl p-4 space-y-2.5">
      <label htmlFor={inputId} className="block text-xs font-bold text-slate-800">
        Check Delivery &amp; Dispatch Date by PIN Code
      </label>
      <form onSubmit={handleCheck} className="flex items-center gap-2">
        <MapPin className="w-4 h-4 text-sky-600 shrink-0" />
        <input
          id={inputId}
          type="text"
          maxLength={6}
          inputMode="numeric"
          value={pin}
          onChange={(e) => {
            setPin(e.target.value.replace(/\D/g, ''));
            if (quote) setQuote(null);
          }}
          placeholder="Enter 6-digit PIN (e.g. 500034)"
          className="flex-1 bg-white border border-sky-200 rounded-lg px-3 py-2 text-xs font-mono text-slate-900 outline-none focus:border-sky-500"
        />
        <button
          type="submit"
          disabled={pin.length !== 6}
          className="px-4 py-2 rounded-lg bg-sky-700 hover:bg-sky-800 disabled:bg-slate-200 disabled:text-slate-500 text-white text-xs font-bold cursor-pointer"
        >
          Check
        </button>
      </form>

      {quote && !quote.serviceable && (
        <div className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <p>{quote.error}</p>
            <p className="text-[11px] font-normal mt-0.5">{quote.thermalNote}</p>
          </div>
        </div>
      )}

      {quote && quote.serviceable && (
        <div className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 space-y-0.5">
          <p className="flex items-center gap-1.5">
            <Truck className="w-4 h-4 shrink-0" />
            <span>
              PIN {quote.pincode} ({quote.regionLabel}): {quote.etaLabel}
            </span>
          </p>
          <p className="text-[11px] font-medium text-emerald-700 pl-5">
            {quote.dispatchWindow} · {quote.thermalNote}
          </p>
        </div>
      )}
    </div>
  );
}
