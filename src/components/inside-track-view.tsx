'use client';

import { parseGlucoseCsv, personalEntries } from '@/lib/track-import';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  AlertTriangle,
  Download,
  FileSpreadsheet,
  HeartPulse,
  Printer,
  ShieldCheck,
  Sparkles,
  Timer,
  Trash2,
} from 'lucide-react';

interface LogEntry {
  id: string;
  date: string;
  context: 'Fasting' | 'Pre-Meal' | 'Post-Meal' | 'Bedtime' | 'Exercise / Active';
  glucose: number;
  mealNote: string;
  carbsG: number | null;
  insulinNote: string;
  exerciseMins: number | null;
  sleepHours: number | null;
  expenseInr: number;
}

const STORAGE_KEY = 'insulin-inside-track-v1';

type ImportSummary = ReturnType<typeof parseGlucoseCsv> & { fileName: string };

function today() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date());
}

export function InsideTrackView() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [sensorName, setSensorName] = useState('FreeStyle Libre 2 Plus (15 Days)');
  const [sensorTotalDays, setSensorTotalDays] = useState(15);
  const [sensorStartDate, setSensorStartDate] = useState('');
  const [storageError, setStorageError] = useState('');

  // Entry inputs
  const [context, setContext] = useState<LogEntry['context']>('Fasting');
  const [glucose, setGlucose] = useState('');
  const [mealNote, setMealNote] = useState('');
  const [carbsG, setCarbsG] = useState('');
  const [insulinNote, setInsulinNote] = useState('');
  const [exerciseMins, setExerciseMins] = useState('');
  const [sleepHours, setSleepHours] = useState('');
  const [expenseInr, setExpenseInr] = useState('0');

  // Imported CSV glucose stats
  const [csvStats, setCsvStats] = useState<ImportSummary | null>(null);
  const [preview, setPreview] = useState<ImportSummary | null>(null);
  const [reading, setReading] = useState(false);
  const [csvError, setCsvError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.logs)) setLogs(personalEntries<LogEntry>(parsed.logs));
        if (parsed.sensorName) setSensorName(parsed.sensorName);
        if (parsed.sensorTotalDays) setSensorTotalDays(parsed.sensorTotalDays);
        // Legacy saves included a generated activation date even without user input.
        if (parsed.activationConfirmed && parsed.sensorStartDate) setSensorStartDate(parsed.sensorStartDate);
      }
    } catch {
      setStorageError('Could not load your saved history. Check browser storage before saving.');
    }
  }, []);

  const persistState = (nextLogs: LogEntry[], sName = sensorName, sDays = sensorTotalDays, sDate = sensorStartDate) => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ logs: nextLogs, sensorName: sName, sensorTotalDays: sDays, sensorStartDate: sDate, activationConfirmed: Boolean(sDate) }),
      );
    } catch {
      setStorageError('Browser storage failed. Changes may be lost on reload. Export your entries now.');
    }
  };

  const addLogEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const g = Number(glucose);
    const entry: LogEntry = {
      id: `log-${Date.now()}`,
      date: today(),
      context,
      glucose: g,
      mealNote: mealNote.trim() || 'Not noted',
      carbsG: carbsG === '' ? null : Number(carbsG),
      insulinNote: insulinNote.trim() || 'Not recorded',
      exerciseMins: exerciseMins === '' ? null : Number(exerciseMins),
      sleepHours: sleepHours === '' ? null : Number(sleepHours),
      expenseInr: Math.max(0, Number(expenseInr) || 0),
    };
    const next = [entry, ...logs];
    setLogs(next);
    persistState(next);
    setGlucose('');
    setCarbsG('');
    setExerciseMins('');
    setSleepHours('');
    setInsulinNote('');
    setMealNote('');
    setExpenseInr('0');
  };

  const removeLog = (id: string) => {
    const next = logs.filter((l) => l.id !== id);
    setLogs(next);
    persistState(next);
  };

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const file = input.files?.[0];
    setCsvStats(null);
    setPreview(null);
    setCsvError(null);
    if (!file) return;
    input.value = '';
    setReading(true);
    try {
      if (file.size > 5 * 1024 * 1024) throw new Error('Select a CSV no larger than 5 MB.');
      setPreview({ ...parseGlucoseCsv(await file.text()), fileName: file.name });
    } catch (error) {
      setCsvError(error instanceof Error ? error.message : 'Could not read CSV.');
    } finally {
      setReading(false);
    }
  };

  const summary = useMemo(() => {
    const count = logs.length || 1;
    const avg = Math.round(logs.reduce((acc, l) => acc + l.glucose, 0) / count);
    const tir = Math.round((logs.filter((l) => l.glucose >= 70 && l.glucose <= 180).length / count) * 100);
    const totalExpense = logs.reduce((acc, l) => acc + l.expenseInr, 0);

    const activeDays = logs.filter((l) => l.exerciseMins != null && l.exerciseMins >= 20);
    const inactiveDays = logs.filter((l) => l.exerciseMins != null && l.exerciseMins < 20);
    const activeAvg = activeDays.length
      ? Math.round(activeDays.reduce((a, b) => a + b.glucose, 0) / activeDays.length)
      : null;
    const inactiveAvg = inactiveDays.length
      ? Math.round(inactiveDays.reduce((a, b) => a + b.glucose, 0) / inactiveDays.length)
      : null;
    const overnightLowCount = logs.filter((l) => l.glucose < 70 && l.context === 'Fasting').length;

    return { avg, tir, totalExpense, activeAvg, inactiveAvg, overnightLowCount };
  }, [logs]);

  const sensorDaysRemaining = useMemo(() => {
    const startMs = new Date(sensorStartDate).getTime();
    if (!Number.isFinite(startMs) || sensorStartDate > today()) return null;
    const elapsedDays = Math.floor((Date.parse(today()) - startMs) / 86_400_000);
    return Math.max(0, sensorTotalDays - Math.max(0, elapsedDays));
  }, [sensorStartDate, sensorTotalDays]);

  const handleExportCsv = () => {
    const header = 'Date,Context,Glucose_mgdL,Meal,Carbs_g,Insulin_Note,Exercise_Mins,Sleep_Hrs,Expense_INR\n';
    const rows = logs
      .map((l) =>
        [
          l.date,
          l.context,
          l.glucose,
          `"${l.mealNote.replace(/"/g, '""')}"`,
          l.carbsG,
          `"${l.insulinNote.replace(/"/g, '""')}"`,
          l.exerciseMins,
          l.sleepHours,
          l.expenseInr,
        ].join(','),
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `insulin-inside-track-${today()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {storageError && <p role="alert">{storageError}</p>}
      {!logs.length && <p>No personal entries yet. Add a reading to begin.</p>}
      <div className="bg-white border border-sky-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-700">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="w-5 h-5 text-sky-700 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-slate-900">
              Private Device Storage &amp; Clinical Boundary
            </p>
            <p className="mt-0.5">
              Entries stay locally on your browser device unless you export/print them for your doctor
              or caregiver. Inside Track shows observational associations only — it never issues
              autonomous insulin dose recommendations.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 bg-sky-700 hover:bg-sky-800 text-white font-bold px-3.5 py-2 rounded-full cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Print Doctor Summary
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 bg-white border border-sky-200 hover:border-sky-400 text-slate-800 font-bold px-3.5 py-2 rounded-full cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
      </div>

      {/* KPI STRIP + ACTIVE SENSOR COUNTDOWN */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-sky-100 rounded-2xl p-5">
          <div className="flex items-center gap-2 text-xs font-bold text-sky-700">
            <Activity className="w-4 h-4" /> Log Avg Glucose
          </div>
          <p className="font-display text-3xl font-extrabold text-slate-900 mt-2">
            {logs.length ? summary.avg : '—'} <span className="text-sm font-semibold text-slate-500">mg/dL</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">Across {logs.length} personal entries</p>
        </div>

        <div className="bg-white border border-sky-100 rounded-2xl p-5">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
            <HeartPulse className="w-4 h-4" /> Logged readings in range
          </div>
          <p className="font-display text-3xl font-extrabold text-emerald-700 mt-2">{logs.length ? summary.tir + '%' : '—'}</p>
          <p className="text-xs text-slate-500 mt-1">Target band 70–180 mg/dL</p>
        </div>

        <div className="bg-white border border-sky-100 rounded-2xl p-5">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-700">
            <Timer className="w-4 h-4" /> Active Sensor Countdown
          </div>
          <p className="font-display text-3xl font-extrabold text-slate-900 mt-2">
            {sensorDaysRemaining === null ? 'Not set' : sensorDaysRemaining + ' days left'}
          </p>
          <p className="text-xs text-slate-600 mt-1 truncate">
            {sensorDaysRemaining === null ? 'Enter or reconfirm your activation date below.' : sensorName}{' '}
            {sensorDaysRemaining !== null && sensorDaysRemaining <= 4 && (
              <Link href="/marketplace?category=CGM+Sensors" className="text-sky-700 font-bold underline">
                Reorder now →
              </Link>
            )}
          </p>
        </div>

        <div className="bg-[#081B33] text-white rounded-2xl p-5">
          <div className="flex items-center gap-2 text-xs font-bold text-sky-300">
            <Sparkles className="w-4 h-4" /> Logged Supply Spend
          </div>
          <p className="font-display text-3xl font-extrabold text-amber-300 mt-2">
            ₹{summary.totalExpense.toLocaleString('en-IN')}
          </p>
          <Link href="/savings" className="text-xs text-sky-200 underline mt-1 inline-block">
            Compare in Reduce My Expenses →
          </Link>
        </div>
      </div>

      {/* WHAT WORKS FOR ME? + CGM CSV UPLOADER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-sky-100 rounded-3xl p-6 space-y-4">
          <h2 className="font-display text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-sky-600" /> “What Works for Me?” Pattern Summary
          </h2>
          <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700">
            {sensorDaysRemaining !== null && (
              <li className="bg-sky-50 border border-sky-100 rounded-xl p-3">
                Estimated coverage remaining on {sensorName}: {sensorDaysRemaining} days.
              </li>
            )}
            {summary.activeAvg !== null && summary.inactiveAvg !== null ? (
              <li className="bg-emerald-50 border border-emerald-100 rounded-xl p-3">
                <strong>Observed Activity Pattern:</strong> Entries with 20+ min activity averaged{' '}
                <strong>{summary.activeAvg} mg/dL</strong> vs{' '}
                <strong>{summary.inactiveAvg} mg/dL</strong> for entries with less than 20 minutes recorded.
              </li>
            ) : (
              <li className="bg-sky-50 border border-sky-100 rounded-xl p-3">
                Log meals + activity across several days to compare post-meal and active-day trends.
              </li>
            )}
            {summary.overnightLowCount > 0 && (
              <li className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2 text-amber-950">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>
                  Your logs show <strong>{summary.overnightLowCount}</strong> fasting reading(s) below
                  70 mg/dL — worth reviewing promptly with your diabetes care team.
                </span>
              </li>
            )}
          </ul>
        </div>

        <div className="lg:col-span-6 bg-white border border-sky-100 rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-sky-600" /> Import CGM Report CSV
            </h2>
            <span className="text-[11px] font-bold text-slate-500">CSV up to 5 MB</span>
          </div>
          <p className="text-xs text-slate-600">
            Use a labelled glucose column in mg/dL. Each reading has equal weight.
            These percentages describe recorded samples only. Gaps and uneven sampling affect the results.
          </p>
          <div>
            <label htmlFor="cgm-csv-input" className="sr-only">
              Upload CGM CSV export file
            </label>
            <input
              id="cgm-csv-input"
              type="file"
              accept=".csv,.txt"
              disabled={reading}
              onChange={handleCsvUpload}
              className="block w-full text-xs text-slate-700 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-sky-700 file:text-white hover:file:bg-sky-800"
            />
          </div>
          {csvError && <p className="text-xs font-semibold text-rose-700">{csvError}</p>}
          {preview && (
            <div className="space-y-2 text-sm print:hidden">
              <p>Column: {preview.column}. First readings: {preview.preview.join(', ')} mg/dL.
                {' '}{preview.readings} readings, {preview.blanks} empty cells skipped.</p>
              <button type="button" className="rounded-lg bg-sky-800 text-white p-2"
                onClick={() => { setCsvStats(preview); setPreview(null); }}>Confirm glucose column</button>
              <button type="button" className="p-2" onClick={() => setPreview(null)}>Cancel</button>
            </div>
          )}
          {csvStats && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 bg-sky-50 border border-sky-100 rounded-2xl p-4 text-center">
              <div>
                <p className="text-[10px] font-bold uppercase text-slate-500">Samples 70–180</p>
                <p className="font-display text-lg font-extrabold text-emerald-700">{csvStats.tirPercent}%</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-slate-500">Mean mg/dL</p>
                <p className="font-display text-lg font-extrabold text-sky-800">
                  {csvStats.avgMgDl}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-slate-500">Below 70</p>
                <p className="font-display text-lg font-extrabold text-rose-700">{csvStats.below70Percent}%</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-slate-500">Above 180</p>
                <p className="font-display text-lg font-extrabold text-amber-700">{csvStats.above180Percent}%</p>
              </div>
              <p className="col-span-full text-[11px] text-slate-500">
                Analyzed {csvStats.readings} readings locally from {csvStats.fileName}.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* SENSOR CONFIG + NEW LOG FORM */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 print:hidden">
        <div className="lg:col-span-4 bg-white border border-sky-100 rounded-3xl p-6 space-y-4">
          <h3 className="font-display text-lg font-bold text-slate-900">Active Sensor Tracker</h3>
          <div>
            <label htmlFor="track-sensor-name" className="block text-xs font-bold text-slate-700 mb-1">
              Sensor Model
            </label>
            <select
              id="track-sensor-name"
              value={sensorName}
              onChange={(e) => {
                const name = e.target.value;
                const days = name.includes('14') ? 14 : 15;
                setSensorName(name);
                setSensorTotalDays(days);
                persistState(logs, name, days, sensorStartDate);
              }}
              className="w-full px-3 py-2 rounded-xl border border-sky-200 bg-sky-50/40 text-xs text-slate-900"
            >
              <option>FreeStyle Libre 2 Plus (15 Days)</option>
              <option>Sinocare iCan i6 CGM (15 Days)</option>
              <option>Linx CGM Sensor (15 Days)</option>
              <option>FreeStyle Libre (14 Days)</option>
            </select>
          </div>
          <div>
            <label htmlFor="track-sensor-start" className="block text-xs font-bold text-slate-700 mb-1">
              Sensor Activation Date
            </label>
            <input
              id="track-sensor-start"
              type="date"
              max={today()}
              value={sensorStartDate}
              onChange={(e) => {
                setSensorStartDate(e.target.value);
                persistState(logs, sensorName, sensorTotalDays, e.target.value);
              }}
              className="w-full px-3 py-2 rounded-xl border border-sky-200 bg-sky-50/40 text-xs text-slate-900"
            />
          </div>
          <Link
            href="/assist"
            className="block text-center bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 font-bold text-xs px-4 py-2.5 rounded-xl"
          >
            Sensor stopped early? Start Replacement Case →
          </Link>
        </div>

        <form onSubmit={addLogEntry} className="lg:col-span-8 bg-white border border-sky-100 rounded-3xl p-6 space-y-4">
          <h3 className="font-display text-lg font-bold text-slate-900">
            Log Daily Glucose, Food, Insulin, Exercise &amp; Expense
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label htmlFor="log-context" className="block text-xs font-bold text-slate-700 mb-1">
                Timing
              </label>
              <select
                id="log-context"
                value={context}
                onChange={(e) => setContext(e.target.value as LogEntry['context'])}
                className="w-full px-3 py-2 rounded-xl border border-sky-200 bg-sky-50/40 text-xs text-slate-900"
              >
                <option>Fasting</option>
                <option>Pre-Meal</option>
                <option>Post-Meal</option>
                <option>Bedtime</option>
                <option>Exercise / Active</option>
              </select>
            </div>
            <div>
              <label htmlFor="log-glucose" className="block text-xs font-bold text-slate-700 mb-1">
                Glucose (mg/dL)
              </label>
              <input
                id="log-glucose"
                min={1} step="any"
                type="number"
                required
                value={glucose}
                onChange={(e) => setGlucose(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-sky-200 bg-sky-50/40 text-xs font-mono text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="log-carbs" className="block text-xs font-bold text-slate-700 mb-1">
                Carbs (grams)
              </label>
              <input
                id="log-carbs"
                min={0}
                type="number"
                value={carbsG}
                onChange={(e) => setCarbsG(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-sky-200 bg-sky-50/40 text-xs font-mono text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="log-exercise" className="block text-xs font-bold text-slate-700 mb-1">
                Activity (mins)
              </label>
              <input
                id="log-exercise"
                min={0}
                type="number"
                value={exerciseMins}
                onChange={(e) => setExerciseMins(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-sky-200 bg-sky-50/40 text-xs font-mono text-slate-900"
              />
            </div>
            <div className="col-span-2">
              <label htmlFor="log-meal" className="block text-xs font-bold text-slate-700 mb-1">
                Meal / Food Note
              </label>
              <input
                id="log-meal"
                type="text"
                value={mealNote}
                onChange={(e) => setMealNote(e.target.value)}
                placeholder="e.g. 2 Pesarattu + chutney or 2 Roti + dal"
                className="w-full px-3 py-2 rounded-xl border border-sky-200 bg-sky-50/40 text-xs text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="log-insulin" className="block text-xs font-bold text-slate-700 mb-1">
                Prescribed Dose Taken (Note)
              </label>
              <input
                id="log-insulin"
                type="text"
                value={insulinNote}
                onChange={(e) => setInsulinNote(e.target.value)}
                placeholder="Personal record only"
                className="w-full px-3 py-2 rounded-xl border border-sky-200 bg-sky-50/40 text-xs text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="log-sleep" className="block text-xs font-bold text-slate-700 mb-1">
                Sleep (hrs)
              </label>
              <input
                id="log-sleep"
                min={0} max={24}
                type="number"
                step="0.5"
                value={sleepHours}
                onChange={(e) => setSleepHours(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-sky-200 bg-sky-50/40 text-xs font-mono text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="log-expense" className="block text-xs font-bold text-slate-700 mb-1">
                Supply Expense (₹)
              </label>
              <input
                id="log-expense"
                type="number"
                value={expenseInr}
                onChange={(e) => setExpenseInr(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-sky-200 bg-sky-50/40 text-xs font-mono text-slate-900"
              />
            </div>
          </div>

          <button
            type="submit"
            className="bg-sky-700 hover:bg-sky-800 text-white font-bold text-xs px-6 py-2.5 rounded-full cursor-pointer"
          >
            Save Entry to Device
          </button>
        </form>
      </div>

      {/* LOG TABLE */}
      <div className="bg-white border border-sky-100 rounded-3xl p-6 overflow-x-auto">
        <h3 className="font-display text-lg font-bold text-slate-900 mb-4">
          Personal Diabetes Log ({logs.length})
        </h3>
        <table className="w-full text-left text-xs min-w-[680px]">
          <thead>
            <tr className="border-b border-sky-100 uppercase font-bold text-slate-500">
              <th className="py-2 pr-3">Date &amp; Timing</th>
              <th className="py-2 pr-3">Glucose</th>
              <th className="py-2 pr-3">Meal &amp; Carbs</th>
              <th className="py-2 pr-3">Activity &amp; Sleep</th>
              <th className="py-2 pr-3">Expense</th>
              <th className="py-2 text-right print:hidden">Remove</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sky-50">
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="py-2.5 pr-3">
                  <p className="font-bold text-slate-900">{l.date}</p>
                  <p className="text-slate-500">{l.context}</p>
                </td>
                <td className="py-2.5 pr-3 font-mono font-extrabold text-sky-700">{l.glucose} mg/dL</td>
                <td className="py-2.5 pr-3">
                  <p className="text-slate-800">{l.mealNote}</p>
                  <p className="text-slate-500">
                    {l.carbsG == null ? 'Carbs not recorded' : l.carbsG + 'g carbs'} · {l.insulinNote}
                  </p>
                </td>
                <td className="py-2.5 pr-3 text-slate-600">
                  {l.exerciseMins == null ? 'Activity not recorded' : l.exerciseMins + ' min'} ·{' '}
                  {l.sleepHours == null ? 'Sleep not recorded' : l.sleepHours + 'h sleep'}
                </td>
                <td className="py-2.5 pr-3 font-mono text-slate-700">
                  {l.expenseInr > 0 ? `₹${l.expenseInr}` : '—'}
                </td>
                <td className="py-2.5 text-right print:hidden">
                  <button
                    type="button"
                    onClick={() => removeLog(l.id)}
                    aria-label={`Delete log from ${l.date}`}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
