'use client';

import { useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';

interface EcosystemRequestFormProps {
  topics?: readonly { name: string; prompt: string }[];
  title: string;
  subtitle: string;
  subjectOptions: string[];
  messagePlaceholder: string;
  ctaLabel: string;
}

export function EcosystemRequestForm({
  topics,
  title,
  subtitle,
  subjectOptions,
  messagePlaceholder,
  ctaLabel,
}: EcosystemRequestFormProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState(subjectOptions[0] ?? 'Ecosystem Support');
  const [topic, setTopic] = useState('');
  const discussion = topics && subject === subjectOptions[0];
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setTicketId(null);
    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          subject: discussion ? `Community Connect — ${topic}` : subject,
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Could not submit request. Please check your phone and message.');
        return;
      }
      setTicketId(data.ticket?.ticketId ?? 'Submitted');
      setMessage('');
    } catch {
      setError('Could not confirm your request. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-sky-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-4"
    >
      <div>
        <h3 className="font-display text-xl font-extrabold text-slate-900">{title}</h3>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">{subtitle}</p>
      </div>

      <div>
        <label htmlFor={`eco-subject-${subjectOptions[0]}`} className="block text-xs font-bold text-slate-700 mb-1">
          Request type
        </label>
        <select
          id={`eco-subject-${subjectOptions[0]}`}
          disabled={loading}
          value={subject}
          onChange={(e) => { setSubject(e.target.value); setTicketId(null); }}
          className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-sky-50/40 text-xs sm:text-sm text-slate-900"
        >
          {subjectOptions.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      {discussion && (
        <fieldset disabled={loading}>
          <legend className="sr-only">Choose a discussion topic</legend>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {topics.map(({ name, prompt }) => (
              <label key={name} className="flex cursor-pointer items-start gap-3 rounded-2xl border border-sky-200 p-4 hover:border-sky-500 has-checked:border-sky-700 has-checked:bg-sky-50 focus-within:ring-2 focus-within:ring-sky-600">
                <input type="radio" name="discussion" required value={name} checked={topic === name}
                  onChange={() => { setTopic(name); setTicketId(null); }}
                  className="mt-1 accent-sky-700" />
                <span className="text-sm text-slate-600">
                  <strong className="mb-1 block text-slate-900">{name}</strong>
                  {prompt}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <p className="text-sm text-slate-700">
        This creates a support ticket with your name, number, topic and note. Our team aims to
        follow up within 24 hours. For children, a parent or guardian should submit the request.
        Leave out medical records and sensitive details. This inbox is not monitored for emergencies.
        {' '}<a className="underline" href="/privacy-policy">Privacy and deletion</a>
      </p>
      {error && (
        <div role="alert" className="bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold p-3 rounded-xl">
          {error}
        </div>
      )}

      {ticketId && (
        <div role="status" className="bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold p-3.5 rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>
            Request logged (Reference: <strong className="font-mono">{ticketId}</strong>). Our
            team aims to follow up within 24 hours.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor={`eco-name-${subjectOptions[0]}`} className="block text-xs font-bold text-slate-700 mb-1">
            Your Name *
          </label>
          <input
            id={`eco-name-${subjectOptions[0]}`}
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-sky-50/40 text-xs sm:text-sm text-slate-900"
          />
        </div>
        <div>
          <label htmlFor={`eco-phone-${subjectOptions[0]}`} className="block text-xs font-bold text-slate-700 mb-1">
            Phone / WhatsApp Number *
          </label>
          <input
            id={`eco-phone-${subjectOptions[0]}`}
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98XXXXXXXX"
            className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-sky-50/40 text-xs sm:text-sm text-slate-900"
          />
        </div>
      </div>

      <div>
        <label htmlFor={`eco-msg-${subjectOptions[0]}`} className="block text-xs font-bold text-slate-700 mb-1">
          {discussion && topic === 'Suggest a topic' ? 'Your topic and preferred language' : 'Language and brief note'} *
        </label>
        <textarea
          id={`eco-msg-${subjectOptions[0]}`}
          required
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          minLength={5}
          placeholder={discussion && topic === 'Suggest a topic' ? 'Can we talk about travelling with diabetes in Hindi?' : messagePlaceholder}
          className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 bg-sky-50/40 text-xs sm:text-sm text-slate-900"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="inline-flex items-center gap-2 bg-sky-700 hover:bg-sky-800 disabled:bg-sky-400 text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-full cursor-pointer"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : discussion ? 'Request an invite' : ctaLabel}
      </button>
    </form>
  );
}
