import { useMemo, useState } from 'react';
import {
  Cpu,
  Atom,
  Search,
  CheckCircle2,
  Sparkles,
  BookOpen,
  PlayCircle,
  Lightbulb,
} from 'lucide-react';
import { ICT_CHAPTERS, SCIENCE_CHAPTERS } from '../data/ictScience';

function loadCompleted() {
  try {
    const raw = localStorage.getItem('liveprep_ict_science_done');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export default function IctScienceView({ onPracticeMcq, onStartExam }) {
  const [activeTab, setActiveTab] = useState('ict');
  const [selectedChapter, setSelectedChapter] = useState('all');
  const [search, setSearch] = useState('');
  const [completedIds, setCompletedIds] = useState(loadCompleted);

  const chapters = activeTab === 'ict' ? ICT_CHAPTERS : SCIENCE_CHAPTERS;

  const toggleCompleted = (id) => {
    setCompletedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem('liveprep_ict_science_done', JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const filteredChapters = useMemo(() => {
    const q = search.trim().toLowerCase();
    return chapters.filter((ch) => {
      if (selectedChapter !== 'all' && ch.id !== selectedChapter) return false;
      if (!q) return true;
      const blob = JSON.stringify(ch).toLowerCase();
      return blob.includes(q);
    });
  }, [chapters, selectedChapter, search]);

  const totalChapters = ICT_CHAPTERS.length + SCIENCE_CHAPTERS.length;
  const completedCount = completedIds.length;
  const progressPct = Math.round((completedCount / totalChapters) * 100);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header & Progress */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
            বিসিএস ও চাকরি প্রস্তুতি নোটস
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
            কম্পিউটার, ICT ও সাধারণ বিজ্ঞান নোটস
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            অধ্যায়ভিত্তিক গোছানো হ্যান্ডনোট, প্রজন্ম ও উদ্ভাবক চার্ট, ওয়ান-লাইনার এবং সরাসরি MCQ অনুশীলন
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onPracticeMcq && (
            <button
              onClick={onPracticeMcq}
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-bold text-blue-700 transition hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-300"
            >
              <BookOpen className="h-4 w-4" />
              বিজ্ঞান ও ICT প্রশ্নব্যাংক
            </button>
          )}
          {onStartExam && (
            <button
              onClick={() => onStartExam('bcs-mini')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:brightness-110"
            >
              <PlayCircle className="h-4 w-4" />
              মডেল টেস্ট দিন
            </button>
          )}
        </div>
      </div>

      {/* Progress Strip */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
          <span className="text-slate-700 dark:text-slate-200">
            নোট রিভিশন অগ্রগতি: {completedCount} / {totalChapters} অধ্যায় সম্পন্ন
          </span>
          <span className="text-indigo-600 dark:text-indigo-400">{progressPct}%</span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Main Subject Tabs + Search */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                setActiveTab('ict');
                setSelectedChapter('all');
              }}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition ${
                activeTab === 'ict'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <Cpu className="h-4 w-4" />
              কম্পিউটার ও ICT ({ICT_CHAPTERS.length} অধ্যায়)
            </button>
            <button
              onClick={() => {
                setActiveTab('science');
                setSelectedChapter('all');
              }}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition ${
                activeTab === 'science'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <Atom className="h-4 w-4" />
              সাধারণ বিজ্ঞান ({SCIENCE_CHAPTERS.length} অধ্যায়)
            </button>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="নোটের ভেতর খুঁজুন (যেমন: ENIAC, ভিটামিন)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
        </div>

        {/* Chapter Filter Pills */}
        <div className="flex flex-wrap gap-1.5 border-t border-slate-100 pt-3 dark:border-slate-800">
          <button
            onClick={() => setSelectedChapter('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              selectedChapter === 'all'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            সব অধ্যায়
          </button>
          {chapters.map((ch) => {
            const done = completedIds.includes(ch.id);
            return (
              <button
                key={ch.id}
                onClick={() => setSelectedChapter(ch.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  selectedChapter === ch.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                <span>{ch.badge}: {ch.title.split(' ')[0]}</span>
                {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty Search State */}
      {filteredChapters.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
            “{search}” সম্পর্কিত কোনো নোট পাওয়া যায়নি।
          </p>
          <button
            onClick={() => {
              setSearch('');
              setSelectedChapter('all');
            }}
            className="mt-3 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white"
          >
            ফিল্টার রিসেট করুন
          </button>
        </div>
      )}

      {/* Chapters Content */}
      <div className="space-y-6">
        {filteredChapters.map((ch) => {
          const isDone = completedIds.includes(ch.id);
          return (
            <article
              key={ch.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              {/* Chapter Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/80 px-5 py-4 dark:border-slate-800 dark:bg-slate-800/50">
                <div>
                  <span className="rounded-md bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300">
                    {ch.badge}
                  </span>
                  <h2 className="mt-1 text-lg font-extrabold text-slate-900 sm:text-xl dark:text-white">
                    {ch.title}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{ch.subtitle}</p>
                </div>

                <button
                  onClick={() => toggleCompleted(ch.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    isDone
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'border border-slate-200 bg-white text-slate-700 hover:border-emerald-500 hover:text-emerald-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {isDone ? 'পড়া সম্পন্ন' : 'সম্পন্ন চিহ্নিত করুন'}
                </button>
              </div>

              {/* Sections */}
              <div className="space-y-6 p-5">
                {ch.sections.map((sec, sIdx) => (
                  <div key={sIdx} className="space-y-3">
                    <h3 className="text-base font-bold text-blue-700 dark:text-blue-400">
                      {sec.heading}
                    </h3>
                    {sec.intro && (
                      <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {sec.intro}
                      </p>
                    )}

                    {/* Bullets */}
                    {sec.bullets && (
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {sec.bullets.map((b, bIdx) => (
                          <div
                            key={bIdx}
                            className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40"
                          >
                            <p className="text-sm font-bold text-slate-900 dark:text-white">
                              • {b.label}
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300">
                              {b.text}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Responsive Table */}
                    {sec.table && (
                      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                        <table className="w-full min-w-[520px] border-collapse text-left text-xs sm:text-sm">
                          <thead>
                            <tr className="bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                              {sec.table.headers.map((h, hIdx) => (
                                <th key={hIdx} className="px-3.5 py-2.5 font-bold">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {sec.table.rows.map((row, rIdx) => (
                              <tr
                                key={rIdx}
                                className="hover:bg-blue-50/40 dark:hover:bg-slate-800/40"
                              >
                                {row.map((cell, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className={`px-3.5 py-2.5 ${
                                      cIdx === 0
                                        ? 'font-bold text-slate-900 dark:text-white'
                                        : 'text-slate-600 dark:text-slate-300'
                                    }`}
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* One-Liners */}
                    {sec.oneLiners && (
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {sec.oneLiners.map((ol, oIdx) => (
                          <div
                            key={oIdx}
                            className="flex flex-col justify-between rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5 dark:border-indigo-900/40 dark:bg-indigo-950/20"
                          >
                            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                              {ol.q}
                            </p>
                            <p className="mt-1.5 flex items-start gap-1.5 text-sm font-bold text-indigo-800 dark:text-indigo-300">
                              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                              <span>{ol.a}</span>
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Special BCS Note */}
                    {sec.specialNote && (
                      <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 dark:border-amber-900/50 dark:bg-amber-950/25">
                        <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase text-amber-800 dark:text-amber-300">
                          <Lightbulb className="h-4 w-4" />
                          বিসিএস স্পেশাল নোট
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-amber-950 dark:text-amber-100">
                          {sec.specialNote}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
