import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Bookmark,
  Eye,
  EyeOff,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  PlayCircle,
  RotateCcw,
} from 'lucide-react';
import { BCS_BATCHES, QUESTION_BANK, SUBJECTS } from '../data/questions';

const OPTION_LABELS = ['ক', 'খ', 'গ', 'ঘ'];
const EXAM_FILTERS = ['ALL', 'BCS', 'Bank', 'Primary', 'NTRCA', 'Grade 9-20', 'Bar Council', 'BJS'];
const DIFFICULTIES = ['ALL', 'Easy', 'Medium', 'Hard'];

const BCS_PRESET_MAP = {
  '৪৬তম বিসিএস': 'bcs-46',
  '৪৫তম বিসিএস': 'bcs-45',
  '৪৪তম বিসিএস': 'bcs-44-43',
  '৪৩তম বিসিএস': 'bcs-44-43',
};

export default function ArchiveView({
  initialExam = 'ALL',
  initialBcs = 'ALL',
  initialSubject = 'all',
  bookmarks,
  onToggleBookmark,
  onStartExam,
}) {
  const [examFilter, setExamFilter] = useState(initialExam);
  const [bcsBatchFilter, setBcsBatchFilter] = useState(initialBcs);
  const [subjectFilter, setSubjectFilter] = useState(initialSubject);
  const [difficultyFilter, setDifficultyFilter] = useState('ALL');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [search, setSearch] = useState('');
  const [revealed, setRevealed] = useState({});
  const [picked, setPicked] = useState({});

  useEffect(() => {
    setExamFilter(initialExam);
  }, [initialExam]);

  useEffect(() => {
    setBcsBatchFilter(initialBcs);
  }, [initialBcs]);

  useEffect(() => {
    setSubjectFilter(initialSubject);
  }, [initialSubject]);

  const examCounts = useMemo(() => {
    const map = { ALL: QUESTION_BANK.length };
    QUESTION_BANK.forEach((q) => {
      map[q.exam] = (map[q.exam] || 0) + 1;
    });
    return map;
  }, []);

  const bcsBatchCounts = useMemo(() => {
    const map = { ALL: 0 };
    QUESTION_BANK.forEach((q) => {
      if (q.exam === 'BCS') {
        map.ALL += 1;
        map[q.year] = (map[q.year] || 0) + 1;
      }
    });
    return map;
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return QUESTION_BANK.filter((item) => {
      if (examFilter !== 'ALL' && item.exam !== examFilter) return false;
      if (examFilter === 'BCS' && bcsBatchFilter !== 'ALL' && item.year !== bcsBatchFilter) return false;
      if (subjectFilter !== 'all' && item.subject !== subjectFilter) return false;
      if (difficultyFilter !== 'ALL' && item.difficulty !== difficultyFilter) return false;
      if (onlyBookmarked && !bookmarks.includes(item.id)) return false;
      if (
        q &&
        !item.question.toLowerCase().includes(q) &&
        !item.topic.toLowerCase().includes(q) &&
        !item.year.toLowerCase().includes(q) &&
        !item.subject.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [examFilter, bcsBatchFilter, subjectFilter, difficultyFilter, onlyBookmarked, bookmarks, search]);

  const sessionStats = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    filtered.forEach((q) => {
      if (picked[q.id] !== undefined) {
        if (picked[q.id] === q.answer) correct += 1;
        else wrong += 1;
      }
    });
    return { attempted: correct + wrong, correct, wrong };
  }, [filtered, picked]);

  const allRevealed = filtered.length > 0 && filtered.every((q) => !!revealed[q.id]);

  const toggleRevealAll = () => {
    if (allRevealed) {
      const next = { ...revealed };
      filtered.forEach((q) => delete next[q.id]);
      setRevealed(next);
    } else {
      const next = { ...revealed };
      filtered.forEach((q) => {
        next[q.id] = true;
      });
      setRevealed(next);
    }
  };

  const handleSelectExam = (ef) => {
    setExamFilter(ef);
    if (ef !== 'BCS') setBcsBatchFilter('ALL');
  };

  const matchingBcsPreset =
    examFilter === 'BCS' ? BCS_PRESET_MAP[bcsBatchFilter] || 'bcs-mini' : null;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
            সেন্ট্রাল আর্কাইভ ও জব সল্যুশন
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
            ব্যাখ্যাসহ প্রশ্নব্যাংক (ওয়েবে উন্মুক্ত)
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            প্রতি বিসিএস অনুযায়ী আলাদা প্রশ্ন সমাধান অথবা বিষয়ভিত্তিক অনুশীলন — যেকোনো অপশনে ক্লিক করে নিজেকে যাচাই করুন
          </p>
        </div>

        {/* Quick jump to BCS-Wise Solution */}
        <button
          onClick={() => {
            setExamFilter('BCS');
            if (bcsBatchFilter === 'ALL') setBcsBatchFilter(BCS_BATCHES[0]);
          }}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold shadow-sm transition ${
            examFilter === 'BCS'
              ? 'bg-indigo-600 text-white'
              : 'border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-300'
          }`}
        >
          <GraduationCap className="h-4 w-4" />
          বিসিএস-ভিত্তিক প্রশ্ন সমাধান
        </button>
      </div>

      {/* Filters */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap gap-2">
          {EXAM_FILTERS.map((ef) => (
            <button
              key={ef}
              onClick={() => handleSelectExam(ef)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                examFilter === ef
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <span>{ef === 'ALL' ? 'সকল পরীক্ষা' : ef}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  examFilter === ef
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-200/80 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                }`}
              >
                {examCounts[ef] || 0}
              </span>
            </button>
          ))}
        </div>

        {/* BCS-Wise Batch Filter Bar */}
        {examFilter === 'BCS' && (
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-3 dark:border-indigo-900/50 dark:bg-indigo-950/25">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-bold text-indigo-800 dark:text-indigo-300">
                <GraduationCap className="h-4 w-4" />
                বিসিএস ব্যাচ অনুযায়ী প্রশ্ন সমাধান:
              </span>
              {onStartExam && matchingBcsPreset && (
                <button
                  onClick={() => onStartExam(matchingBcsPreset)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1 text-xs font-bold text-white shadow-xs transition hover:bg-indigo-700"
                >
                  <PlayCircle className="h-3.5 w-3.5" />
                  {bcsBatchFilter === 'ALL' ? 'বিসিএস লাইভ টেস্ট দিন' : `${bcsBatchFilter} লাইভ টেস্ট`}
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setBcsBatchFilter('ALL')}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                  bcsBatchFilter === 'ALL'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-slate-700 hover:bg-indigo-100 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                সকল বিসিএস ({bcsBatchCounts.ALL || 0})
              </button>
              {BCS_BATCHES.map((batch) => (
                <button
                  key={batch}
                  onClick={() => setBcsBatchFilter(batch)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                    bcsBatchFilter === batch
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white text-slate-700 hover:bg-indigo-100 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  {batch} ({bcsBatchCounts[batch] || 0})
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-12">
          <div className="relative sm:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="টপিক, প্রশ্ন বা সাল লিখে খুঁজুন..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div className="sm:col-span-4">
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
          <div className="sm:col-span-3">
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d === 'ALL' ? 'সকল লেভেল' : `লেভেল: ${d}`}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Results & Study Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="font-bold text-slate-700 dark:text-slate-200">
            মোট {filtered.length}টি প্রশ্ন
          </span>
          {sessionStats.attempted > 0 && (
            <span className="inline-flex items-center gap-2 rounded-lg bg-white px-2.5 py-1 text-xs font-bold shadow-xs dark:bg-slate-800">
              <span className="text-emerald-600 dark:text-emerald-400">সঠিক: {sessionStats.correct}</span>
              <span className="text-slate-300">|</span>
              <span className="text-rose-600 dark:text-rose-400">ভুল: {sessionStats.wrong}</span>
              <button
                onClick={() => {
                  setPicked({});
                  setRevealed({});
                }}
                className="ml-1 inline-flex items-center gap-1 text-slate-500 hover:text-blue-600"
                title="অনুশীলন রিসেট করুন"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setOnlyBookmarked((b) => !b)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              onlyBookmarked
                ? 'bg-amber-500 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${onlyBookmarked ? 'fill-current' : ''}`} />
            শুধু বুকমার্ক ({bookmarks.length})
          </button>

          {filtered.length > 0 && (
            <button
              onClick={toggleRevealAll}
              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 transition hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-300"
            >
              {allRevealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {allRevealed ? 'সব ব্যাখ্যা লুকান' : 'সব উত্তর ও ব্যাখ্যা দেখুন'}
            </button>
          )}
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="text-base font-bold text-slate-700 dark:text-slate-200">
            এই ফিল্টারে কোনো প্রশ্ন পাওয়া যায়নি
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            অনুগ্রহ করে ফিল্টার পরিবর্তন করুন অথবা সার্চ বক্স খালি করুন
          </p>
          <button
            onClick={() => {
              setExamFilter('ALL');
              setBcsBatchFilter('ALL');
              setSubjectFilter('all');
              setDifficultyFilter('ALL');
              setOnlyBookmarked(false);
              setSearch('');
            }}
            className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white"
          >
            সকল ফিল্টার রিসেট করুন
          </button>
        </div>
      )}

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
