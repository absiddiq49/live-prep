import { useMemo, useState } from 'react';
import { Search, Bookmark, Eye, EyeOff, BookOpen, CheckCircle2 } from 'lucide-react';
import { QUESTION_BANK, SUBJECTS } from '../data/questions';

const OPTION_LABELS = ['ক', 'খ', 'গ', 'ঘ'];
const EXAM_FILTERS = ['ALL', 'BCS', 'Bank', 'Primary', 'NTRCA', 'Grade 9-20', 'Bar Council', 'BJS'];

export default function ArchiveView({ initialExam = 'ALL', bookmarks, onToggleBookmark }) {
  const [examFilter, setExamFilter] = useState(initialExam);
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [revealed, setRevealed] = useState({});
  const [picked, setPicked] = useState({});

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return QUESTION_BANK.filter((item) => {
      if (examFilter !== 'ALL' && item.exam !== examFilter) return false;
      if (subjectFilter !== 'all' && item.subject !== subjectFilter) return false;
      if (
        q &&
        !item.question.toLowerCase().includes(q) &&
        !item.topic.toLowerCase().includes(q) &&
        !item.year.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [examFilter, subjectFilter, search]);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
          সেন্ট্রাল আর্কাইভ ও জব সল্যুশন
        </span>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
          ব্যাখ্যাসহ প্রশ্নব্যাংক (ওয়েবে উন্মুক্ত)
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          যেকোনো অপশনে ক্লিক করে নিজেকে যাচাই করুন অথবা ‘উত্তর ও ব্যাখ্যা দেখুন’ বাটনে ট্যাপ করুন
        </p>
      </div>

      {/* Filters */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap gap-2">
          {EXAM_FILTERS.map((ef) => (
            <button
              key={ef}
              onClick={() => setExamFilter(ef)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                examFilter === ef
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {ef === 'ALL' ? 'সকল পরীক্ষা' : ef}
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-12">
          <div className="relative sm:col-span-7">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="টপিক, প্রশ্ন বা সাল লিখে খুঁজুন..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div className="sm:col-span-5">
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
        মোট {filtered.length}টি প্রশ্ন পাওয়া গেছে
      </p>

      {/* Question Cards */}
      <div className="space-y-4">
        {filtered.map((q, idx) => {
          const isOpen = !!revealed[q.id];
          const chosen = picked[q.id];
          const isSaved = bookmarks.includes(q.id);
          return (
            <div
              key={q.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                  <span className="rounded bg-blue-100 px-2 py-0.5 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                    {q.exam}
                  </span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {q.subject}
                  </span>
                  <span className="rounded bg-amber-100 px-2 py-0.5 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                    {q.year}
                  </span>
                  <span className="text-slate-400">{q.difficulty}</span>
                </div>
                <button
                  onClick={() => onToggleBookmark(q.id)}
                  className={`rounded-lg p-1.5 transition ${isSaved ? 'text-amber-500' : 'text-slate-400 hover:text-amber-500'}`}
                  title="বুকমার্ক করুন"
                >
                  <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
                </button>
              </div>

              <h3 className="mt-2.5 text-base font-bold text-slate-900 sm:text-lg dark:text-white">
                {idx + 1}. {q.question}
              </h3>

              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {q.options.map((opt, oi) => {
                  const showResult = isOpen || chosen !== undefined;
                  const isCorrectOpt = oi === q.answer;
                  const isChosenWrong = chosen === oi && !isCorrectOpt;
                  return (
                    <button
                      key={oi}
                      onClick={() => {
                        setPicked((p) => ({ ...p, [q.id]: oi }));
                        setRevealed((r) => ({ ...r, [q.id]: true }));
                      }}
                      className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition ${
                        showResult && isCorrectOpt
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-200'
                          : isChosenWrong
                          ? 'border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-600 dark:bg-rose-950/40 dark:text-rose-200'
                          : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200'
                      }`}
                    >
                      <span>
                        <strong className="mr-1.5">{OPTION_LABELS[oi]})</strong> {opt}
                      </span>
                      {showResult && isCorrectOpt && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex items-center justify-between">
                <button
                  onClick={() => setRevealed((r) => ({ ...r, [q.id]: !r[q.id] }))}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:underline dark:text-blue-400"
                >
                  {isOpen ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  {isOpen ? 'ব্যাখ্যা লুকান' : 'উত্তর ও ব্যাখ্যা দেখুন'}
                </button>
                <span className="text-[11px] text-slate-400">টপিক: {q.topic}</span>
              </div>

              {isOpen && (
                <div className="mt-3 rounded-xl border border-blue-100 bg-blue-50/70 p-3.5 text-sm dark:border-blue-900/50 dark:bg-blue-950/30">
                  <p className="font-semibold text-blue-950 dark:text-blue-100">
                    <BookOpen className="mr-1 inline h-4 w-4 text-blue-600 dark:text-blue-400" />
                    {q.explanation}
                  </p>
                  <p className="mt-1.5 text-xs text-blue-700/80 dark:text-blue-300/80">
                    রেফারেন্স: {q.reference}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
