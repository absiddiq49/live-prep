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
  Lock,
  Download,
  Copy,
  Check,
  X,
  AlertCircle,
  Sparkles,
  Printer,
} from 'lucide-react';
import {
  POLICE_TRACKS,
  POLICE_SECTIONS,
  POLICE_MCQS,
  DRAFTING_GUIDES,
  BP_FORMS,
  POLICE_CHECKLIST,
} from '../data/police';
import MfsLogo from './MfsLogo';

const LAW_FILTERS = ['সব', 'CrPC ১৮৯৮', 'Penal Code ১৮৬০', 'PRB ১৯৪৩', 'Evidence Act ১৮৭২', 'বিশেষ আইন'];
const YEAR_FILTERS = ['সব', '২০২৫', '২০২৪', '২০২৩', '২০২২', '২০২১', '২০২০', '২০১৯'];
const RANK_FILTERS = ['সব', 'Constable → ASI', 'ASI → SI', 'SI → Inspector'];
const OPT_LABELS = ['ক', 'খ', 'গ', 'ঘ'];

const POLICE_PLANS = [
  {
    id: 'police-exam-49',
    name: 'পুলিশ পদোন্নতি ১০টি MCQ পরীক্ষা প্যাক',
    price: 49,
    badge: '৳৪৯ প্যাক',
    desc: '২০১৯–২০২৫ প্যাটার্নের বিগত সকল প্রশ্নের ওপর ১০টি ফুল টাইমড MCQ পরীক্ষা দেওয়ার সুযোগ।',
    features: ['১০টি টাইমড MCQ মডেল টেস্ট ক্রেডিট', 'তাৎক্ষণিক ফলাফল ও ৫০% পাস বেঞ্চমার্ক', 'ভুল উত্তরের রেফারেন্সসহ পূর্ণ ব্যাখ্যা'],
  },
  {
    id: 'police-pdf-99',
    name: 'পুলিশ পদোন্নতি সুপার কমন সাজেশন PDF',
    price: 99,
    badge: '৳৯৯ সাজেশন',
    desc: 'বিগত সকল পরীক্ষা ও সবচেয়ে কমন প্রশ্ন, PRB, CrPC, বিপি ফর্ম ও ড্রাফটিং নিয়ে পূর্ণাঙ্গ PDF সাজেশন।',
    features: ['সম্পূর্ণ A4 PDF ডাউনলোড ও প্রিন্ট সুবিধা', '২৬টি গুরুত্বপূর্ণ ধারা + ৮টি বিপি ফর্ম', '২০টি কমন MCQ উত্তর-ব্যাখ্যা ও ৪টি ড্রাফটিং নমুনা'],
  },
];

const MFS_PROVIDERS = [
  {
    id: 'bkash',
    name: 'বিকাশ (bKash)',
    bnName: 'বিকাশ',
    shortName: 'bKash',
    number: '01615-649989',
    rawNumber: '01615649989',
    ussd: '*247#',
    accentBg: 'bg-[#E2136E]',
    accentText: 'text-[#E2136E]',
    accentBorder: 'border-[#E2136E]',
    softBg: 'bg-pink-50/80 dark:bg-pink-950/30',
  },
  {
    id: 'nagad',
    name: 'নগদ (Nagad)',
    bnName: 'নগদ',
    shortName: 'Nagad',
    number: '01743-507177',
    rawNumber: '01743507177',
    ussd: '*167#',
    accentBg: 'bg-gradient-to-r from-[#F97316] to-[#DC2626]',
    accentText: 'text-[#EA580C]',
    accentBorder: 'border-[#F97316]',
    softBg: 'bg-orange-50/80 dark:bg-orange-950/30',
  },
  {
    id: 'rocket',
    name: 'রকেট (Rocket)',
    bnName: 'রকেট',
    shortName: 'Rocket',
    number: '01743-507177',
    rawNumber: '01743507177',
    ussd: '*322#',
    accentBg: 'bg-[#8C3494]',
    accentText: 'text-[#8C3494] dark:text-purple-300',
    accentBorder: 'border-[#8C3494]',
    softBg: 'bg-purple-50/80 dark:bg-purple-950/30',
  },
  {
    id: 'upay',
    name: 'উপায় (Upay)',
    bnName: 'উপায়',
    shortName: 'Upay',
    number: '01743-507177',
    rawNumber: '01743507177',
    ussd: '*268#',
    accentBg: 'bg-[#0066B3]',
    accentText: 'text-[#0066B3] dark:text-sky-300',
    accentBorder: 'border-[#0066B3]',
    softBg: 'bg-sky-50/80 dark:bg-sky-950/30',
  },
];

