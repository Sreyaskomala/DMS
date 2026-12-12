'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Scale, ShoppingBag, X } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export function CompareBar() {
  const { compareProducts, toggleCompare, clearCompare, addItem } = useCart();
  const [modalOpen, setModalOpen] = useState(false);

  if (compareProducts.length === 0) return null;

  return (
    <>
      <div className="fixed bottom-4 left-4 right-4 z-40 max-w-4xl mx-auto bg-[#0B2A4A] text-white rounded-2xl px-4 py-3 shadow-xl border border-sky-700 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs">
          <Scale className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="font-bold">
            Compare ({compareProducts.length}/4):
          </span>
          <div className="hidden sm:flex items-center gap-1.5">
            {compareProducts.map((p) => (
              <span
                key={p.id}
                className="bg-white/10 px-2.5 py-0.5 rounded-full text-[11px] flex items-center gap-1"
              >
                {p.name.split('(')[0].trim()}
                <button
                  type="button"
                  onClick={() => toggleCompare(p)}
                  className="hover:text-amber-300 cursor-pointer"
                  aria-label={`Remove ${p.name}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={clearCompare}
            className="text-xs text-sky-200 hover:text-white px-2.5 py-1 cursor-pointer"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs px-4 py-2 rounded-full cursor-pointer"
          >
            Compare Side-by-Side →
          </button>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 flex items-center justify-center p-4">
          <div className="fixed inset-0" onClick={() => setModalOpen(false)} />
          <div className="relative z-10 w-full max-w-5xl bg-white border border-sky-100 rounded-3xl p-6 shadow-2xl max-h-[88vh] overflow-auto space-y-4">
            <div className="flex items-center justify-between border-b border-sky-100 pb-3">
              <h2 className="font-display font-bold text-xl text-slate-900 flex items-center gap-2">
                <Scale className="w-5 h-5 text-sky-600" /> Side-by-Side Comparison
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full border border-sky-200 flex items-center justify-center text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm min-w-[640px]">
                <thead>
                  <tr className="border-b border-sky-100">
                    <th className="py-3 pr-4 text-slate-500 w-36">Parameter</th>
                    {compareProducts.map((p) => (
                      <th key={p.id} className="py-3 px-3 align-top">
                        <div className="relative w-20 h-20 rounded-xl border border-sky-100 bg-white mb-2 p-1">
                          <Image src={p.image} alt={p.name} fill className="object-contain" sizes="80px" />
                        </div>
                        <p className="font-bold text-slate-900 leading-snug">{p.name}</p>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-sky-100 text-xs">
                  <tr>
                    <td className="py-3 font-semibold text-slate-500">All-Inclusive Price</td>
                    {compareProducts.map((p) => (
                      <td key={p.id} className="py-3 px-3 font-mono font-extrabold text-sky-700 text-base">
                        ₹{p.price.toLocaleString('en-IN')}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold text-slate-500">Brand / Manufacturer</td>
                    {compareProducts.map((p) => (
                      <td key={p.id} className="py-3 px-3 text-slate-800 font-semibold">
                        {p.manufacturer}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold text-slate-500">Composition</td>
                    {compareProducts.map((p) => (
                      <td key={p.id} className="py-3 px-3 text-slate-700">
                        {p.composition}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold text-slate-500">Diabetes Target</td>
                    {compareProducts.map((p) => (
                      <td key={p.id} className="py-3 px-3 text-slate-700">
                        {p.target}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold text-slate-500">Pack / Duration</td>
                    {compareProducts.map((p) => (
                      <td key={p.id} className="py-3 px-3 text-slate-700">
                        {p.unitLabel}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold text-slate-500">Cold-Chain / Rx</td>
                    {compareProducts.map((p) => (
                      <td key={p.id} className="py-3 px-3 text-slate-700">
                        {p.coldChain ? '2°C–8°C Cold Pack · ' : 'Ambient · '}
                        {p.prescriptionRequired ? 'Rx Required' : 'No Rx Required'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold text-slate-500">Availability</td>
                    {compareProducts.map((p) => (
                      <td key={p.id} className="py-3 px-3 font-bold">
                        {p.stockQty > 0 ? (
                          <span className="text-emerald-700">In Stock ({p.stockQty})</span>
                        ) : (
                          <span className="text-rose-600">Out of Stock</span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold text-slate-500">Quick Action</td>
                    {compareProducts.map((p) => (
                      <td key={p.id} className="py-3 px-3">
                        <button
                          type="button"
                          disabled={p.stockQty <= 0}
                          onClick={() => {
                            addItem(p, 1, true);
                            setModalOpen(false);
                          }}
                          className="bg-sky-600 hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-400 text-white px-4 py-2 rounded-full font-bold text-xs inline-flex items-center gap-1 cursor-pointer"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" /> Add
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
