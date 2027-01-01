import { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  Flag,
  Bookmark,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Trophy,
  Play,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  BookOpen,
} from 'lucide-react';
import { EXAM_PRESETS, QUESTION_BANK } from '../data/questions';

const OPTION_LABELS = ['ক', 'খ', 'গ', 'ঘ'];

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function buildQuestions(preset) {
  if (preset.subjectFilter) {
    const exact = QUESTION_BANK.filter((q) => q.subject === preset.subjectFilter);
    return exact.slice(0, preset.questionCount);
  }
  if (preset.yearFilter) {
    const exact = QUESTION_BANK.filter((q) => q.exam === preset.exam && q.year === preset.yearFilter);
    return exact.slice(0, preset.questionCount);
  }
  if (preset.yearFilters && preset.yearFilters.length > 0) {
    const exact = QUESTION_BANK.filter(
      (q) => q.exam === preset.exam && preset.yearFilters.includes(q.year)
    );
    return exact.slice(0, preset.questionCount);
  }
  if (preset.exam === 'ALL') return QUESTION_BANK.slice(0, preset.questionCount);
  const exact = QUESTION_BANK.filter((q) => q.exam === preset.exam);
  const others = QUESTION_BANK.filter((q) => q.exam !== preset.exam);
  return [...exact, ...others].slice(0, preset.questionCount);
}

