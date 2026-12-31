import { useEffect, useState } from 'react';
import {
  Calendar,
  Briefcase,
  FileText,
  Play,
  Printer,
  X,
  ExternalLink,
  Clock,
  CheckCircle2,
  Bookmark,
} from 'lucide-react';
import { JOB_CIRCULARS, ROUTINES, PDF_RESOURCES, VIDEO_CLASSES } from '../data/content';

function daysRemaining(dateStr) {
  const diff = Math.ceil((new Date(dateStr) - new Date()) / (1000 * 60 * 60 * 24));
  return diff;
}

const BUBBLE_LABELS = ['ক', 'খ', 'গ', 'ঘ'];

export default function ResourcesView({ initialSubTab = 'routines' }) {
  const [tab, setTab] = useState(initialSubTab);
  const [pdfFilter, setPdfFilter] = useState('সব');
  const [selectedRoutine, setSelectedRoutine] = useState(null);
  const [selectedPdf, setSelectedPdf] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [savedRoutines, setSavedRoutines] = useState([]);
  const [omrCount, setOmrCount] = useState(100);
  const [activeChapter, setActiveChapter] = useState(0);

  useEffect(() => {
    if (initialSubTab) setTab(initialSubTab);
  }, [initialSubTab]);

  const toggleRoutine = (id) => {
    setSavedRoutines((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const filteredPdfs = PDF_RESOURCES.filter((p) => (pdfFilter === 'সব' ? true : p.access === pdfFilter));

  return (
    <div className="omr-page-wrapper mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="no-print">
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
          ওয়েব-ফার্স্ট ফ্রি রিসোর্স
        </span>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
          রিসোর্স লাইব্রেরি, জব সার্কুলার ও প্রিন্টেবল OMR
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          অ্যাপ ডাউনলোডের বাধ্যবাধকতা ছাড়াই রুটিন, PDF প্রিভিউ, ভিডিও চ্যাপ্টার ও OMR শিট সরাসরি ব্রাউজারে ব্যবহার করুন
        </p>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="no-print flex flex-wrap gap-2">
        {[
          { id: 'routines', label: 'রুটিন', icon: Calendar },
          { id: 'circulars', label: 'জব সার্কুলার', icon: Briefcase },
          { id: 'pdfs', label: 'PDF ও নোটস', icon: FileText },
          { id: 'videos', label: 'ভিডিও ক্লাস', icon: Play },
          { id: 'omr', label: 'প্রিন্টেবল OMR শিট', icon: Printer },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition ${
                tab === t.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Routines Tab */}
      {tab === 'routines' && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {ROUTINES.map((r) => {
            const isSaved = savedRoutines.includes(r.id);
            return (
              <div
                key={r.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-lg bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                      {r.exam}
                    </span>
                    <button
                      onClick={() => toggleRoutine(r.id)}
                      className={`inline-flex items-center gap-1 text-xs font-semibold ${isSaved ? 'text-amber-500' : 'text-slate-400 hover:text-amber-500'}`}
                    >
                      <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
                      {isSaved ? 'সেভড' : 'সেভ'}
                    </button>
                  </div>
                  <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">{r.title}</h3>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    মেয়াদ: {r.duration} · মোট পরীক্ষা: {r.totalExams}টি · {r.marks}
                  </p>
                  <p className="mt-2 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{r.syllabus}</p>
                </div>
                <button
                  onClick={() => setSelectedRoutine(r)}
                  className="mt-4 w-full rounded-xl bg-slate-100 py-2 text-sm font-bold text-slate-800 transition hover:bg-blue-600 hover:text-white dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-blue-600"
                >
                  বিস্তারিত সিলেবাস
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Job Circulars Tab */}
      {tab === 'circulars' && (
        <div className="space-y-4">
          {JOB_CIRCULARS.map((c) => {
            const left = daysRemaining(c.deadline);
            return (
              <div
                key={c.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    <span className="rounded bg-blue-100 px-2 py-0.5 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                      {c.category}
                    </span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {c.grade}
                    </span>
                    <span className={`rounded px-2 py-0.5 ${left <= 15 ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'}`}>
                      {left > 0 ? `আর ${left} দিন বাকি` : 'সময় শেষ'}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{c.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {c.organization} · পদসংখ্যা: <strong>{c.vacancies}</strong>
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    যোগ্যতা: {c.education} · ফি: {c.fee} · সর্বোচ্চ বয়স: {c.maxAge} বছর
                  </p>
                </div>
                <a
                  href={c.applyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
                >
                  আবেদন পোর্টাল <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            );
          })}
        </div>
      )}

      {/* PDF Library Tab */}
      {tab === 'pdfs' && (
        <div className="space-y-4">
          <div className="flex gap-2">
            {['সব', 'ফ্রি', 'প্রিমিয়াম'].map((f) => (
              <button
                key={f}
                onClick={() => setPdfFilter(f)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold ${
                  pdfFilter === f
                    ? 'bg-orange-500 text-white'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredPdfs.map((p) => (
              <div
                key={p.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {p.subject}
                    </span>
                    <span className={`rounded px-2 py-0.5 ${p.access === 'ফ্রি' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'}`}>
                      {p.access}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">{p.title}</h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {p.pages} পৃষ্ঠা · {p.exam}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedPdf(p)}
                  className="mt-4 w-full rounded-xl bg-blue-600 py-2 text-sm font-bold text-white transition hover:bg-blue-700"
                >
                  ব্রাউজারে পড়ুন (প্রিভিউ)
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Videos Tab */}
      {tab === 'videos' && (
        <div className="grid gap-4 md:grid-cols-2">
          {VIDEO_CLASSES.map((v) => (
            <div
              key={v.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded bg-violet-100 px-2 py-0.5 text-xs font-bold text-violet-700 dark:bg-violet-900/40 dark:text-violet-300">
                    {v.subject}
                  </span>
                  <span className={`rounded px-2 py-0.5 text-xs font-bold ${v.access === 'ফ্রি' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'}`}>
                    {v.access}
                  </span>
                </div>
                <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">{v.title}</h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{v.instructor}</p>
                <div className="mt-3 flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {v.duration}</span>
                  <span>{v.views} ভিউ</span>
                  <span>{v.chapters.length}টি চ্যাপ্টার</span>
                </div>
              </div>
              <button
                onClick={() => {
                  setSelectedVideo(v);
                  setActiveChapter(0);
                }}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-2.5 text-sm font-bold text-white hover:brightness-110"
              >
                <Play className="h-4 w-4" /> ক্লাস প্রিভিউ দেখুন
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Printable OMR Sheet Tab */}
      {tab === 'omr' && (
        <div className="space-y-4">
          <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200">প্রশ্ন সংখ্যা:</span>
              {[50, 100, 200].map((cnt) => (
                <button
                  key={cnt}
                  onClick={() => setOmrCount(cnt)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                    omrCount === cnt
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {cnt} নম্বর
                </button>
              ))}
            </div>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
            >
              <Printer className="h-4 w-4" /> প্রিন্ট / PDF সেভ করুন
            </button>
          </div>

          {/* A4 1-Page Printable OMR Sheet */}
          <div className="omr-print-area relative rounded-2xl border-2 border-slate-900 bg-white p-4 text-slate-900 shadow-sm sm:p-6">
            {/* Corner OMR registration marks */}
            <span className="absolute top-2 left-2 h-2.5 w-2.5 bg-slate-900" aria-hidden="true" />
            <span className="absolute top-2 right-2 h-2.5 w-2.5 bg-slate-900" aria-hidden="true" />
            <span className="absolute bottom-2 left-2 h-2.5 w-2.5 bg-slate-900" aria-hidden="true" />
            <span className="absolute bottom-2 right-2 h-2.5 w-2.5 bg-slate-900" aria-hidden="true" />

            {/* Compact Exam Header */}
            <div className="omr-header mb-3 border-b-2 border-slate-900 px-3 pb-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold leading-tight sm:text-lg">
                    প্রস্তুতি লাইভ (LivePrep BD) — OMR উত্তরপত্র ({omrCount} নম্বর)
                  </h2>
                  <p className="text-[10px] text-slate-600">
                    নির্দেশনা: কালো বলপয়েন্ট কলম দিয়ে সঠিক বৃত্তটি সম্পূর্ণ ভরাট করুন। ঘষামাজা বা ফ্লুইড ব্যবহার করবেন না।
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] font-bold">
                  <span>সেট:</span>
                  {['A', 'B', 'C', 'D'].map((s) => (
                    <span
                      key={s}
                      className="flex h-5 w-5 items-center justify-center rounded-full border border-slate-900"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-[10px] font-semibold sm:grid-cols-4">
                <div className="border-b border-dotted border-slate-500 pb-0.5">নাম:</div>
                <div className="border-b border-dotted border-slate-500 pb-0.5">রোল নং:</div>
                <div className="border-b border-dotted border-slate-500 pb-0.5">তারিখ:</div>
                <div className="border-b border-dotted border-slate-500 pb-0.5">প্রাপ্ত নম্বর:</div>
              </div>
            </div>

            {/* Bubble Grid — ordered column-wise top-to-bottom like real BCS/Bank OMR */}
            {(() => {
              const cols = omrCount === 200 ? 5 : omrCount === 100 ? 4 : 2;
              const perCol = Math.ceil(omrCount / cols);
              const gridCls =
                omrCount === 200
                  ? 'omr-grid-200 grid grid-cols-2 gap-x-3 sm:grid-cols-3 md:grid-cols-5'
                  : omrCount === 100
                  ? 'omr-grid-100 grid grid-cols-2 gap-x-4 sm:grid-cols-4'
                  : 'omr-grid-50 grid grid-cols-1 gap-x-6 sm:grid-cols-2';
              const bubbleCls =
                omrCount === 200
                  ? 'omr-bubble-200 h-4 w-4 text-[9px]'
                  : omrCount === 100
                  ? 'omr-bubble-100 h-5 w-5 text-[10px]'
                  : 'omr-bubble-50 h-6 w-6 text-[11px]';
              const rowCls =
                omrCount === 200
                  ? 'omr-row-200 py-0.5'
                  : omrCount === 100
                  ? 'omr-row-100 py-1'
                  : 'omr-row-50 py-1';

              return (
                <div className={gridCls}>
                  {Array.from({ length: cols }, (_, colIdx) => {
                    const start = colIdx * perCol;
                    const end = Math.min(omrCount, start + perCol);
                    return (
                      <div key={colIdx} className="space-y-0">
                        {Array.from({ length: end - start }, (_, rowIdx) => {
                          const qNum = start + rowIdx + 1;
                          return (
                            <div
                              key={qNum}
                              className={`flex items-center justify-between border-b border-slate-200 ${rowCls}`}
                            >
                              <span
                                className={`font-mono font-bold tabular-nums ${
                                  omrCount === 200 ? 'omr-num-200 w-6 text-[9px]' : 'w-7 text-[11px]'
                                }`}
                              >
                                {qNum}.
                              </span>
                              <div className="omr-bubbles-wrap flex items-center gap-1">
                                {BUBBLE_LABELS.map((b) => (
                                  <span
                                    key={b}
                                    className={`flex items-center justify-center rounded-full border border-slate-800 font-semibold ${bubbleCls}`}
                                  >
                                    {b}
                                  </span>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              );
            })()}

            {/* Compact Footer */}
            <div className="omr-footer mt-2.5 flex items-center justify-between border-t border-slate-400 px-3 pt-1.5 text-[9px] font-semibold text-slate-600">
              <span>প্রস্তুতি লাইভ — live-prep (A4 One-Page OMR)</span>
              <span>পরীক্ষার্থীর স্বাক্ষর: ___________________</span>
            </div>
          </div>
        </div>
      )}

      {/* Routine Detail Modal */}
      {selectedRoutine && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-4" onClick={() => setSelectedRoutine(null)}>
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6 dark:border-slate-700 dark:bg-slate-900" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="rounded bg-blue-100 px-2 py-0.5 text-xs font-bold text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                  {selectedRoutine.exam}
                </span>
                <h3 className="mt-2 text-xl font-bold text-slate-900 dark:text-white">{selectedRoutine.title}</h3>
              </div>
              <button onClick={() => setSelectedRoutine(null)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm text-slate-700 dark:text-slate-300">
              <p><strong>পরবর্তী পরীক্ষা:</strong> {selectedRoutine.nextDate}</p>
              <p><strong>সিলেবাস:</strong> {selectedRoutine.syllabus}</p>
              <p><strong>সহায়ক বই:</strong> {selectedRoutine.sources}</p>
            </div>
            <button
              onClick={() => setSelectedRoutine(null)}
              className="mt-6 w-full rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white"
            >
              বন্ধ করুন
            </button>
          </div>
        </div>
      )}

      {/* PDF In-Browser Reader Modal */}
      {selectedPdf && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-4" onClick={() => setSelectedPdf(null)}>
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6 dark:border-slate-700 dark:bg-slate-900" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
              <div>
                <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                  ওয়েব প্রিভিউ · {selectedPdf.pages} পৃষ্ঠা
                </span>
                <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">{selectedPdf.title}</h3>
              </div>
              <button onClick={() => setSelectedPdf(null)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-700 dark:text-slate-200">
              {selectedPdf.summary.map((line, i) => (
                <li key={i} className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <button
              onClick={() => setSelectedPdf(null)}
              className="mt-5 w-full rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white"
            >
              পড়া শেষ করুন
            </button>
          </div>
        </div>
      )}

      {/* Video Chapter Player Preview Modal */}
      {selectedVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-4" onClick={() => setSelectedVideo(null)}>
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900" onClick={(e) => e.stopPropagation()}>
            <div className="flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 p-8 text-center text-white">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm">
                <Play className="ml-1 h-8 w-8 text-amber-300" />
              </div>
              <p className="mt-3 text-xs font-bold uppercase tracking-wide text-amber-300">
                চ্যাপ্টার {activeChapter + 1}: {selectedVideo.chapters[activeChapter].time}
              </p>
              <h3 className="mt-1 text-lg font-bold">{selectedVideo.chapters[activeChapter].title}</h3>
              <p className="mt-1 text-xs text-slate-300">{selectedVideo.instructor}</p>
            </div>
            <div className="p-5">
              <div className="mb-3 flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">ক্লাসের চ্যাপ্টারসমূহ</h4>
                <button onClick={() => setSelectedVideo(null)} className="text-xs font-semibold text-slate-500 hover:text-rose-600">
                  বন্ধ করুন
                </button>
              </div>
              <div className="space-y-2">
                {selectedVideo.chapters.map((ch, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveChapter(idx)}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
                      activeChapter === idx
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <span>{ch.title}</span>
                    <span className="text-xs font-bold opacity-80">{ch.time}</span>
                  </button>
                ))}
              </div>
              <p className="mt-4 rounded-xl bg-blue-50 p-3 text-xs text-blue-900 dark:bg-blue-950/40 dark:text-blue-200">
                <strong>মূল সারসংক্ষেপ:</strong> {selectedVideo.takeaways}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
