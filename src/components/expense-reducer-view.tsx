'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Calculator,
  CheckCircle2,
  MapPin,
  Phone,
  Search,
  ShieldAlert,
  Sparkles,
  Store,
} from 'lucide-react';
import { ALL_STORE_PRODUCTS } from '@/lib/store-catalog';
import { REGIONAL_CHEMIST_DIRECTORY } from '@/lib/vision2030-data';

export function ExpenseReducerView() {
  // Default illustrative monthly expenditure for a CGM + MDI user
  const [cgmCount, setCgmCount] = useState(2);
  const [currentCgmUnitPrice, setCurrentCgmUnitPrice] = useState(5299);
  const [monthlyInsulin, setMonthlyInsulin] = useState(2400);
  const [monthlyNeedles, setMonthlyNeedles] = useState(650);
  const [monthlyStrips, setMonthlyStrips] = useState(800);
  const [monthlyOther, setMonthlyOther] = useState(500);
  const [preferredSensorId, setPreferredSensorId] = useState('freestyle-libre-2-plus');

  const [priceSearch, setPriceSearch] = useState('');
  const [stateFilter, setStateFilter] = useState<'ALL' | 'Telangana' | 'Andhra Pradesh'>('ALL');
  const [chemistQuery, setChemistQuery] = useState('');
  const [reserveChemist, setReserveChemist] = useState('');
  const [reservePhone, setReservePhone] = useState('');
  const [reserveItem, setReserveItem] = useState('');
  const [reserveStatus, setReserveStatus] = useState<string | null>(null);

  const cgms = useMemo(() => ALL_STORE_PRODUCTS.filter((p) => p.category === 'CGM Sensors'), []);
  const selectedSensor = cgms.find((c) => c.id === preferredSensorId) ?? cgms[0];

  const currentMonthlyTotal =
    cgmCount * currentCgmUnitPrice + monthlyInsulin + monthlyNeedles + monthlyStrips + monthlyOther;
  const currentAnnualTotal = currentMonthlyTotal * 12;

  // Transparent direct price estimate on Insulin Inside (all taxes & courier included)
  const optimizedCgmMonthly = cgmCount * selectedSensor.price;
  // Direct transparent pricing on needles/strips & zero hidden shipping fee
  const estimatedNeedlesSavings = Math.round(monthlyNeedles * 0.15);
  const estimatedStripsSavings = Math.round(monthlyStrips * 0.12);
  const projectedMonthlyTotal =
    optimizedCgmMonthly +
    monthlyInsulin +
    Math.max(0, monthlyNeedles - estimatedNeedlesSavings) +
    Math.max(0, monthlyStrips - estimatedStripsSavings) +
    monthlyOther;
  const monthlySavings = Math.max(0, currentMonthlyTotal - projectedMonthlyTotal);
  const annualSavings = monthlySavings * 12;

  const filteredCatalog = useMemo(() => {
    const q = priceSearch.trim().toLowerCase();
    return ALL_STORE_PRODUCTS.filter((p) =>
      !q
        ? true
        : p.name.toLowerCase().includes(q) ||
          p.composition.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q),
    );
  }, [priceSearch]);

  const filteredChemists = useMemo(() => {
    const q = chemistQuery.trim().toLowerCase();
    return REGIONAL_CHEMIST_DIRECTORY.filter((c) => {
      if (stateFilter !== 'ALL' && c.state !== stateFilter) return false;
      if (!q) return true;
      return (
        c.city.toLowerCase().includes(q) ||
        c.district.toLowerCase().includes(q) ||
        c.pincode.includes(q) ||
        c.stockedLines.toLowerCase().includes(q)
      );
    });
  }, [stateFilter, chemistQuery]);

  const handleReserveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reservePhone.trim() || !reserveItem.trim()) return;
    setReserveStatus('Submitting local reserve request...');
    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `Local Reserve (${reserveChemist || 'TS/AP Desk'})`,
          phone: reservePhone.trim(),
          subject: 'Local Pharmacy Stock Check',
          message: `Chemist: ${reserveChemist || 'Nearest Partner'} | Requested item/city: ${reserveItem.trim()}`,
        }),
      });
      if (res.ok) {
        setReserveStatus('Logged! Our fulfillment coordinator will confirm local stock on WhatsApp/call shortly.');
        setReserveItem('');
      } else {
        setReserveStatus('Could not send request. Please call +91 98490 12345 directly.');
      }
    } catch {
      setReserveStatus('Network error. Please call +91 98490 12345.');
    }
  };

  return (
    <div className="space-y-12">
      {/* 1. REDUCE MY DIABETES EXPENSES CALCULATOR */}
      <section className="bg-white border border-sky-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-700 bg-sky-50 border border-sky-200 px-3 py-1 rounded-full">
              <Calculator className="w-3.5 h-3.5" /> Reduce My Diabetes Expenses
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
              Monthly &amp; Annual Diabetes Cost Optimizer
            </h2>
          </div>
          <p className="text-xs text-slate-500 max-w-xs">
            30-day household budget estimator. Figures reflect retail MRP vs Insulin Inside
            all-inclusive prices (GST &amp; shipping included).
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="cgm-count" className="block text-xs font-bold text-slate-700 mb-1">
                CGM Sensors / Month
              </label>
              <select
                id="cgm-count"
                value={cgmCount}
                onChange={(e) => setCgmCount(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-sky-50/40 text-sm text-slate-900"
              >
                <option value={0}>0 sensors (BGM strips only)</option>
                <option value={1}>1 sensor / month</option>
                <option value={2}>2 sensors / month (28–30 days)</option>
                <option value={3}>3 sensors / month (family)</option>
              </select>
            </div>

            <div>
              <label htmlFor="cgm-current-price" className="block text-xs font-bold text-slate-700 mb-1">
                What you currently pay per sensor (₹)
              </label>
              <input
                id="cgm-current-price"
                type="number"
                min={0}
                value={currentCgmUnitPrice}
                onChange={(e) => setCurrentCgmUnitPrice(Math.max(0, Number(e.target.value)))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-sky-50/40 text-sm font-mono text-slate-900"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="target-sensor" className="block text-xs font-bold text-slate-700 mb-1">
                Compare with Insulin Inside Verified CGM
              </label>
              <select
                id="target-sensor"
                value={preferredSensorId}
                onChange={(e) => setPreferredSensorId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-sky-50/40 text-sm text-slate-900 font-semibold"
              >
                {cgms.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — ₹{c.price.toLocaleString('en-IN')} ({c.wearDays} days · MRP ₹{c.mrp.toLocaleString('en-IN')})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="monthly-insulin" className="block text-xs font-bold text-slate-700 mb-1">
                Monthly Insulin Spend (₹)
              </label>
              <input
                id="monthly-insulin"
                type="number"
                min={0}
                value={monthlyInsulin}
                onChange={(e) => setMonthlyInsulin(Math.max(0, Number(e.target.value)))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-sky-50/40 text-sm font-mono text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="monthly-needles" className="block text-xs font-bold text-slate-700 mb-1">
                Monthly Pen Needles Spend (₹)
              </label>
              <input
                id="monthly-needles"
                type="number"
                min={0}
                value={monthlyNeedles}
                onChange={(e) => setMonthlyNeedles(Math.max(0, Number(e.target.value)))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-sky-50/40 text-sm font-mono text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="monthly-strips" className="block text-xs font-bold text-slate-700 mb-1">
                Monthly Test Strips &amp; Lancets (₹)
              </label>
              <input
                id="monthly-strips"
                type="number"
                min={0}
                value={monthlyStrips}
                onChange={(e) => setMonthlyStrips(Math.max(0, Number(e.target.value)))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-sky-50/40 text-sm font-mono text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="monthly-other" className="block text-xs font-bold text-slate-700 mb-1">
                Other Diabetes Supplies / Hypo Kit (₹)
              </label>
              <input
                id="monthly-other"
                type="number"
                min={0}
                value={monthlyOther}
                onChange={(e) => setMonthlyOther(Math.max(0, Number(e.target.value)))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-sky-50/40 text-sm font-mono text-slate-900"
              />
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#081B33] text-white rounded-3xl p-6 space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-sky-300">
              Your Cost Breakdown
            </p>
            <div className="flex justify-between text-sm border-b border-sky-900/70 pb-3">
              <span className="text-slate-300">Current Monthly Spend</span>
              <span className="font-mono font-bold">₹{currentMonthlyTotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-sm border-b border-sky-900/70 pb-3">
              <span className="text-slate-300">Current Annual Spend</span>
              <span className="font-mono font-bold">₹{currentAnnualTotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-sm border-b border-sky-900/70 pb-3">
              <span className="text-sky-200">With Insulin Inside Direct</span>
              <span className="font-mono font-extrabold text-amber-300">
                ₹{projectedMonthlyTotal.toLocaleString('en-IN')}/mo
              </span>
            </div>

            <div className="bg-emerald-950/70 border border-emerald-700/60 rounded-2xl p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                <Sparkles className="w-4 h-4" /> Estimated Annual Savings
              </div>
              <p className="font-display text-3xl font-extrabold text-white mt-1">
                ₹{annualSavings.toLocaleString('en-IN')} / year
              </p>
              <p className="text-xs text-emerald-200 mt-1">
                ~₹{monthlySavings.toLocaleString('en-IN')}/month saved cleanly with all taxes &amp;
                4–5 day Pan-India courier included.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <Link
                href={`/products/${selectedSensor.id}`}
                className="flex-1 text-center bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-full"
              >
                View {selectedSensor.brand} Offer
              </Link>
              <Link
                href="/access"
                className="flex-1 text-center bg-white/10 hover:bg-white/20 text-white font-bold text-xs px-4 py-2.5 rounded-full"
              >
                Check Free/Govt Schemes
              </Link>
            </div>
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-950 flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <span>
            <strong>Clinical Safety Rule:</strong> Never switch insulin molecules (e.g., Glargine vs
            Degludec or Aspart vs Lispro) or change brands without consulting your treating
            endocrinologist/physician and a licensed pharmacist. Where Jan Aushadhi generic oral
            medicines save more, explore <Link href="/access" className="underline font-bold">Inside Access</Link>.
          </span>
        </div>
      </section>

      {/* 2. PRICE TRANSPARENCY ENGINE (MRP vs INSULIN INSIDE) */}
      <section className="bg-white border border-sky-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-slate-900">
              Transparent Price Comparison Engine (India)
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Manufacturer MRP vs Insulin Inside Direct Price — GST &amp; Pan-India courier included.
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
            <label htmlFor="price-search" className="sr-only">
              Search diabetes product price comparison
            </label>
            <input
              id="price-search"
              type="text"
              value={priceSearch}
              onChange={(e) => setPriceSearch(e.target.value)}
              placeholder="Search Libre, Lantus, salt..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-sky-200 bg-sky-50/40 text-xs text-slate-900"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm min-w-[680px]">
            <thead>
              <tr className="border-b border-sky-100 text-[11px] uppercase font-bold text-slate-500">
                <th className="py-3 pr-4">Product &amp; Salt</th>
                <th className="py-3 pr-4">MRP (India)</th>
                <th className="py-3 pr-4">Insulin Inside Price</th>
                <th className="py-3 pr-4">You Save</th>
                <th className="py-3 pr-4">Cold-Chain / Rx</th>
                <th className="py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-50">
              {filteredCatalog.map((item) => {
                const saving = Math.max(0, item.mrp - item.price);
                return (
                  <tr key={item.id} className="hover:bg-sky-50/40">
                    <td className="py-3 pr-4">
                      <p className="font-bold text-slate-900">{item.name}</p>
                      <p className="text-[11px] text-slate-500">{item.composition} · {item.unitLabel}</p>
                    </td>
                    <td className="py-3 pr-4 font-mono text-slate-500 line-through">
                      ₹{item.mrp.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 pr-4 font-mono font-extrabold text-sky-700">
                      ₹{item.price.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 pr-4 font-mono font-bold text-emerald-700">
                      {saving > 0 ? `Save ₹${saving.toLocaleString('en-IN')}` : 'Direct Fixed'}
                    </td>
                    <td className="py-3 pr-4 text-[11px] font-semibold text-slate-600">
                      {item.coldChain ? '2°C–8°C Cold Pack' : item.storageTempRange}
                      {item.prescriptionRequired ? ' · Rx Verified' : ' · OTC'}
                    </td>
                    <td className="py-3 text-right">
                      <Link
                        href={`/products/${item.id}`}
                        className="inline-block bg-sky-700 hover:bg-sky-800 text-white px-3 py-1.5 rounded-full text-xs font-bold"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. LOCAL CHEMIST AVAILABILITY NETWORK (TELANGANA & AP PILOT) */}
      <section className="bg-white border border-sky-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
              <Store className="w-3.5 h-3.5" /> Local Chemist Network · TS &amp; AP Pilot
            </span>
            <h2 className="font-display text-2xl font-extrabold text-slate-900 mt-2">
              Find &amp; Reserve Verified Cold-Chain Stock Nearby
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Travelling between Hyderabad, Godavarikhani, Warangal, Vizag, or Vijayawada? Check
              verified associate desks and request same-day local reserve.
            </p>
          </div>
          <div className="flex gap-2">
            {(['ALL', 'Telangana', 'Andhra Pradesh'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStateFilter(st)}
                className={`px-3.5 py-2 rounded-full text-xs font-bold cursor-pointer ${
                  stateFilter === st
                    ? 'bg-sky-700 text-white'
                    : 'bg-sky-50 text-slate-700 border border-sky-200 hover:border-sky-400'
                }`}
              >
                {st === 'ALL' ? 'All TS & AP' : st}
              </button>
            ))}
          </div>
        </div>

        <div className="max-w-md relative">
          <MapPin className="w-4 h-4 text-sky-600 absolute left-3.5 top-3 pointer-events-none" />
          <label htmlFor="chemist-search" className="sr-only">
            Filter local pharmacy by city, district, or PIN code
          </label>
          <input
            id="chemist-search"
            type="text"
            value={chemistQuery}
            onChange={(e) => setChemistQuery(e.target.value)}
            placeholder="Filter by Hyderabad, Godavarikhani, 505209, Tresiba..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-sky-200 bg-sky-50/40 text-xs text-slate-900"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredChemists.map((c) => (
            <div key={c.id} className="bg-sky-50/50 border border-sky-100 rounded-2xl p-5 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-slate-900 text-sm">{c.name}</h3>
                  <span className="shrink-0 inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3 h-3" /> 2°C–8°C
                  </span>
                </div>
                <p className="text-xs font-semibold text-sky-800">
                  {c.city} · {c.district}, {c.state} ({c.pincode})
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">{c.stockedLines}</p>
                <p className="text-[11px] font-mono text-slate-500">{c.hours}</p>
              </div>

              <div className="pt-2 border-t border-sky-100 flex items-center justify-between gap-2">
                <a
                  href="tel:+919849012345"
                  className="inline-flex items-center gap-1 text-xs font-bold text-sky-700 hover:underline"
                >
                  <Phone className="w-3.5 h-3.5" /> {c.phone}
                </a>
                <button
                  type="button"
                  onClick={() => setReserveChemist(`${c.city} (${c.pincode})`)}
                  className="text-xs font-bold bg-white border border-sky-200 hover:border-sky-400 text-slate-800 px-3 py-1 rounded-full cursor-pointer"
                >
                  Reserve →
                </button>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleReserveSubmit} className="bg-sky-50 border border-sky-200 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div>
            <label htmlFor="reserve-city" className="block text-xs font-bold text-slate-700 mb-1">
              Selected City / Hub
            </label>
            <input
              id="reserve-city"
              type="text"
              value={reserveChemist}
              onChange={(e) => setReserveChemist(e.target.value)}
              placeholder="e.g. Godavarikhani (505209)"
              className="w-full px-3 py-2 rounded-xl border border-sky-200 bg-white text-xs text-slate-900"
            />
          </div>
          <div>
            <label htmlFor="reserve-item" className="block text-xs font-bold text-slate-700 mb-1">
              Insulin or Sensor Needed *
            </label>
            <input
              id="reserve-item"
              type="text"
              required
              value={reserveItem}
              onChange={(e) => setReserveItem(e.target.value)}
              placeholder="e.g. NovoRapid FlexPen x2"
              className="w-full px-3 py-2 rounded-xl border border-sky-200 bg-white text-xs text-slate-900"
            />
          </div>
          <div>
            <label htmlFor="reserve-phone" className="block text-xs font-bold text-slate-700 mb-1">
              Your Mobile Number *
            </label>
            <input
              id="reserve-phone"
              type="tel"
              required
              value={reservePhone}
              onChange={(e) => setReservePhone(e.target.value)}
              placeholder="+91 98XXXXXXXX"
              className="w-full px-3 py-2 rounded-xl border border-sky-200 bg-white text-xs text-slate-900"
            />
          </div>
          <button
            type="submit"
            className="bg-sky-700 hover:bg-sky-800 text-white font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer"
          >
            Request Stock Hold
          </button>
          {reserveStatus && (
            <p className="sm:col-span-4 text-xs font-semibold text-emerald-800">{reserveStatus}</p>
          )}
        </form>
      </section>
    </div>
  );
}