function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function isValidBdPhone(phone) {
  return /^01[3-9]\d{8,9}$/.test(phone.replace(/[^0-9]/g, ''));
}

function loadAccess() {
  try {
    const raw = localStorage.getItem('liveprep_police_access');
    return raw ? JSON.parse(raw) : { remainingExams: 1, examPackActive: false, pdfUnlocked: false };
  } catch {
    return { remainingExams: 1, examPackActive: false, pdfUnlocked: false };
  }
}

export default function PoliceView() {
  const [tab, setTab] = useState('tracks');
  const [lawFilter, setLawFilter] = useState('সব');
  const [yearFilter, setYearFilter] = useState('সব');
  const [rankFilter, setRankFilter] = useState('সব');
  const [query, setQuery] = useState('');
  const [revealed, setRevealed] = useState({});
  const [picked, setPicked] = useState({});

  // Subscription access persisted in localStorage
  const [access, setAccess] = useState(() => loadAccess());
  const [checkoutPlan, setCheckoutPlan] = useState(null);
  const [providerId, setProviderId] = useState('bkash');
  const [copied, setCopied] = useState(false);
  const [senderNumber, setSenderNumber] = useState('');
  const [trxId, setTrxId] = useState('');
  const [payError, setPayError] = useState('');
  const [paySuccess, setPaySuccess] = useState('');
  const [showSuggestionPdf, setShowSuggestionPdf] = useState(false);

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

  useEffect(() => {
    try {
      localStorage.setItem('liveprep_police_access', JSON.stringify(access));
    } catch {
      // Ignore storage errors
    }
  }, [access]);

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
      finishExam();
      return;
    }
    const timer = setInterval(() => setExamTime((t) => t - 1), 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examActive, examSubmitted, examTime]);

  const activeProvider = MFS_PROVIDERS.find((m) => m.id === providerId) || MFS_PROVIDERS[0];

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

  const openPlanCheckout = (plan) => {
    setCheckoutPlan(plan);
    setPayError('');
    setPaySuccess('');
    setSenderNumber('');
    setTrxId('');
    setCopied(false);
  };

  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText(activeProvider.rawNumber);
    } catch {
      // Fallback
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleCheckoutSubmit = (e) => {
    e.preventDefault();
    if (!checkoutPlan) return;
    if (!isValidBdPhone(senderNumber)) {
      setPayError('সঠিক বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)');
      return;
    }
    if (trxId.trim().length < 6) {
      setPayError('সঠিক Transaction ID (TrxID) লিখুন (কমপক্ষে ৬ অক্ষর)');
      return;
    }

    const order = {
      id: `pol-ord-${Date.now()}`,
      pkgName: checkoutPlan.name,
      amount: checkoutPlan.price,
      method: activeProvider.name,
      providerId: activeProvider.id,
      paidTo: activeProvider.number,
      sender: senderNumber.trim(),
      trxId: trxId.trim().toUpperCase(),
      time: new Date().toLocaleString('bn-BD'),
      status: 'Pending',
    };

    try {
      const existing = JSON.parse(localStorage.getItem('liveprep_orders') || '[]');
      localStorage.setItem('liveprep_orders', JSON.stringify([order, ...existing].slice(0, 30)));
    } catch {
      // Ignore storage errors
    }

    if (checkoutPlan.id === 'police-exam-49') {
      setAccess((prev) => ({
        ...prev,
        examPackActive: true,
        remainingExams: prev.remainingExams + 10,
      }));
      setPaySuccess('অভিনন্দন! ১০টি পরীক্ষার ক্রেডিট যুক্ত হয়েছে এবং অ্যাডমিন প্যানেলে TrxID জমা হয়েছে।');
    } else {
      setAccess((prev) => ({ ...prev, pdfUnlocked: true }));
      setPaySuccess('অভিনন্দন! সুপার কমন সাজেশন PDF আনলক হয়েছে এবং অ্যাডমিন প্যানেলে TrxID জমা হয়েছে।');
    }
    setPayError('');
  };

  const startPoliceExam = () => {
    if (access.remainingExams <= 0) {
      openPlanCheckout(POLICE_PLANS[0]);
      return;
    }
    const pool = filteredMcqs.length >= 4 ? filteredMcqs : POLICE_MCQS;
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    setExamQuestions(shuffled);
    setExamAnswers({});
    setExamTime(shuffled.length * 30);
    setExamSubmitted(false);
    setExamActive(true);
  };

  const finishExam = () => {
    if (examSubmitted) return;
    setExamSubmitted(true);
    setAccess((prev) => ({ ...prev, remainingExams: Math.max(0, prev.remainingExams - 1) }));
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

  // Printable Full Suggestion PDF View
  if (showSuggestionPdf) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <button
            onClick={() => setShowSuggestionPdf(false)}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200"
          >
            ← ফিরে যান
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
          >
            <Printer className="h-4 w-4" /> PDF ডাউনলোড / প্রিন্ট করুন
          </button>
        </div>

        <article className="suggestion-print-area space-y-6 rounded-2xl border border-slate-300 bg-white p-6 text-slate-900 shadow-sm sm:p-8">
          <header className="border-b-2 border-slate-900 pb-4 text-center">
            <h1 className="text-2xl font-bold">
              প্রস্তুতি লাইভ (LivePrep BD) — পুলিশ পদোন্নতি সুপার কমন সাজেশন
            </h1>
            <p className="mt-1 text-xs text-slate-600">
              কনস্টেবল → এএসআই · এএসআই → এসআই · এসআই → ইন্সপেক্টর | PRB, CrPC, Penal Code, Evidence Act ও বিগত ২০১৯–২০২৫ প্যাটার্ন
            </p>
          </header>

          <section>
            <h2 className="mb-2 border-b border-slate-300 pb-1 text-base font-bold">
              ১. গুরুত্বপূর্ণ বিপি (BP) ফর্ম তালিকা
            </h2>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {BP_FORMS.map((f) => (
                <div key={f.form} className="rounded border border-slate-200 p-2">
                  <strong>{f.form}</strong>: {f.title} <span className="text-slate-500">({f.prb})</span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-2 border-b border-slate-300 pb-1 text-base font-bold">
              ২. সবচেয়ে কমন ধারা ও প্রবিধানসমূহ ({POLICE_SECTIONS.length}টি)
            </h2>
            <div className="space-y-1.5 text-xs">
              {POLICE_SECTIONS.map((s, i) => (
                <div key={i} className="border-b border-slate-100 pb-1">
                  <strong>{s.law} — {s.ref} ({s.title}):</strong> {s.note}
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-2 border-b border-slate-300 pb-1 text-base font-bold">
              ৩. বিগত প্যাটার্নের ২০টি সুপার কমন MCQ (উত্তর ও ব্যাখ্যাসহ)
            </h2>
            <div className="space-y-2.5 text-xs">
              {POLICE_MCQS.map((q, i) => (
                <div key={q.id} className="rounded border border-slate-200 p-2.5">
                  <p className="font-bold">
                    {i + 1}. {q.question} <span className="text-slate-500">[{q.year} · {q.rank}]</span>
                  </p>
                  <p className="mt-1 font-semibold text-emerald-800">
                    সঠিক উত্তর: {OPT_LABELS[q.answer]}) {q.options[q.answer]}
                  </p>
                  <p className="mt-0.5 text-slate-600">{q.explanation}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-2 border-b border-slate-300 pb-1 text-base font-bold">
              ৪. ব্যবহারিক ড্রাফটিং শর্টকাট (GD, FIR, CD, সুরতহাল)
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 text-xs">
              {DRAFTING_GUIDES.map((g) => (
                <div key={g.id} className="rounded border border-slate-200 p-2.5">
                  <p className="font-bold">{g.title} ({g.form})</p>
                  <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-700">
                    {g.points.map((pt, j) => <li key={j}>{pt}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </article>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Hero Banner */}
      <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#0b1f3a] via-[#12335c] to-[#1e293b] p-6 text-white shadow-lg sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-300">
          <Shield className="h-3.5 w-3.5" /> বাংলাদেশ পুলিশ বিভাগীয় পদোন্নতি প্রস্তুতি
        </div>
        <h1 className="mt-3 text-2xl font-bold leading-snug sm:text-3xl">
          পুলিশ পদোন্নতি — বিগত প্রশ্ন, MCQ পরীক্ষা ও সাজেশন PDF
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-200">
          ২০১৯–২০২৫ সালের প্রচলিত বিভাগীয় পরীক্ষার প্যাটার্নভিত্তিক ২০+ আইন MCQ, লাইভ টাইমড পরীক্ষা, বিপি ফর্ম চিট শিট, ফ্ল্যাশকার্ড রিভিশন এবং ডাউনলোডযোগ্য সুপার কমন সাজেশন PDF।
        </p>
        <p className="mt-3 text-[11px] text-amber-200/80">
          * চূড়ান্ত নম্বর বণ্টন ও পরীক্ষার তারিখ পুলিশ সদর দপ্তর (PHQ)-এর সর্বশেষ বিজ্ঞপ্তি অনুযায়ী অনুসরণীয়।
        </p>
      </div>

      {/* Dedicated Police Subscriptions Strip (৳49 & ৳99) */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* ৳49 Exam Pack */}
        <div className="flex flex-col justify-between rounded-2xl border-2 border-blue-200 bg-gradient-to-br from-blue-50/80 to-white p-5 shadow-sm dark:border-blue-900/60 dark:from-blue-950/30 dark:to-slate-900">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-600 px-2.5 py-0.5 text-xs font-bold text-white">
                <Sparkles className="h-3 w-3" /> {POLICE_PLANS[0].badge}
              </span>
              <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">
                বাকি পরীক্ষা: {access.remainingExams}টি
              </span>
            </div>
            <h2 className="mt-2.5 text-lg font-bold text-slate-900 dark:text-white">
              {POLICE_PLANS[0].name}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {POLICE_PLANS[0].desc}
            </p>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-2xl font-bold text-blue-700 dark:text-blue-400">৳৪৯</span>
            <button
              onClick={() => openPlanCheckout(POLICE_PLANS[0])}
              className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-blue-700 sm:text-sm"
            >
              {access.examPackActive ? '+ আরও ১০টি পরীক্ষা নিন' : '৳৪৯ দিয়ে আনলক করুন'}
            </button>
          </div>
        </div>

        {/* ৳99 Suggestion PDF Pack */}
        <div className="flex flex-col justify-between rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-amber-50/90 to-white p-5 shadow-sm dark:border-amber-800/60 dark:from-amber-950/25 dark:to-slate-900">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 text-xs font-bold text-slate-950">
                <FileText className="h-3 w-3" /> {POLICE_PLANS[1].badge}
              </span>
              {access.pdfUnlocked ? (
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">✓ আনলক করা আছে</span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 dark:text-slate-400">
                  <Lock className="h-3 w-3" /> লক করা
                </span>
              )}
            </div>
            <h2 className="mt-2.5 text-lg font-bold text-slate-900 dark:text-white">
              {POLICE_PLANS[1].name}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {POLICE_PLANS[1].desc}
            </p>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-2xl font-bold text-amber-700 dark:text-amber-400">৳৯৯</span>
            {access.pdfUnlocked ? (
              <button
                onClick={() => setShowSuggestionPdf(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 sm:text-sm"
              >
                <Download className="h-4 w-4" /> সাজেশন PDF ডাউনলোড
              </button>
            ) : (
              <button
                onClick={() => openPlanCheckout(POLICE_PLANS[1])}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-sm hover:brightness-110 sm:text-sm"
              >
                <Lock className="h-3.5 w-3.5" /> ৳৯৯ দিয়ে PDF আনলক করুন
              </button>
            )}
          </div>
        </div>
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
                          সঠিক: {examScore.correct} · ভুল: {examScore.wrong} · বাকি: {examScore.skipped} · নির্ভুলতা: {examScore.pct}% · অবশিষ্ট পরীক্ষা: {access.remainingExams}টি
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={startPoliceExam}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> {access.remainingExams > 0 ? 'আবার পরীক্ষা দিন' : '৳৪৯ প্যাক নিন'}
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
                  onClick={finishExam}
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
                      বাকি পরীক্ষা ক্রেডিট: <strong>{access.remainingExams}টি</strong> (প্রথম ১টি ফ্রি · এরপর ৳৪৯-এ ১০টি পরীক্ষা)
                    </p>
                  </div>
                  <button
                    onClick={startPoliceExam}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 px-5 py-2.5 text-sm font-bold text-white shadow-md hover:brightness-110"
                  >
                    <Play className="h-4 w-4" />
                    {access.remainingExams > 0 ? 'টাইমড MCQ পরীক্ষা শুরু' : '৳৪৯-এ ১০টি পরীক্ষা আনলক'}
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

      {/* Branded Send Money Checkout Modal for ৳49 / ৳99 Police Packs */}
      {checkoutPlan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 backdrop-blur-sm sm:p-4"
          onClick={() => setCheckoutPlan(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
              <div>
                <p className="text-[11px] font-bold text-blue-600 dark:text-blue-400">
                  মোবাইল ব্যাংকিং · Send Money
                </p>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{checkoutPlan.name}</h3>
              </div>
              <button onClick={() => setCheckoutPlan(null)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5">
              {paySuccess ? (
                <div className="space-y-4 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{paySuccess}</p>
                  {checkoutPlan.id === 'police-pdf-99' ? (
                    <button
                      onClick={() => {
                        setCheckoutPlan(null);
                        setShowSuggestionPdf(true);
                      }}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700"
                    >
                      <Download className="h-4 w-4" /> এখনই সাজেশন PDF ডাউনলোড করুন
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setCheckoutPlan(null);
                        setTab('mcq');
                      }}
                      className="w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-700"
                    >
                      MCQ পরীক্ষা শুরু করুন
                    </button>
                  )}
                </div>
              ) : (
                <form onSubmit={handleCheckoutSubmit} className="space-y-4">
                  <div className="flex items-center justify-between rounded-xl bg-slate-100 px-4 py-3 dark:bg-slate-800">
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">মোট প্রদেয়</span>
                    <span className="font-mono text-2xl font-bold text-blue-600 dark:text-blue-400">৳{checkoutPlan.price}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {MFS_PROVIDERS.map((m) => {
                      const active = m.id === providerId;
                      return (
                        <button
                          type="button"
                          key={m.id}
                          onClick={() => {
                            setProviderId(m.id);
                            setCopied(false);
                          }}
                          className={`relative flex flex-col items-center rounded-xl border-2 p-2 transition ${
                            active ? `${m.accentBorder} ${m.softBg}` : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800'
                          }`}
                        >
                          {active && (
                            <span className={`absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full ${m.accentBg} text-white`}>
                              <Check className="h-2.5 w-2.5 stroke-[3]" />
                            </span>
                          )}
                          <div className="flex h-8 w-full items-center justify-center rounded bg-white px-1 py-0.5">
                            <MfsLogo id={m.id} className="max-h-6 w-full" />
                          </div>
                          <span className="mt-1 text-[10px] font-bold text-slate-800 dark:text-slate-200">{m.bnName}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 p-3.5 ${activeProvider.softBg} ${activeProvider.accentBorder}/40`}>
                    <div>
                      <p className={`text-xs font-bold ${activeProvider.accentText}`}>
                        {activeProvider.name} · Personal Send Money ({activeProvider.ussd})
                      </p>
                      <p className="font-mono text-lg font-bold text-slate-900 dark:text-white">{activeProvider.number}</p>
                    </div>
                    <button
                      type="button"
                      onClick={copyNumber}
                      className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold text-white ${activeProvider.accentBg}`}
                    >
                      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copied ? 'কপি হয়েছে' : 'কপি'}
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      type="tel"
                      value={senderNumber}
                      onChange={(e) => setSenderNumber(e.target.value)}
                      placeholder="আপনার নম্বর (01XXXXXXXXX)"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                    <input
                      type="text"
                      value={trxId}
                      onChange={(e) => setTrxId(e.target.value)}
                      placeholder="TrxID (যেমন: 9X7A2B)"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm font-bold uppercase text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>

                  {payError && (
                    <p className="flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                      <AlertCircle className="h-4 w-4 shrink-0" /> {payError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className={`w-full rounded-xl py-3 text-sm font-bold text-white shadow-md hover:brightness-110 ${activeProvider.accentBg}`}
                  >
                    ৳{checkoutPlan.price} {activeProvider.bnName} Send Money নিশ্চিত করুন
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
