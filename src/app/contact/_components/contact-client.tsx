'use client';

import { useState } from 'react';
import { Mail, MapPin, Phone, HeartPulse, CheckCircle2 } from 'lucide-react';

export function ContactClient() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('CGM / Insulin Order Support');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) return;
    setSubmitted(true);
    setName('');
    setEmail('');
    setPhone('');
    setMessage('');
  };

  return (
    <div className="min-h-screen pt-14 pb-24">
      <div className="container mx-auto px-4 sm:px-6 max-w-5xl space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-2 bg-white border border-sky-200 text-sky-700 px-4 py-1.5 rounded-full text-xs font-semibold shadow-xs">
            Direct Store Support · All India Dispatch
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-slate-900">
            Contact <span className="text-sky-600">Insulin Inside</span>
          </h1>
          <p className="text-base text-slate-600">
            Questions about CGM sensor compatibility, prescription verification, bulk clinic orders,
            or tracking your Pan-India shipment? Message us directly.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 bg-white rounded-3xl shadow-sm border border-sky-100 overflow-hidden">
          <div className="lg:col-span-5 bg-gradient-to-br from-sky-600 via-sky-700 to-[#0B2A4A] text-white p-8 flex flex-col justify-between space-y-8">
            <div className="space-y-6">
              <h2 className="font-display text-2xl font-extrabold">Dispatch &amp; Support Desk</h2>
              <div className="space-y-5 text-sm">
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs uppercase font-bold text-sky-200">Order &amp; Rx Desk</p>
                    <p className="font-semibold">+91 98490 12345</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs uppercase font-bold text-sky-200">Support Email</p>
                    <p className="font-semibold">support@insulininside.org</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs uppercase font-bold text-sky-200">Primary Hub</p>
                    <p className="text-xs text-sky-100 leading-relaxed">
                      Road No. 12, Banjara Hills, Hyderabad, Telangana 500034 · Express lanes to
                      Telangana, Andhra Pradesh (Vizag / Vijayawada) &amp; Pan-India.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-rose-950/60 border border-rose-700/60 rounded-2xl p-4 text-xs text-rose-100 space-y-1">
              <p className="font-bold text-white flex items-center gap-1.5">
                <HeartPulse className="w-4 h-4 text-rose-300" /> Emergency Care
              </p>
              <p>For severe hypoglycemia or DKA emergencies, dial 108 or 112 immediately.</p>
            </div>
          </div>

          <div className="lg:col-span-7 p-8">
            {submitted ? (
              <div className="bg-sky-50 border border-sky-200 rounded-2xl p-8 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h3 className="font-display font-bold text-slate-900 text-xl">Inquiry Received</h3>
                <p className="text-sm text-slate-600">
                  Thank you for contacting Insulin Inside. Our team will respond within 1 working
                  day on your phone or email.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="px-6 py-2.5 rounded-full bg-sky-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm outline-none focus:border-sky-500 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Mobile / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile"
                      className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm font-mono outline-none focus:border-sky-500 focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm outline-none focus:border-sky-500 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Topic</label>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm outline-none focus:border-sky-500 focus:bg-white"
                    >
                      <option value="CGM / Insulin Order Support">CGM / Insulin Order Support</option>
                      <option value="Prescription Verification">Prescription Verification</option>
                      <option value="Bulk Clinic / Monthly Refill">Bulk Clinic / Monthly Refill</option>
                      <option value="Shipping Status (TS / AP / India)">
                        Shipping Status (TS / AP / India)
                      </option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Message *</label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your CGM model, insulin name, city/PIN code, or question..."
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm outline-none focus:border-sky-500 focus:bg-white resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-full bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm shadow-md shadow-sky-600/20 cursor-pointer"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
