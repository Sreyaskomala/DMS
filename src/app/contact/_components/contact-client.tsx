'use client';

import { useId, useState } from 'react';
import Link from 'next/link';
import { Mail, MapPin, Phone, HeartPulse, CheckCircle2, ShieldCheck } from 'lucide-react';

export function ContactClient() {
  const nameId = useId();
  const phoneId = useId();
  const emailId = useId();
  const orderIdInput = useId();
  const topicId = useId();
  const messageId = useId();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [orderId, setOrderId] = useState('');
  const [subject, setSubject] = useState('Order & Shipping Status');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [createdTicketId, setCreatedTicketId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!name.trim() || !phone.trim() || !message.trim()) {
      setErrorMsg('Please fill Name, Mobile Number, and Message.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          orderId: orderId.trim(),
          subject,
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || 'Could not submit inquiry. Please try again.');
        return;
      }
      setCreatedTicketId(data.ticket.ticketId);
      setName('');
      setEmail('');
      setPhone('');
      setOrderId('');
      setMessage('');
    } catch {
      setErrorMsg('Network error submitting request. Call +91 98490 12345 for immediate assistance.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen pt-14 pb-24">
      <div className="container mx-auto px-4 sm:px-6 max-w-5xl space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-2 bg-white border border-sky-200 text-sky-800 px-4 py-1.5 rounded-full text-xs font-semibold shadow-xs">
            Direct Customer Care · Mon–Sat Dispatch Support
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-slate-900">
            Customer Care &amp; <span className="text-sky-700">Support</span>
          </h1>
          <p className="text-base text-slate-600">
            Order tracking, cancellations, cold-chain transit issues, CGM warranty assistance, or
            account queries—create a tracked support ticket below.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 bg-white rounded-3xl shadow-sm border border-sky-100 overflow-hidden">
          <div className="lg:col-span-5 bg-gradient-to-br from-sky-700 via-sky-800 to-[#0B2A4A] text-white p-8 flex flex-col justify-between space-y-8">
            <div className="space-y-6">
              <h2 className="font-display text-2xl font-extrabold">Dispatch &amp; Care Desk</h2>
              <div className="space-y-5 text-sm">
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs uppercase font-bold text-sky-200">Order Helpline (Mon–Sat)</p>
                    <a
                      href="tel:+919849012345"
                      className="font-semibold text-white hover:text-amber-300 underline-offset-2 hover:underline"
                    >
                      +91 98490 12345
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs uppercase font-bold text-sky-200">Support &amp; Privacy Email</p>
                    <a
                      href="mailto:support@insulininside.org"
                      className="font-semibold text-white hover:text-amber-300 underline-offset-2 hover:underline"
                    >
                      support@insulininside.org
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs uppercase font-bold text-sky-200">Primary Dispatch Hub</p>
                    <p className="text-xs text-sky-100 leading-relaxed">
                      Road No. 12, Banjara Hills, Hyderabad, Telangana 500034 · Express corridors
                      across Telangana &amp; Andhra Pradesh + Pan-India courier.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-rose-950/75 border border-rose-700/70 rounded-2xl p-4 text-xs text-rose-100 space-y-1">
              <p className="font-bold text-white flex items-center gap-1.5">
                <HeartPulse className="w-4 h-4 text-rose-300" /> Emergency Care
              </p>
              <p>For severe hypoglycemia or DKA emergencies, dial 108 or 112 immediately.</p>
            </div>
          </div>

          <div className="lg:col-span-7 p-8">
            {createdTicketId ? (
              <div className="bg-sky-50 border border-sky-200 rounded-2xl p-8 text-center space-y-4">
                <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto" />
                <div>
                  <p className="text-xs font-mono font-bold uppercase text-sky-800">Ticket Registered</p>
                  <h3 className="font-display font-extrabold text-slate-900 text-2xl mt-0.5">
                    {createdTicketId}
                  </h3>
                </div>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Your support ticket is assigned to our dispatch desk. Track resolution status
                  anytime under My Account &amp; Order Tracker.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <Link
                    href="/login"
                    className="px-5 py-2.5 rounded-full border border-sky-200 bg-white text-sky-800 text-xs font-bold"
                  >
                    Track Ticket Status
                  </Link>
                  <button
                    type="button"
                    onClick={() => setCreatedTicketId(null)}
                    className="px-6 py-2.5 rounded-full bg-sky-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    Submit Another Query
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {errorMsg && (
                  <p className="text-xs font-semibold text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
                    {errorMsg}
                  </p>
                )}

                <div className="bg-sky-50 border border-sky-100 rounded-2xl p-3.5 text-xs text-slate-700 flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
                  <span>
                    <strong>Privacy Notice:</strong> Do not paste sensitive medical files or prescription
                    photos into free-text messages. Upload prescriptions strictly on the Checkout screen
                    for licensed pharmacist review; ticket records are retained solely for support &amp;
                    audit resolution and may be deleted via{' '}
                    <Link href="/privacy-policy" className="text-sky-800 underline font-semibold">
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor={nameId} className="block text-xs font-semibold text-slate-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      id={nameId}
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm outline-none focus:border-sky-500 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label htmlFor={phoneId} className="block text-xs font-semibold text-slate-700 mb-1">
                      Mobile / WhatsApp *
                    </label>
                    <input
                      id={phoneId}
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
                    <label htmlFor={emailId} className="block text-xs font-semibold text-slate-700 mb-1">
                      Email (Optional)
                    </label>
                    <input
                      id={emailId}
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm outline-none focus:border-sky-500 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label htmlFor={orderIdInput} className="block text-xs font-semibold text-slate-700 mb-1">
                      Order ID (Optional)
                    </label>
                    <input
                      id={orderIdInput}
                      type="text"
                      value={orderId}
                      onChange={(e) => setOrderId(e.target.value)}
                      placeholder="e.g. II-514544-197"
                      className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm font-mono outline-none focus:border-sky-500 focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor={topicId} className="block text-xs font-semibold text-slate-700 mb-1">
                    Support Topic *
                  </label>
                  <select
                    id={topicId}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm outline-none focus:border-sky-500 focus:bg-white"
                  >
                    <option value="Order & Shipping Status">Order &amp; Shipping Status</option>
                    <option value="Order Cancellation (Pre-Dispatch)">
                      Order Cancellation (Pre-Dispatch)
                    </option>
                    <option value="Cold-Chain Excursion / Spoilage Incident">
                      Cold-Chain Excursion / Spoilage Incident
                    </option>
                    <option value="Failed Sensor Replacement Assistance">
                      Failed Sensor Replacement Assistance
                    </option>
                    <option value="Refund / Payment Query">Refund / Payment Query</option>
                    <option value="Inside Mind — Peer / Mental Health Support">
                      Inside Mind — Peer / Mental Health Support
                    </option>
                    <option value="Bulk Clinic / Monthly Refill">Bulk Clinic / Monthly Refill</option>
                  </select>
                </div>

                <div>
                  <label htmlFor={messageId} className="block text-xs font-semibold text-slate-700 mb-1">
                    Message *
                  </label>
                  <textarea
                    id={messageId}
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe your order issue, cancellation request, or question..."
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-full bg-sky-700 hover:bg-sky-800 disabled:opacity-60 text-white font-bold text-sm shadow-md shadow-sky-700/20 cursor-pointer"
                >
                  {submitting ? 'Submitting Ticket...' : 'Submit Support Ticket'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
