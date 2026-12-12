'use client';

import { useMemo, useState } from 'react';
import { ExternalLink, Filter, Landmark, ShieldCheck } from 'lucide-react';
import { ASSISTANCE_PROGRAMS } from '@/lib/vision2030-data';

export function AccessDirectoryView() {
  const [stateFilter, setStateFilter] = useState<'ALL' | 'All India' | 'Telangana' | 'Andhra Pradesh'>('ALL');
  const [ageFilter, setAgeFilter] = useState<'ALL' | 'Child & Youth (<18 / <25)' | 'All Ages'>('ALL');

  const filtered = useMemo(() => {
    return ASSISTANCE_PROGRAMS.filter((prog) => {
      if (stateFilter !== 'ALL' && !prog.states.includes(stateFilter)) return false;
      if (ageFilter !== 'ALL' && prog.ageGroup !== ageFilter && prog.ageGroup !== 'All Ages') {
        return false;
      }
      return true;
    });
  }, [stateFilter, ageFilter]);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-sky-100 rounded-3xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-700 inline-flex items-center gap-1 mr-1">
            <Filter className="w-3.5 h-3.5 text-sky-600" /> State / Region:
          </span>
          {(['ALL', 'All India', 'Telangana', 'Andhra Pradesh'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStateFilter(st)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                stateFilter === st
                  ? 'bg-sky-700 text-white'
                  : 'bg-sky-50 text-slate-700 border border-sky-200 hover:border-sky-400'
              }`}
            >
              {st === 'ALL' ? 'All Programs' : st}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="access-age-filter" className="text-xs font-bold text-slate-700">
            Age Group:
          </label>
          <select
            id="access-age-filter"
            value={ageFilter}
            onChange={(e) => setAgeFilter(e.target.value as typeof ageFilter)}
            className="px-3 py-1.5 rounded-xl border border-sky-200 bg-sky-50/40 text-xs font-semibold text-slate-900"
          >
            <option value="ALL">Everyone</option>
            <option value="Child & Youth (<18 / <25)">Pediatric &amp; Youth (&lt;25)</option>
            <option value="All Ages">Adults &amp; Seniors</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((prog) => (
          <article key={prog.id} className="bg-white border border-sky-100 rounded-3xl p-6 space-y-3 shadow-xs flex flex-col justify-between">
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-sky-700">
                  <Landmark className="w-4 h-4 shrink-0" />
                  <span>{prog.states.join(' · ')}</span>
                </div>
                <span className="text-[10px] font-mono bg-emerald-50 text-emerald-900 border border-emerald-200 px-2 py-0.5 rounded-full">
                  Listed {prog.lastChecked} · Confirm availability
                </span>
              </div>
              <h2 className="font-display text-lg font-extrabold text-slate-900">{prog.name}</h2>
              <p className="text-xs font-semibold text-slate-500">{prog.operator}</p>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{prog.benefitSummary}</p>
              <div className="bg-sky-50/60 border border-sky-100 rounded-xl p-3 text-xs space-y-1 text-slate-700">
                <p><strong>Eligibility:</strong> {prog.eligibility}</p>
                <p><strong>How to Access:</strong> {prog.howToApply}</p>
              </div>
            </div>

            <div className="pt-2 border-t border-sky-100 flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                <ShieldCheck className="w-4 h-4" /> Free Official Access
              </span>
              <a
                href={prog.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-sky-700 hover:underline"
              >
                Official Portal <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
