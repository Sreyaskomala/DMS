'use client';

import { useState } from 'react';
import { MapPin, Truck } from 'lucide-react';

export function PincodeChecker({ coldChain = false }: { coldChain?: boolean }) {
  const [pin, setPin] = useState('');
  const [checkedPin, setCheckedPin] = useState<string | null>(null);

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (/^\d{6}$/.test(pin)) {
      setCheckedPin(pin);
    }
  };

  const isExpress =
    checkedPin &&
    (checkedPin.startsWith('50') || checkedPin.startsWith('53') || checkedPin.startsWith('52'));

  return (
    <div className="bg-sky-50/70 border border-sky-100 rounded-2xl p-3.5 space-y-2">
      <form onSubmit={handleCheck} className="flex items-center gap-2">
        <MapPin className="w-4 h-4 text-sky-600 shrink-0" />
        <input
          type="text"
          maxLength={6}
          value={pin}
          onChange={(e) => {
            setPin(e.target.value.replace(/\D/g, ''));
            if (checkedPin) setCheckedPin(null);
          }}
          placeholder="Enter 6-digit PIN code"
          className="flex-1 bg-white border border-sky-200 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-900 outline-none focus:border-sky-500"
        />
        <button
          type="submit"
          disabled={pin.length !== 6}
          className="px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold cursor-pointer"
        >
          Check
        </button>
      </form>

      {checkedPin && (
        <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
          <Truck className="w-3.5 h-3.5 shrink-0" />
          {isExpress
            ? `PIN ${checkedPin}: Express 1–2 working day delivery (${
                coldChain ? '2°C–8°C gel-packed' : 'free courier'
              })`
            : `PIN ${checkedPin}: Standard 4–5 working day Pan-India delivery (${
                coldChain ? '2°C–8°C thermal box included' : 'free courier'
              })`}
        </p>
      )}
    </div>
  );
}
