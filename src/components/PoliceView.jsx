import { useMemo, useState } from 'react';
import { Shield, Search, BookOpen, FileText, CheckCircle2, Eye, EyeOff, Scale } from 'lucide-react';
import { POLICE_TRACKS, POLICE_SECTIONS, POLICE_MCQS, DRAFTING_GUIDES } from '../data/police';

const LAW_FILTERS = ['সব', 'CrPC ১৮৯৮', 'Penal Code ১৮৬০', 'PRB ১৯৪৩', 'Evidence Act ১৮৭২', 'বিশেষ আইন'];
const OPT_LABELS = ['ক', 'খ', 'গ', 'ঘ'];

export default function PoliceView() {
  const [tab, setTab] = useState('tracks');
  const [lawFilter, setLawFilter] = useState('সব');
  const [query, setQuery] = useState('');
  const [revealed, setRevealed] = useState({});
  const [picked, setPicked] = useState({});

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    return POLICE_SECTIONS.filter((item) => {
      if (lawFilter !== 'সব' && item.law !== lawFilter) return false;
      if (
        q &&
        !item.ref.toLowerCase().includes(q) &&
        !item.title.toLowerCase().includes(q) &&
        !item.note.toLowerCase().includes(q) &&
        !item.law.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [lawFilter, query]);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Hero Banner */}
      <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#0b1f3a] via-[#12335c] to-[#1e293b] p-6 text-white shadow-lg sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-300">
          <Shield className="h-3.5 w-3.5" /> বাংলাদেশ পুলিশ বিভাগীয় পদোন্নতি প্রস্তুতি
        </div>
        <h1 className="mt-3 text-2xl font-bold leading-snug sm:text-3xl">
          পুলিশ পদোন্নতি পরীক্ষা — আইন, PRB ও ড্রাফটিং গাইড
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-200">
          কনস্টেবল → এএসআই, এএসআই → এসআই এবং এসআই → ইন্সপেক্টর বিভাগীয় পরীক্ষার জন্য PRB ১৯৪৩, CrPC ১৮৯৮, পেনাল কোড ১৮৬০, সাক্ষ্য আইন ও ব্যবহারিক ড্রাফটিংয়ের গোছানো প্রস্তুতি।
        </p>
        <p className="mt-3 text-[11px] text-amber-200/80">
          * চূড়ান্ত নম্বর বণ্টন ও পরীক্ষার তারিখ পুলিশ সদর দপ্তর (PHQ)-এর সর্বশেষ বিজ্ঞপ্তি অনুযায়ী অনুসরণীয়।
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'tracks', label: 'ট্র্যাক ও সিলেবাস', icon: Shield },
          { id: 'sections', label: 'ধারা ও প্রবিধান সার্চ', icon: Scale },
          { id: 'mcq', label: 'আইন MCQ অনুশীলন', icon: BookOpen },
          { id: 'drafting', label: 'ব্যবহারিক ড্রাফটিং গাইড', icon: FileText },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition ${
                tab === t.id
                  ? 'bg-blue-700 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tracks Tab */}
      {tab === 'tracks' && (
        <div className="grid gap-5 md:grid-cols-3">
          {POLICE_TRACKS.map((tr) => (
            <div
              key={tr.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                  {tr.badge}
                </span>
                <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">{tr.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{tr.focus}</p>

                <h3 className="mt-4 text-xs font-bold text-slate-500 dark:text-slate-400">পরীক্ষার ধাপসমূহ</h3>
                <ul className="mt-1.5 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                  {tr.stages.map((st, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{st}</span>
                    </li>
                  ))}
                </ul>

                <h3 className="mt-4 text-xs font-bold text-slate-500 dark:text-slate-400">প্রধান বিষয়সমূহ</h3>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {tr.subjects.map((sub, i) => (
                    <span
                      key={i}
                      className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                      {sub}
                    </span>
                  ))}
                </div>
              </div>
              <button
                onClick={() => setTab('sections')}
                className="mt-5 w-full rounded-xl bg-blue-700 py-2.5 text-sm font-bold text-white hover:bg-blue-800"
              >
                গুরুত্বপূর্ণ ধারা দেখুন
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Sections Lookup Tab */}
      {tab === 'sections' && (
        <div className="space-y-4">
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ধারা, প্রবিধান বা বিষয় খুঁজুন (যেমন: ৫৪, ১৫৪, ৩০২, GD, FIR)..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {LAW_FILTERS.map((lf) => (
                <button
                  key={lf}
                  onClick={() => setLawFilter(lf)}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                    lawFilter === lf
                      ? 'bg-blue-700 text-white'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {lf}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {filteredSections.map((s, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span className="rounded bg-blue-100 px-2 py-0.5 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">
                    {s.law}
                  </span>
                  <span className="rounded bg-amber-100 px-2 py-0.5 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                    {s.ref}
                  </span>
                </div>
                <h3 className="mt-2 text-base font-bold text-slate-900 dark:text-white">{s.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{s.note}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Law MCQ Practice Tab */}
      {tab === 'mcq' && (
        <div className="space-y-4">
          {POLICE_MCQS.map((q, idx) => {
            const isOpen = !!revealed[q.id];
            const chosen = picked[q.id];
            return (
              <div
                key={q.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <span className="rounded bg-blue-100 px-2 py-0.5 text-[11px] font-bold text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">
                  {q.law}
                </span>
                <h3 className="mt-2 text-base font-bold text-slate-900 dark:text-white">
                  {idx + 1}. {q.question}
                </h3>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, oi) => {
                    const show = isOpen || chosen !== undefined;
                    const correct = oi === q.answer;
                    const wrong = chosen === oi && !correct;
                    return (
                      <button
                        key={oi}
                        onClick={() => {
                          setPicked((p) => ({ ...p, [q.id]: oi }));
                          setRevealed((r) => ({ ...r, [q.id]: true }));
                        }}
                        className={`rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition ${
                          show && correct
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-200'
                            : wrong
                            ? 'border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-600 dark:bg-rose-950/40 dark:text-rose-200'
                            : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <strong className="mr-1.5">{OPT_LABELS[oi]})</strong> {opt}
                      </button>
                    );
                  })}
                </div>
                <button
                  onClick={() => setRevealed((r) => ({ ...r, [q.id]: !r[q.id] }))}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:underline dark:text-blue-400"
                >
                  {isOpen ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  {isOpen ? 'ব্যাখ্যা লুকান' : 'উত্তর ও ব্যাখ্যা দেখুন'}
                </button>
                {isOpen && (
                  <p className="mt-2.5 rounded-xl bg-blue-50 p-3 text-sm text-blue-950 dark:bg-blue-950/30 dark:text-blue-100">
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Drafting Guides Tab */}
      {tab === 'drafting' && (
        <div className="grid gap-4 md:grid-cols-2">
          {DRAFTING_GUIDES.map((g) => (
            <div
              key={g.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <span className="rounded bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                {g.form}
              </span>
              <h3 className="mt-2.5 text-lg font-bold text-slate-900 dark:text-white">{g.title}</h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-300">
                {g.points.map((pt, i) => (
                  <li key={i} className="flex items-start gap-2 rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/60">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
