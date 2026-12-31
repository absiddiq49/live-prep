import { useEffect, useMemo, useState } from 'react';
import {
  Shield,
  Search,
  BookOpen,
  FileText,
  CheckCircle2,
  Eye,
  EyeOff,
  Scale,
  Clock,
  Play,
  RotateCcw,
  Layers,
  Award,
} from 'lucide-react';
import {
  POLICE_TRACKS,
  POLICE_SECTIONS,
  POLICE_MCQS,
  DRAFTING_GUIDES,
  BP_FORMS,
  POLICE_CHECKLIST,
} from '../data/police';

const LAW_FILTERS = ['সব', 'CrPC ১৮৯৮', 'Penal Code ১৮৬০', 'PRB ১৯৪৩', 'Evidence Act ১৮৭২', 'বিশেষ আইন'];
const YEAR_FILTERS = ['সব', '২০২৫', '২০২৪', '২০২৩', '২০২২', '২০২১', '২০২০', '২০১৯'];
const RANK_FILTERS = ['সব', 'Constable → ASI', 'ASI → SI', 'SI → Inspector'];
const OPT_LABELS = ['ক', 'খ', 'গ', 'ঘ'];

function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function PoliceView() {
  const [tab, setTab] = useState('tracks');
  const [lawFilter, setLawFilter] = useState('সব');
  const [yearFilter, setYearFilter] = useState('সব');
  const [rankFilter, setRankFilter] = useState('সব');
  const [query, setQuery] = useState('');
  const [revealed, setRevealed] = useState({});
  const [picked, setPicked] = useState({});

  // Study Checklist persisted in localStorage
  const [checked, setChecked] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('liveprep_police_checklist') || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('liveprep_police_checklist', JSON.stringify(checked));
    } catch {
      // Ignore storage errors
    }
  }, [checked]);

  // Interactive Timed Exam Mode State
  const [examActive, setExamActive] = useState(false);
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [examQuestions, setExamQuestions] = useState([]);
  const [examAnswers, setExamAnswers] = useState({});
  const [examTime, setExamTime] = useState(0);

  // Flashcard state
  const [cardIdx, setCardIdx] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);

  useEffect(() => {
    if (!examActive || examSubmitted) return;
    if (examTime <= 0) {
      setExamSubmitted(true);
      return;
    }
    const timer = setInterval(() => setExamTime((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [examActive, examSubmitted, examTime]);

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

  const filteredMcqs = useMemo(() => {
    return POLICE_MCQS.filter((q) => {
      if (yearFilter !== 'সব' && q.year !== yearFilter) return false;
      if (rankFilter !== 'সব' && q.rank !== rankFilter) return false;
      return true;
    });
  }, [yearFilter, rankFilter]);

  const startPoliceExam = () => {
    const pool = filteredMcqs.length >= 4 ? filteredMcqs : POLICE_MCQS;
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    setExamQuestions(shuffled);
    setExamAnswers({});
    setExamTime(shuffled.length * 30);
    setExamSubmitted(false);
    setExamActive(true);
  };

  const examScore = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    examQuestions.forEach((q) => {
      if (examAnswers[q.id] === undefined) return;
      if (examAnswers[q.id] === q.answer) correct += 1;
      else wrong += 1;
    });
    const skipped = examQuestions.length - correct - wrong;
    const pct = examQuestions.length > 0 ? Math.round((correct / examQuestions.length) * 100) : 0;
    return { correct, wrong, skipped, pct, passed: pct >= 50 };
  }, [examQuestions, examAnswers]);

  const toggleChecklist = (id) => {
    setChecked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const currentCard = POLICE_SECTIONS[cardIdx % POLICE_SECTIONS.length];

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Hero Banner */}
      <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#0b1f3a] via-[#12335c] to-[#1e293b] p-6 text-white shadow-lg sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-300">
          <Shield className="h-3.5 w-3.5" /> বাংলাদেশ পুলিশ বিভাগীয় পদোন্নতি প্রস্তুতি
        </div>
        <h1 className="mt-3 text-2xl font-bold leading-snug sm:text-3xl">
          পুলিশ পদোন্নতি — বিগত প্রশ্ন, MCQ পরীক্ষা ও PRB গাইড
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-200">
          ২০১৯–২০২৫ সালের প্রচলিত বিভাগীয় পরীক্ষার প্যাটার্নভিত্তিক ২০+ আইন MCQ, লাইভ টাইমড পরীক্ষা, বিপি ফর্ম চিট শিট, ফ্ল্যাশকার্ড রিভিশন এবং GD/FIR/CD ড্রাফটিং — সব এক জায়গায়।
        </p>
        <p className="mt-3 text-[11px] text-amber-200/80">
          * চূড়ান্ত নম্বর বণ্টন ও পরীক্ষার তারিখ পুলিশ সদর দপ্তর (PHQ)-এর সর্বশেষ বিজ্ঞপ্তি অনুযায়ী অনুসরণীয়।
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'tracks', label: 'ট্র্যাক ও চেকলিস্ট', icon: Shield },
          { id: 'mcq', label: 'বিগত প্রশ্ন ও পরীক্ষা (২০+)', icon: BookOpen },
          { id: 'sections', label: 'ধারা ও বিপি ফর্ম', icon: Scale },
          { id: 'drafting', label: 'ফ্ল্যাশকার্ড ও ড্রাফটিং', icon: Layers },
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

      {/* TRACKS & CHECKLIST */}
      {tab === 'tracks' && (
        <div className="space-y-6">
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
                  <ul className="mt-3 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                    {tr.stages.map((st, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>{st}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  onClick={() => setTab('mcq')}
                  className="mt-5 w-full rounded-xl bg-blue-700 py-2.5 text-sm font-bold text-white hover:bg-blue-800"
                >
                  বিগত প্রশ্ন ও পরীক্ষা দিন
                </button>
              </div>
            ))}
          </div>

          {/* Interactive Study Checklist */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                প্রস্তুতি অগ্রগতি চেকলিস্ট (ডিউটি ফ্রেন্ডলি)
              </h2>
              <span className="rounded-full bg-blue-100 px-3 py-1 font-mono text-xs font-bold text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                {checked.length}/{POLICE_CHECKLIST.length} সম্পন্ন
              </span>
            </div>
            <div className="mb-4 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{ width: `${Math.round((checked.length / POLICE_CHECKLIST.length) * 100)}%` }}
              />
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {POLICE_CHECKLIST.map((item) => {
                const done = checked.includes(item.id);
                return (
                  <button
                    key={item.id}
                    onClick={() => toggleChecklist(item.id)}
                    className={`flex items-center gap-2.5 rounded-xl border p-3 text-left text-sm font-medium transition ${
                      done
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200'
                        : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200'
                    }`}
                  >
                    <CheckCircle2 className={`h-4 w-4 shrink-0 ${done ? 'text-emerald-600' : 'text-slate-300 dark:text-slate-600'}`} />
                    <span className={done ? 'line-through opacity-80' : ''}>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* PAST QUESTIONS & INTERACTIVE TIMED MCQ EXAM */}
      {tab === 'mcq' && (
        <div className="space-y-4">
          {examActive ? (
            <div className="space-y-4 rounded-2xl border border-blue-200 bg-white p-5 shadow-sm dark:border-blue-900/50 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    পুলিশ পদোন্নতি MCQ পরীক্ষা ({examQuestions.length} প্রশ্ন)
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    পাস মার্ক: ৫০% · ফিল্টার: {yearFilter} · {rankFilter}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {!examSubmitted && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3.5 py-1.5 font-mono text-sm font-bold text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                      <Clock className="h-4 w-4" /> {fmtTime(examTime)}
                    </span>
                  )}
                  <button
                    onClick={() => setExamActive(false)}
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300"
                  >
                    বন্ধ করুন
                  </button>
                </div>
              </div>

              {examSubmitted && (
                <div className={`rounded-2xl p-5 ${examScore.passed ? 'bg-emerald-50 dark:bg-emerald-950/30' : 'bg-rose-50 dark:bg-rose-950/30'}`}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Award className={`h-8 w-8 ${examScore.passed ? 'text-emerald-600' : 'text-rose-600'}`} />
                      <div>
                        <h3 className={`text-xl font-bold ${examScore.passed ? 'text-emerald-800 dark:text-emerald-200' : 'text-rose-800 dark:text-rose-200'}`}>
                          {examScore.passed ? 'অভিনন্দন! আপনি উত্তীর্ণ হয়েছেন' : 'আরও অনুশীলন প্রয়োজন'}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          সঠিক: {examScore.correct} · ভুল: {examScore.wrong} · বাকি: {examScore.skipped} · নির্ভুলতা: {examScore.pct}%
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={startPoliceExam}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> আবার পরীক্ষা দিন
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                {examQuestions.map((q, idx) => (
                  <div key={q.id} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                      <span className="rounded bg-blue-100 px-2 py-0.5 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">{q.law}</span>
                      <span className="rounded bg-amber-100 px-2 py-0.5 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">{q.year}</span>
                      <span className="text-slate-400">{q.rank}</span>
                    </div>
                    <h3 className="mt-2 text-sm font-bold text-slate-900 sm:text-base dark:text-white">
                      {idx + 1}. {q.question}
                    </h3>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {q.options.map((opt, oi) => {
                        const selected = examAnswers[q.id] === oi;
                        const isCorrect = examSubmitted && oi === q.answer;
                        const isWrong = examSubmitted && selected && oi !== q.answer;
                        return (
                          <button
                            key={oi}
                            disabled={examSubmitted}
                            onClick={() => setExamAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                            className={`rounded-xl border px-3 py-2 text-left text-sm font-medium transition ${
                              isCorrect
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                                : isWrong
                                ? 'border-rose-400 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200'
                                : selected
                                ? 'border-blue-600 bg-blue-50 text-blue-900 dark:bg-blue-950/40 dark:text-blue-200'
                                : 'border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                            }`}
                          >
                            <strong className="mr-1.5">{OPT_LABELS[oi]})</strong> {opt}
                          </button>
                        );
                      })}
                    </div>
                    {examSubmitted && (
                      <p className="mt-2.5 rounded-xl bg-blue-50 p-3 text-xs leading-relaxed text-blue-950 dark:bg-blue-950/30 dark:text-blue-100">
                        {q.explanation}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {!examSubmitted && (
                <button
                  onClick={() => setExamSubmitted(true)}
                  className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700"
                >
                  উত্তরপত্র সাবমিট করুন
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Filters + Start Exam CTA */}
              <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      স্মৃতি ও প্রচলিত প্যাটার্নভিত্তিক প্রশ্নব্যাংক ({filteredMcqs.length}টি)
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      সাল ও পদবি নির্বাচন করে সরাসরি টাইমড MCQ পরীক্ষা দিন অথবা নিচে ব্যাখ্যাসহ পড়ুন
                    </p>
                  </div>
                  <button
                    onClick={startPoliceExam}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 px-5 py-2.5 text-sm font-bold text-white shadow-md hover:brightness-110"
                  >
                    <Play className="h-4 w-4" /> টাইমড MCQ পরীক্ষা শুরু
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {YEAR_FILTERS.map((yr) => (
                    <button
                      key={yr}
                      onClick={() => setYearFilter(yr)}
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        yearFilter === yr ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {yr}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {RANK_FILTERS.map((rk) => (
                    <button
                      key={rk}
                      onClick={() => setRankFilter(rk)}
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        rankFilter === rk ? 'bg-amber-500 text-slate-950' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {rk}
                    </button>
                  ))}
                </div>
              </div>

              {/* Question Cards */}
              {filteredMcqs.map((q, idx) => {
                const isOpen = !!revealed[q.id];
                const chosen = picked[q.id];
                return (
                  <div
                    key={q.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                      <span className="rounded bg-blue-100 px-2 py-0.5 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">{q.law}</span>
                      <span className="rounded bg-amber-100 px-2 py-0.5 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">{q.year}</span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">{q.rank}</span>
                    </div>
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
            </>
          )}
        </div>
      )}

      {/* SECTIONS & BP FORMS CHEAT SHEET */}
      {tab === 'sections' && (
        <div className="space-y-6">
          {/* Quick BP Forms Table */}
          <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5 dark:border-amber-900/50 dark:bg-amber-950/20">
            <h2 className="mb-3 text-base font-bold text-slate-900 dark:text-white">
              গুরুত্বপূর্ণ বিপি (BP) ফর্ম কুইক চিট শিট
            </h2>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {BP_FORMS.map((f) => (
                <div
                  key={f.form}
                  className="rounded-xl border border-amber-200/80 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
                >
                  <p className="text-xs font-bold text-blue-700 dark:text-blue-400">{f.form}</p>
                  <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">{f.title}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{f.prb}</p>
                </div>
              ))}
            </div>
          </div>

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

      {/* FLASHCARDS & DRAFTING */}
      {tab === 'drafting' && (
        <div className="space-y-6">
          {/* Interactive Tap-to-Flip Flashcard */}
          <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 p-6 text-center dark:border-blue-900/50 dark:from-slate-900 dark:to-blue-950/30">
            <p className="text-xs font-bold text-blue-700 dark:text-blue-400">
              দ্রুত রিভিশন ফ্ল্যাশকার্ড ({(cardIdx % POLICE_SECTIONS.length) + 1}/{POLICE_SECTIONS.length})
            </p>
            <button
              onClick={() => setCardFlipped((f) => !f)}
              className="mx-auto mt-4 flex min-h-40 w-full max-w-xl flex-col items-center justify-center rounded-2xl border-2 border-blue-300 bg-white p-6 shadow-md transition hover:border-blue-500 dark:border-blue-800 dark:bg-slate-900"
            >
              {!cardFlipped ? (
                <>
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                    {currentCard.law}
                  </span>
                  <h3 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
                    {currentCard.ref}
                  </h3>
                  <p className="mt-2 text-xs text-slate-400">উত্তর দেখতে ট্যাপ করুন</p>
                </>
              ) : (
                <>
                  <h3 className="text-lg font-bold text-blue-700 dark:text-blue-400">{currentCard.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{currentCard.note}</p>
                </>
              )}
            </button>
            <div className="mt-4 flex justify-center gap-3">
              <button
                onClick={() => {
                  setCardIdx((i) => (i - 1 + POLICE_SECTIONS.length) % POLICE_SECTIONS.length);
                  setCardFlipped(false);
                }}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                ← পূর্ববর্তী
              </button>
              <button
                onClick={() => {
                  setCardIdx((i) => (i + 1) % POLICE_SECTIONS.length);
                  setCardFlipped(false);
                }}
                className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800"
              >
                পরবর্তী →
              </button>
            </div>
          </div>

          {/* Practical Drafting Templates */}
          <div className="grid gap-4 md:grid-cols-2">
            {DRAFTING_GUIDES.map((g) => (
              <div
                key={g.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                  <FileText className="h-3 w-3" /> {g.form}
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
        </div>
      )}
    </div>
  );
}