export default function ExamEngine({ initialPresetId, bookmarks, onToggleBookmark, onExamComplete }) {
  const [selectedPreset, setSelectedPreset] = useState(
    () => EXAM_PRESETS.find((p) => p.id === initialPresetId) || EXAM_PRESETS[0]
  );
  const [lobbyTab, setLobbyTab] = useState('all');
  const [stage, setStage] = useState(initialPresetId ? 'running' : 'lobby');
  const [questions, setQuestions] = useState(() => buildQuestions(selectedPreset));
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flagged, setFlagged] = useState({});
  const [timeLeft, setTimeLeft] = useState(selectedPreset.durationSec);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (initialPresetId) {
      const p = EXAM_PRESETS.find((x) => x.id === initialPresetId);
      if (p) startExam(p);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPresetId]);

  useEffect(() => {
    if (stage !== 'running') return;
    if (timeLeft <= 0) {
      submitExam();
      return;
    }
    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, timeLeft]);

  const startExam = (preset) => {
    const qs = buildQuestions(preset);
    setSelectedPreset(preset);
    setQuestions(qs);
    setAnswers({});
    setFlagged({});
    setCurrentIdx(0);
    setTimeLeft(preset.durationSec);
    setResult(null);
    setStage('running');
  };

  const submitExam = () => {
    let correct = 0;
    let wrong = 0;
    let skipped = 0;
    const subjectStats = {};
    const mistakeIds = [];

    questions.forEach((q) => {
      if (!subjectStats[q.subject]) {
        subjectStats[q.subject] = { correct: 0, wrong: 0, total: 0 };
      }
      subjectStats[q.subject].total += 1;

      const userAns = answers[q.id];
      if (userAns === undefined) {
        skipped += 1;
      } else if (userAns === q.answer) {
        correct += 1;
        subjectStats[q.subject].correct += 1;
      } else {
        wrong += 1;
        subjectStats[q.subject].wrong += 1;
        mistakeIds.push(q.id);
      }
    });

    const netScore = Number((correct * selectedPreset.markPerQ - wrong * selectedPreset.negativeMark).toFixed(2));
    const totalMarks = questions.length * selectedPreset.markPerQ;
    const accuracy = correct + wrong > 0 ? Math.round((correct / (correct + wrong)) * 100) : 0;
    const ratio = totalMarks > 0 ? Math.max(0, netScore / totalMarks) : 0;
    const simulatedRank = Math.max(12, Math.round(4850 * (1 - ratio * 0.94)));
    const percentile = Math.min(99, Math.max(15, Math.round(ratio * 100)));

    const summary = {
      id: Date.now(),
      presetTitle: selectedPreset.title,
      exam: selectedPreset.exam,
      date: new Date().toLocaleDateString('bn-BD'),
      correct,
      wrong,
      skipped,
      netScore,
      totalMarks,
      accuracy,
      negativeMark: selectedPreset.negativeMark,
      simulatedRank,
      percentile,
      subjectStats,
      mistakeIds,
    };

    setResult(summary);
    setStage('result');
    onExamComplete(summary);
  };

  const currentQ = questions[currentIdx];

  const answeredCount = useMemo(() => Object.keys(answers).length, [answers]);

  const visiblePresets = useMemo(() => {
    if (lobbyTab === 'bcs-wise') return EXAM_PRESETS.filter((p) => p.category === 'bcs-wise');
    if (lobbyTab === 'general') return EXAM_PRESETS.filter((p) => p.category !== 'bcs-wise');
    return EXAM_PRESETS;
  }, [lobbyTab]);

  // Lobby
  if (stage === 'lobby') {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700 dark:bg-orange-900/40 dark:text-orange-300">
              লগইন ছাড়াই উন্মুক্ত
            </span>
            <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
              লাইভ ও ডেমো মডেল টেস্ট সেন্টার
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              টাইমার, রিয়েল নেগেটিভ মার্কিং, মেরিট পজিশন ও রেফারেন্সসহ ব্যাখ্যার সাথে নিজেকে যাচাই করুন
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: `সকল টেস্ট (${EXAM_PRESETS.length})` },
              { id: 'bcs-wise', label: 'বিসিএস-ভিত্তিক সমাধান' },
              { id: 'general', label: 'ট্র্যাক মডেল টেস্ট' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setLobbyTab(t.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  lobbyTab === t.id
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {visiblePresets.map((preset) => (
            <div
              key={preset.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                    {preset.exam === 'ALL' ? 'কম্বাইন্ড' : preset.exam}
                  </span>
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    ফ্রি মডেল টেস্ট
                  </span>
                </div>
                <h2 className="mt-3 text-xl font-bold text-slate-900 dark:text-white">{preset.title}</h2>
                <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800">
                    <p className="font-extrabold text-slate-900 dark:text-white">{preset.questionCount}টি</p>
                    <p className="text-slate-500 dark:text-slate-400">প্রশ্ন</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800">
                    <p className="font-extrabold text-slate-900 dark:text-white">{Math.floor(preset.durationSec / 60)} মিনিট</p>
                    <p className="text-slate-500 dark:text-slate-400">সময়</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800">
                    <p className="font-extrabold text-rose-600 dark:text-rose-400">-{preset.negativeMark}</p>
                    <p className="text-slate-500 dark:text-slate-400">নেগেটিভ</p>
                  </div>
                </div>
              </div>
              <button
                onClick={() => startExam(preset)}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3 text-sm font-bold text-white shadow-sm transition hover:brightness-110"
              >
                <Play className="h-4 w-4" />
                পরীক্ষা শুরু করুন
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Result View
  if (stage === 'result' && result) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-700 p-6 text-white sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-300">ফলাফল ও বিশ্লেষণ</p>
                <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">{result.presetTitle}</h1>
                <p className="mt-1 text-sm text-blue-100">
                  নেগেটিভ মার্কিং: -{result.negativeMark} প্রতি ভুল উত্তরে
                </p>
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-white/15 px-5 py-3 backdrop-blur-sm">
                <Trophy className="h-8 w-8 text-amber-300" />
                <div>
                  <p className="text-xs text-blue-100">অনুমিত মেধাক্রম</p>
                  <p className="text-2xl font-extrabold">#{result.simulatedRank}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              <div className="rounded-xl bg-blue-50 p-3.5 text-center dark:bg-blue-950/40">
                <p className="text-2xl font-extrabold text-blue-700 dark:text-blue-300">{result.netScore}</p>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400">মোট স্কোর / {result.totalMarks}</p>
              </div>
              <div className="rounded-xl bg-emerald-50 p-3.5 text-center dark:bg-emerald-950/40">
                <p className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-300">{result.correct}</p>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400">সঠিক উত্তর</p>
              </div>
              <div className="rounded-xl bg-rose-50 p-3.5 text-center dark:bg-rose-950/40">
                <p className="text-2xl font-extrabold text-rose-700 dark:text-rose-300">{result.wrong}</p>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400">ভুল উত্তর</p>
              </div>
              <div className="rounded-xl bg-slate-100 p-3.5 text-center dark:bg-slate-800">
                <p className="text-2xl font-extrabold text-slate-700 dark:text-slate-200">{result.skipped}</p>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400">উত্তর দেননি</p>
              </div>
              <div className="col-span-2 rounded-xl bg-amber-50 p-3.5 text-center sm:col-span-1 dark:bg-amber-950/40">
                <p className="text-2xl font-extrabold text-amber-700 dark:text-amber-300">{result.accuracy}%</p>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400">নির্ভুলতা</p>
              </div>
            </div>

            {/* Subject Breakdown */}
            <div className="mt-6">
              <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">বিষয়ভিত্তিক পারফরম্যান্স</h3>
              <div className="space-y-2.5">
                {Object.entries(result.subjectStats).map(([subj, st]) => {
                  const pct = Math.round((st.correct / st.total) * 100);
                  return (
                    <div key={subj}>
                      <div className="mb-1 flex justify-between text-xs font-semibold">
                        <span className="text-slate-700 dark:text-slate-300">{subj}</span>
                        <span className="text-slate-500 dark:text-slate-400">{st.correct}/{st.total} ({pct}%)</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className={`h-full rounded-full ${pct >= 70 ? 'bg-emerald-500' : pct >= 40 ? 'bg-amber-500' : 'bg-rose-500'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={() => startExam(selectedPreset)}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
              >
                <RotateCcw className="h-4 w-4" />
                পুনরায় পরীক্ষা দিন
              </button>
              <button
                onClick={() => setStage('lobby')}
                className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                অন্য পরীক্ষা বেছে নিন
              </button>
            </div>
          </div>
        </div>

        {/* Full Explanations */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            সকল প্রশ্নের বিস্তারিত সমাধান ও ব্যাখ্যা
          </h2>
          {questions.map((q, idx) => {
            const userAns = answers[q.id];
            const isCorrect = userAns === q.answer;
            const isSkipped = userAns === undefined;
            const isSaved = bookmarks.includes(q.id);
            return (
              <div
                key={q.id}
                className={`rounded-2xl border p-5 ${
                  isSkipped
                    ? 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                    : isCorrect
                    ? 'border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/60 dark:bg-emerald-950/20'
                    : 'border-rose-200 bg-rose-50/40 dark:border-rose-900/60 dark:bg-rose-950/20'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    {isSkipped ? (
                      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
                    ) : isCorrect ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                    ) : (
                      <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                    )}
                    <div>
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        প্রশ্ন {idx + 1} · {q.subject} · {q.year}
                      </p>
                      <h3 className="mt-0.5 text-base font-bold text-slate-900 dark:text-white">{q.question}</h3>
                    </div>
                  </div>
                  <button
                    onClick={() => onToggleBookmark(q.id)}
                    className={`rounded-lg p-1.5 transition ${isSaved ? 'text-amber-500' : 'text-slate-400 hover:text-amber-500'}`}
                    title="বুকমার্ক করুন"
                  >
                    <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, oi) => {
                    const correctOpt = oi === q.answer;
                    const chosenOpt = oi === userAns;
                    return (
                      <div
                        key={oi}
                        className={`rounded-xl border px-3.5 py-2 text-sm font-medium ${
                          correctOpt
                            ? 'border-emerald-500 bg-emerald-100/70 text-emerald-900 dark:border-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-200'
                            : chosenOpt
                            ? 'border-rose-400 bg-rose-100/70 text-rose-900 dark:border-rose-600 dark:bg-rose-900/40 dark:text-rose-200'
                            : 'border-slate-200 bg-white/70 text-slate-700 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300'
                        }`}
                      >
                        <span className="mr-1.5 font-bold">{OPTION_LABELS[oi]})</span> {opt}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-3 rounded-xl border border-blue-100 bg-blue-50/70 p-3.5 text-sm dark:border-blue-900/50 dark:bg-blue-950/30">
                  <p className="font-semibold text-blue-900 dark:text-blue-200">
                    <BookOpen className="mr-1 inline h-4 w-4" /> ব্যাখ্যা: {q.explanation}
                  </p>
                  <p className="mt-1 text-xs font-medium text-blue-700/80 dark:text-blue-300/80">
                    রেফারেন্স: {q.reference}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Running Exam View
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Top Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h1 className="text-lg font-bold text-slate-900 dark:text-white">{selectedPreset.title}</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            উত্তর দেওয়া হয়েছে: {answeredCount}/{questions.length} · নেগেটিভ মার্কিং: -{selectedPreset.negativeMark}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div
            className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-extrabold ${
              timeLeft < 60
                ? 'animate-pulse bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300'
                : 'bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
            }`}
          >
            <Clock className="h-4 w-4" />
            {formatTime(timeLeft)}
          </div>
          <button
            onClick={submitExam}
            className="rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2 text-sm font-bold text-white shadow-sm hover:brightness-110"
          >
            সাবমিট করুন
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Question Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-bold text-white">
                প্রশ্ন {currentIdx + 1} / {questions.length}
              </span>
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {currentQ.subject}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setFlagged((f) => ({ ...f, [currentQ.id]: !f[currentQ.id] }))}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  flagged[currentQ.id]
                    ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                <Flag className="h-3.5 w-3.5" /> রিভিউ
              </button>
              <button
                onClick={() => onToggleBookmark(currentQ.id)}
                className={`rounded-lg p-1.5 transition ${
                  bookmarks.includes(currentQ.id)
                    ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300'
                    : 'bg-slate-100 text-slate-500 hover:text-amber-500 dark:bg-slate-800 dark:text-slate-400'
                }`}
                title="বুকমার্ক"
              >
                <Bookmark className={`h-4 w-4 ${bookmarks.includes(currentQ.id) ? 'fill-current' : ''}`} />
              </button>
            </div>
          </div>

          <h2 className="mt-5 text-xl font-bold leading-snug text-slate-900 dark:text-white">
            {currentQ.question}
          </h2>

          <div className="mt-6 space-y-3">
            {currentQ.options.map((opt, oi) => {
              const selected = answers[currentQ.id] === oi;
              return (
                <button
                  key={oi}
                  onClick={() => setAnswers((prev) => ({ ...prev, [currentQ.id]: oi }))}
                  className={`flex w-full items-center gap-3.5 rounded-xl border p-4 text-left text-base font-medium transition ${
                    selected
                      ? 'border-blue-600 bg-blue-50 text-blue-900 shadow-sm dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-200'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-blue-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:border-blue-600'
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-bold ${
                      selected
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {OPTION_LABELS[oi]}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              disabled={currentIdx === 0}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 disabled:opacity-40 sm:px-4 sm:text-sm dark:border-slate-700 dark:text-slate-200"
            >
              <ArrowLeft className="h-4 w-4" /> পূর্ববর্তী
            </button>
            <button
              onClick={() =>
                setAnswers((prev) => {
                  const copy = { ...prev };
                  delete copy[currentQ.id];
                  return copy;
                })
              }
              className="text-xs font-semibold text-slate-500 hover:text-rose-600 dark:text-slate-400"
            >
              অপশন মুছুন
            </button>
            {currentIdx < questions.length - 1 ? (
              <button
                onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 sm:px-4 sm:text-sm"
              >
                পরবর্তী <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={submitExam}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 sm:px-4 sm:text-sm"
              >
                সাবমিট করুন
              </button>
            )}
          </div>
        </div>

        {/* OMR Navigator Palette */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-4 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">প্রশ্ন নেভিগেটর</h3>
          <div className="mt-4 grid grid-cols-5 gap-2">
            {questions.map((q, idx) => {
              const isAnswered = answers[q.id] !== undefined;
              const isFlag = flagged[q.id];
              const isCurrent = idx === currentIdx;
              return (
                <button
                  key={q.id}
                  onClick={() => setCurrentIdx(idx)}
                  className={`flex h-10 items-center justify-center rounded-xl text-sm font-bold transition ${
                    isCurrent
                      ? 'ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-slate-900'
                      : ''
                  } ${
                    isFlag
                      ? 'bg-amber-400 text-slate-900'
                      : isAnswered
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
          <div className="mt-5 space-y-1.5 border-t border-slate-100 pt-4 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded bg-blue-600" /> উত্তর দেওয়া হয়েছে ({answeredCount})
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded bg-amber-400" /> রিভিউয়ের জন্য চিহ্নিত ({Object.values(flagged).filter(Boolean).length})
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded bg-slate-200 dark:bg-slate-700" /> বাকি আছে ({questions.length - answeredCount})
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
