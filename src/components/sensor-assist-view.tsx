'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCopy,
  LifeBuoy,
  Phone,
  Plane,
  ShieldAlert,
} from 'lucide-react';

interface SensorCase {
  id: string;
  brand: string;
  orderNumber: string;
  lotSerial: string;
  activationDate: string;
  failureDate: string;
  reason: string;
  caseNumber: string;
  status: 'Drafted' | 'Submitted to Manufacturer' | 'Replacement Approved';
}

const CASES_KEY = 'insulin-inside-sensor-cases-v1';

export function SensorAssistView() {
  const [cases, setCases] = useState<SensorCase[]>([]);
  const [brand, setBrand] = useState('Abbott FreeStyle Libre / Libre 2 Plus');
  const [orderNumber, setOrderNumber] = useState('');
  const [lotSerial, setLotSerial] = useState('');
  const [activationDate, setActivationDate] = useState('');
  const [failureDate, setFailureDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [reason, setReason] = useState('Sensor ended early / Signal Loss error before 14–15 days');
  const [patientPhone, setPatientPhone] = useState('');
  const [draftText, setDraftText] = useState('');
  const [copied, setCopied] = useState(false);
  const [deskStatus, setDeskStatus] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CASES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setCases(parsed);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const saveCases = (next: SensorCase[]) => {
    setCases(next);
    try {
      window.localStorage.setItem(CASES_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const generateDraftAndSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = [
      `Subject: Defective / Early-Terminated CGM Sensor Replacement Request — Serial ${lotSerial || '[ENTER SERIAL]'}`,
      ``,
      `Dear Customer Care Team (${brand}),`,
      ``,
      `I am requesting warranty/replacement evaluation for a CGM sensor that failed prior to completing its labelled wear duration.`,
      ``,
      `• Sensor Brand / Model: ${brand}`,
      `• Purchase Invoice / Order Ref: ${orderNumber || 'Insulin Inside Tax Invoice'}`,
      `• Sensor Serial / Lot Number: ${lotSerial}`,
      `• Activation Date: ${activationDate || 'Not noted'}`,
      `• Failure / Signal-Loss Date: ${failureDate}`,
      `• Reported Issue / Error Message: ${reason}`,
      `• Contact Phone: ${patientPhone || 'Please see reply email/number'}`,
      ``,
      `Kindly retain the defective sensor applicator/unit if physical courier pickup or inspection is required and share the Replacement Reference Case Number.`,
    ].join('\n');

    setDraftText(text);
    const newCase: SensorCase = {
      id: `sc-${Date.now()}`,
      brand,
      orderNumber: orderNumber || 'Invoice Ready',
      lotSerial: lotSerial || 'Pending Serial',
      activationDate: activationDate || '—',
      failureDate,
      reason,
      caseNumber: 'Pending Manufacturer Case #',
      status: 'Drafted',
    };
    saveCases([newCase, ...cases]);
  };

  const sendCopyToSupportDesk = async () => {
    if (!patientPhone.trim()) {
      setDeskStatus('Enter your phone number above so our team can assist.');
      return;
    }
    setDeskStatus('Sharing documentation with Insulin Inside Assist desk...');
    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `Sensor Replacement (${brand})`,
          phone: patientPhone.trim(),
          orderId: orderNumber.trim() || undefined,
          subject: 'Failed CGM Sensor Replacement Assistance',
          message: `Brand: ${brand} | Serial: ${lotSerial} | Failed: ${failureDate} | Issue: ${reason}`,
        }),
      });
      if (res.ok) {
        setDeskStatus('Logged! Our team will verify your purchase invoice/batch record and help follow up.');
      } else {
        setDeskStatus('Could not send online — please WhatsApp/call +91 98490 12345.');
      }
    } catch {
      setDeskStatus('Network error — call +91 98490 12345.');
    }
  };

  return (
    <div className="space-y-8">
      {/* MEDICAL EMERGENCY FIRST */}
      <div className="bg-rose-950 text-white rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-rose-800">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-display font-bold text-lg">
              In a Severe Hypoglycemia or DKA Emergency?
            </h2>
            <p className="text-xs sm:text-sm text-rose-100 mt-1">
              Do not wait for online tickets or replacement forms during persistent vomiting,
              ketones, confusion, or loss of consciousness. Seek emergency hospital care right away.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 shrink-0 font-bold text-xs">
          <a href="tel:108" className="bg-rose-600 hover:bg-rose-500 text-white px-4 py-2.5 rounded-full inline-flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5" /> Emergency 108
          </a>
          <a href="tel:112" className="bg-white text-rose-950 hover:bg-rose-100 px-4 py-2.5 rounded-full">
            National 112
          </a>
        </div>
      </div>

      {/* URGENT PATHWAYS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-sky-100 rounded-2xl p-5 space-y-2">
          <h3 className="font-bold text-slate-900 text-sm">Out of Insulin Right Now?</h3>
          <p className="text-xs text-slate-600">
            Check our Telangana &amp; Andhra Pradesh local cold-chain associate desks for same-day
            stock reserve or urgent backup pack.
          </p>
          <Link href="/savings" className="inline-block text-xs font-bold text-sky-700 hover:underline pt-1">
            Check TS/AP Local Pharmacy Stock →
          </Link>
        </div>

        <div className="bg-white border border-sky-100 rounded-2xl p-5 space-y-2">
          <h3 className="font-bold text-slate-900 text-sm">Order Delayed / Cold-Pack Check</h3>
          <p className="text-xs text-slate-600">
            Dispatch window runs Mon–Sat before 3:00 PM IST. Talk directly to our Hyderabad desk
            for courier tracking or thermal pack verification.
          </p>
          <Link href="/contact" className="inline-block text-xs font-bold text-sky-700 hover:underline pt-1">
            Open Direct Fulfillment Support →
          </Link>
        </div>

        <div className="bg-white border border-sky-100 rounded-2xl p-5 space-y-2">
          <h3 className="font-bold text-slate-900 text-sm">Affordability &amp; Urgent Cost Help</h3>
          <p className="text-xs text-slate-600">
            Discover Jan Aushadhi pricing, CDiC pediatric programs, or state hospital NCD
            dispensing centres near your district.
          </p>
          <Link href="/access" className="inline-block text-xs font-bold text-sky-700 hover:underline pt-1">
            Explore Govt &amp; NGO Assistance →
          </Link>
        </div>
      </div>

      {/* SENSOR REPLACEMENT ASSISTANT */}
      <section className="bg-white border border-sky-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-700 bg-sky-50 border border-sky-200 px-3 py-1 rounded-full">
            <LifeBuoy className="w-3.5 h-3.5" /> CGM Sensor Replacement Assistant
          </span>
          <h2 className="font-display text-2xl font-extrabold text-slate-900">
            Generate Manufacturer Sensor Replacement Request &amp; Track Case
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Failed adhesive, early signal termination, or reader error code? Organize serial
            numbers, dates, and tax invoice notes cleanly for Abbott / Sinocare / Linx support.
          </p>
        </div>

        <form onSubmit={generateDraftAndSave} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label htmlFor="assist-brand" className="block text-xs font-bold text-slate-700 mb-1">
              CGM Brand / Model
            </label>
            <select
              id="assist-brand"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-sky-50/40 text-xs text-slate-900"
            >
              <option>Abbott FreeStyle Libre / Libre 2 Plus</option>
              <option>Sinocare iCan i6 CGM</option>
              <option>Linx CGM (Vitatok Compatible)</option>
            </select>
          </div>
          <div>
            <label htmlFor="assist-serial" className="block text-xs font-bold text-slate-700 mb-1">
              Sensor Serial / Lot Number *
            </label>
            <input
              id="assist-serial"
              type="text"
              required
              value={lotSerial}
              onChange={(e) => setLotSerial(e.target.value)}
              placeholder="Found on sensor box / app log"
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-sky-50/40 text-xs font-mono text-slate-900"
            />
          </div>
          <div>
            <label htmlFor="assist-order" className="block text-xs font-bold text-slate-700 mb-1">
              Insulin Inside Order ID (Optional)
            </label>
            <input
              id="assist-order"
              type="text"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="e.g. ORD-..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-sky-50/40 text-xs font-mono text-slate-900"
            />
          </div>
          <div>
            <label htmlFor="assist-activation" className="block text-xs font-bold text-slate-700 mb-1">
              Activation Date
            </label>
            <input
              id="assist-activation"
              type="date"
              value={activationDate}
              onChange={(e) => setActivationDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-sky-50/40 text-xs text-slate-900"
            />
          </div>
          <div>
            <label htmlFor="assist-failure" className="block text-xs font-bold text-slate-700 mb-1">
              Date Sensor Failed
            </label>
            <input
              id="assist-failure"
              type="date"
              value={failureDate}
              onChange={(e) => setFailureDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-sky-50/40 text-xs text-slate-900"
            />
          </div>
          <div>
            <label htmlFor="assist-phone" className="block text-xs font-bold text-slate-700 mb-1">
              Your Mobile Number
            </label>
            <input
              id="assist-phone"
              type="tel"
              value={patientPhone}
              onChange={(e) => setPatientPhone(e.target.value)}
              placeholder="+91 98XXXXXXXX"
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-sky-50/40 text-xs text-slate-900"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label htmlFor="assist-reason" className="block text-xs font-bold text-slate-700 mb-1">
              Failure Reason / App Error Code
            </label>
            <input
              id="assist-reason"
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-sky-50/40 text-xs text-slate-900"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3 flex flex-wrap gap-3">
            <button
              type="submit"
              className="bg-sky-700 hover:bg-sky-800 text-white font-bold text-xs px-5 py-2.5 rounded-full cursor-pointer"
            >
              Generate Replacement Letter &amp; Save Case
            </button>
            <button
              type="button"
              onClick={sendCopyToSupportDesk}
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs px-5 py-2.5 rounded-full cursor-pointer"
            >
              Share Invoice/Serial with Insulin Inside Desk
            </button>
          </div>
        </form>

        {deskStatus && (
          <p className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> {deskStatus}
          </p>
        )}

        {draftText && (
          <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-sky-900">Ready-to-Send Manufacturer Request</span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(draftText);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="inline-flex items-center gap-1 bg-white border border-sky-200 px-3 py-1 rounded-full text-xs font-bold text-sky-800 cursor-pointer"
              >
                <ClipboardCopy className="w-3.5 h-3.5" /> {copied ? 'Copied!' : 'Copy Email Text'}
              </button>
            </div>
            <pre className="text-xs text-slate-800 whitespace-pre-wrap font-mono bg-white border border-sky-100 rounded-xl p-3">
              {draftText}
            </pre>
          </div>
        )}

        {cases.length > 0 && (
          <div className="space-y-2 pt-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Your Recorded Sensor Cases ({cases.length})
            </h3>
            <div className="space-y-2">
              {cases.map((c) => (
                <div key={c.id} className="bg-sky-50/40 border border-sky-100 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <p className="font-bold text-slate-900">
                      {c.brand} · Serial {c.lotSerial}
                    </p>
                    <p className="text-slate-600">
                      Activated {c.activationDate} · Failed {c.failureDate} · {c.reason}
                    </p>
                  </div>
                  <select
                    aria-label={`Status for case ${c.lotSerial}`}
                    value={c.status}
                    onChange={(e) => {
                      const next = cases.map((row) =>
                        row.id === c.id ? { ...row, status: e.target.value as SensorCase['status'] } : row,
                      );
                      saveCases(next);
                    }}
                    className="px-2.5 py-1 rounded-lg border border-sky-200 bg-white font-semibold text-slate-800"
                  >
                    <option value="Drafted">Drafted</option>
                    <option value="Submitted to Manufacturer">Submitted to Manufacturer</option>
                    <option value="Replacement Approved">Replacement Approved</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* TRAVEL WITH INSULIN & CGM GUIDE */}
      <section className="bg-white border border-sky-100 rounded-3xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2 text-sky-700 font-bold text-xs uppercase tracking-wider">
          <Plane className="w-4 h-4" /> Travel With Insulin &amp; CGM Documentation Checklist
        </div>
        <h2 className="font-display text-xl font-extrabold text-slate-900">
          Flying Domestic / International or Travelling Long-Distance by Train/Bus
        </h2>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm text-slate-700">
          <li className="bg-sky-50/50 border border-sky-100 rounded-xl p-4">
            <strong>1. Cabin Carry Only:</strong> Never pack spare insulin vials, pens, or spare CGMs in
            checked aircraft luggage (cargo holds can freeze below 0°C). Keep an evaporative cooler
            wallet (<Link href="/products/frio-duo-cooling-wallet" className="text-sky-700 underline font-semibold">FRIO Duo</Link>) in hand baggage.
          </li>
          <li className="bg-sky-50/50 border border-sky-100 rounded-xl p-4">
            <strong>2. Airport Security &amp; CGMs:</strong> Carry a signed doctor prescription letter
            listing insulin, pen needles, glucagon, and CGM sensors; request visual hand inspection
            if avoiding full-body millimetre-wave scanners per manufacturer instructions.
          </li>
          <li className="bg-sky-50/50 border border-sky-100 rounded-xl p-4">
            <strong>3. Pack 2× Redundancy:</strong> Always travel with double the needles, test strips,
            and fast-acting carbs (<Link href="/products/hypo-rescue-glucose-tabs" className="text-sky-700 underline font-semibold">Dextrose Tablets</Link>), plus a spare sealed insulin pen from an unexpired batch.
          </li>
          <li className="bg-sky-50/50 border border-sky-100 rounded-xl p-4 flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>Never freeze insulin:</strong> Remove gel ice packs after direct chill; never
              let insulin touch bare hotel freezer walls.
            </span>
          </li>
        </ul>
      </section>
    </div>
  );
}
