import { useMemo, useState } from 'react';
import { Compass, Calculator, CalendarCheck, Bookmark, AlertTriangle, RotateCcw } from 'lucide-react';
import { QUESTION_BANK } from '../data/questions';

const CUTOFF_PRESETS = {
  BCS: { label: 'বিসিএস প্রিলি (২০০)', total: 200, neg: 0.5, safe: 118, borderline: 105 },
  Bank: { label: 'ব্যাংক প্রিলি (১০০)', total: 100, neg: 0.25, safe: 68, borderline: 58 },
  Primary: { label: 'প্রাইমারি শিক্ষক (৮০)', total: 80, neg: 0.25, safe: 58, borderline: 48 },
  NTRCA: { label: 'NTRCA প্রিলি (১০০)', total: 100, neg: 0.25, safe: 40, borderline: 40 },
};

function calcExactAge(dobStr, refStr) {
  if (!dobStr || !refStr) return null;
  const dob = new Date(dobStr);
  const ref = new Date(refStr);
  if (ref < dob) return null;
  let years = ref.getFullYear() - dob.getFullYear();
  let months = ref.getMonth() - dob.getMonth();
  let days = ref.getDate() - dob.getDate();
  if (days < 0) {
    months -= 1;
    const prevMonth = new Date(ref.getFullYear(), ref.getMonth(), 0);
    days += prevMonth.getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  return { years, months, days };
}

export default function ToolsView({ history, bookmarks, onToggleBookmark, onClearHistory }) {
  const [tab, setTab] = useState('compass');

  // Age Calculator State
  const [dob, setDob] = useState('1998-06-15');
  const [refDate, setRefDate] = useState('2027-01-31');
  const [quota, setQuota] = useState('general');

  // Negative Marking Calculator State
  const [presetKey, setPresetKey] = useState('BCS');
  const [attempted, setAttempted] = useState(145);
  const [wrong, setWrong] = useState(28);

  const age = useMemo(() => calcExactAge(dob, refDate), [dob, refDate]);
  const maxLimit = quota === 'general' ? 32 : 32; // BD updated uniform 32-year policy note
  const isEligible = age ? age.years < maxLimit || (age.years === maxLimit && age.months === 0 && age.days === 0) : false;

  const preset = CUTOFF_PRESETS[presetKey];
  const safeAttempted = Math.min(preset.total, Math.max(0, Number(attempted) || 0));
  const safeWrong = Math.min(safeAttempted, Math.max(0, Number(wrong) || 0));
  const correctCount = safeAttempted - safeWrong;
  const penalty = Number((safeWrong * preset.neg).toFixed(2));
  const netScore = Number((correctCount - penalty).toFixed(2));
  const accuracy = safeAttempted > 0 ? Math.round((correctCount / safeAttempted) * 100) : 0;

  // Compass Analytics from real localStorage history
  const analytics = useMemo(() => {
    const subjMap = {};
    const mistakeSet = new Set();
    let totalCorrect = 0;
    let totalQuestions = 0;

    history.forEach((h) => {
      totalCorrect += h.correct;
      totalQuestions += h.correct + h.wrong + h.skipped;
      (h.mistakeIds || []).forEach((id) => mistakeSet.add(id));
      Object.entries(h.subjectStats || {}).forEach(([subj, st]) => {
        if (!subjMap[subj]) subjMap[subj] = { correct: 0, total: 0 };
        subjMap[subj].correct += st.correct;
        subjMap[subj].total += st.total;
      });
    });

    const readiness = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
    return { subjMap, mistakeIds: Array.from(mistakeSet), readiness, totalQuestions };
  }, [history]);

  const bookmarkedQuestions = useMemo(
    () => QUESTION_BANK.filter((q) => bookmarks.includes(q.id)),
    [bookmarks]
  );

  const mistakeQuestions = useMemo(
    () => QUESTION_BANK.filter((q) => analytics.mistakeIds.includes(q.id)),
    [analytics.mistakeIds]
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-700 dark:bg-violet-900/40 dark:text-violet-300">
          স্মার্ট অ্যানালিটিক্স ও BD ইউটিলিটি
        </span>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
          কম্পাস™ এবং চাকরির প্রস্তুতি টুলস
        </h1>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'compass', label: 'স্মার্ট কম্পাস™', icon: Compass },
          { id: 'age', label: 'বয়স যোগ্যতা ক্যালকুলেটর', icon: CalendarCheck },
          { id: 'negative', label: 'নেগেটিভ মার্কিং ও কাট-অফ', icon: Calculator },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition ${
                tab === t.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-blue-400 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-700'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Compass Tab */}
      {tab === 'compass' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">প্রস্তুতি স্কোর (Readiness)</p>
              <p className="mt-1 text-4xl font-extrabold text-blue-600 dark:text-blue-400">
                {analytics.readiness}%
              </p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div className="h-full rounded-full bg-blue-600" style={{ width: `${analytics.readiness}%` }} />
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">সম্পন্ন পরীক্ষা</p>
              <p className="mt-1 text-4xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {history.length}টি
              </p>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                মোট অনুশীলিত প্রশ্ন: {analytics.totalQuestions}টি
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">বুকমার্ক ও ভুল প্রশ্ন</p>
              <p className="mt-1 text-4xl font-extrabold text-amber-500">
                {bookmarkedQuestions.length} / {mistakeQuestions.length}
              </p>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                লোকাল ব্রাউজারে সংরক্ষিত
              </p>
            </div>
          </div>

          {/* Heatmap */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">টপিক হিটম্যাপ (Topic Heatmap)</h2>
              {history.length > 0 && (
                <button
                  onClick={onClearHistory}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> রিসেট
                </button>
              )}
            </div>
            {Object.keys(analytics.subjMap).length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                এখনো কোনো পরীক্ষা দেননি। একটি ফ্রি ডেমো পরীক্ষা দিলেই আপনার বিষয়ভিত্তিক শক্তি ও দুর্বলতার হিটম্যাপ এখানে দেখা যাবে।
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {Object.entries(analytics.subjMap).map(([subj, st]) => {
                  const pct = Math.round((st.correct / st.total) * 100);
                  const cls =
                    pct >= 75
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                      : pct >= 45
                      ? 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200'
                      : 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200';
                  return (
                    <div key={subj} className={`rounded-xl border p-4 ${cls}`}>
                      <p className="text-sm font-bold">{subj}</p>
                      <p className="mt-1 text-2xl font-extrabold">{pct}%</p>
                      <p className="text-xs opacity-80">{st.correct}/{st.total} সঠিক</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Bookmarks & Mistakes */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <Bookmark className="h-4 w-4 text-amber-500" /> বুকমার্ককৃত প্রশ্ন ({bookmarkedQuestions.length})
              </h3>
              {bookmarkedQuestions.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  প্রশ্নব্যাংক বা পরীক্ষা থেকে গুরুত্বপূর্ণ প্রশ্ন বুকমার্ক করুন।
                </p>
              ) : (
                <div className="space-y-2.5">
                  {bookmarkedQuestions.map((q) => (
                    <div key={q.id} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                      <div className="flex justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">{q.question}</p>
                        <button onClick={() => onToggleBookmark(q.id)} className="text-amber-500">
                          <Bookmark className="h-4 w-4 fill-current" />
                        </button>
                      </div>
                      <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400">
                        উত্তর: {q.options[q.answer]}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <AlertTriangle className="h-4 w-4 text-rose-500" /> ভুল হওয়া প্রশ্ন রিভিশন ({mistakeQuestions.length})
              </h3>
              {mistakeQuestions.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  কোনো ভুল প্রশ্ন জমা হয়নি। পরীক্ষা দিলে দুর্বল প্রশ্নগুলো এখানে স্বয়ংক্রিয়ভাবে চলে আসবে।
                </p>
              ) : (
                <div className="space-y-2.5">
                  {mistakeQuestions.map((q) => (
                    <div key={q.id} className="rounded-xl bg-rose-50/60 p-3 dark:bg-rose-950/25">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{q.question}</p>
                      <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400">
                        সঠিক উত্তর: {q.options[q.answer]}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Age Calculator */}
      {tab === 'age' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              সরকারি চাকরি বয়স যোগ্যতা যাচাই (বাংলাদেশ)
            </h2>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                আপনার জন্মতারিখ
              </label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                সার্কুলারে উল্লেখিত বয়সের শেষ তারিখ
              </label>
              <input
                type="date"
                value={refDate}
                onChange={(e) => setRefDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                আবেদনকারীর ধরন
              </label>
              <select
                value={quota}
                onChange={(e) => setQuota(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="general">সাধারণ প্রার্থী (সর্বোচ্চ ৩২ বছর)</option>
                <option value="quota">বিশেষ / বিভাগীয় প্রার্থী (সার্কুলার অনুযায়ী)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col justify-center rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
            {age ? (
              <>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-400">সঠিক বয়স</p>
                <div className="mt-3 grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-xl bg-blue-50 p-4 dark:bg-blue-950/40">
                    <p className="text-3xl font-extrabold text-blue-700 dark:text-blue-300">{age.years}</p>
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">বছর</p>
                  </div>
                  <div className="rounded-xl bg-blue-50 p-4 dark:bg-blue-950/40">
                    <p className="text-3xl font-extrabold text-blue-700 dark:text-blue-300">{age.months}</p>
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">মাস</p>
                  </div>
                  <div className="rounded-xl bg-blue-50 p-4 dark:bg-blue-950/40">
                    <p className="text-3xl font-extrabold text-blue-700 dark:text-blue-300">{age.days}</p>
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">দিন</p>
                  </div>
                </div>
                <div
                  className={`mt-5 rounded-xl p-4 text-sm font-bold ${
                    isEligible
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                      : 'bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300'
                  }`}
                >
                  {isEligible
                    ? `✓ আপনি ৩২ বছর বয়সসীমার মধ্যে আবেদনের যোগ্য।`
                    : `✕ সাধারণ ৩২ বছর বয়সসীমা অতিক্রম করেছে। (NTRCA/বিভাগীয় সার্কুলার ভিন্ন হতে পারে)`}
                </div>
              </>
            ) : (
              <p className="text-center text-sm text-slate-500">সঠিক জন্মতারিখ ও রেফারেন্স তারিখ নির্বাচন করুন।</p>
            )}
          </div>
        </div>
      )}

      {/* Negative Marking Calculator */}
      {tab === 'negative' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              নেগেটিভ মার্কিং ও কাট-অফ ক্যালকুলেটর
            </h2>
            <div className="flex flex-wrap gap-2">
              {Object.entries(CUTOFF_PRESETS).map(([k, v]) => (
                <button
                  key={k}
                  onClick={() => {
                    setPresetKey(k);
                    setAttempted(Math.round(v.total * 0.72));
                    setWrong(Math.round(v.total * 0.14));
                  }}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                    presetKey === k
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                মোট দাগানো প্রশ্ন (সর্বোচ্চ {preset.total})
              </label>
              <input
                type="number"
                min={0}
                max={preset.total}
                value={attempted}
                onChange={(e) => setAttempted(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                ভুল উত্তর সংখ্যা (কর্তন: -{preset.neg} / প্রশ্ন)
              </label>
              <input
                type="number"
                min={0}
                max={safeAttempted}
                value={wrong}
                onChange={(e) => setWrong(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">নিট স্কোর বিশ্লেষণ</p>
            <p className="mt-2 text-5xl font-extrabold text-blue-600 dark:text-blue-400">
              {netScore} <span className="text-lg font-semibold text-slate-400">/ {preset.total}</span>
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-xl bg-emerald-50 p-3 dark:bg-emerald-950/40">
                <p className="text-xl font-bold text-emerald-700 dark:text-emerald-300">{correctCount}</p>
                <p className="text-slate-500 dark:text-slate-400">সঠিক</p>
              </div>
              <div className="rounded-xl bg-rose-50 p-3 dark:bg-rose-950/40">
                <p className="text-xl font-bold text-rose-700 dark:text-rose-300">-{penalty}</p>
                <p className="text-slate-500 dark:text-slate-400">কর্তন</p>
              </div>
              <div className="rounded-xl bg-amber-50 p-3 dark:bg-amber-950/40">
                <p className="text-xl font-bold text-amber-700 dark:text-amber-300">{accuracy}%</p>
                <p className="text-slate-500 dark:text-slate-400">নির্ভুলতা</p>
              </div>
            </div>
            <div
              className={`mt-5 rounded-xl p-4 text-sm font-bold ${
                netScore >= preset.safe
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                  : netScore >= preset.borderline
                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                  : 'bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300'
              }`}
            >
              {netScore >= preset.safe
                ? `✓ নিরাপদ জোন (Safe Zone)! আনুমানিক কাট-অফ ${preset.safe}+`
                : netScore >= preset.borderline
                ? `⚠ বর্ডারলাইন জোন! আরও ${preset.safe - netScore} নম্বর বাড়ালে নিরাপদ থাকবেন।`
                : `✕ ঝুঁকিপূর্ণ জোন। নেগেটিভ মার্ক কমাতে অনুমানভিত্তিক দাগানো কমান।`}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
