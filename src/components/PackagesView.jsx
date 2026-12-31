import { useState } from 'react';
import {
  Check,
  Video,
  VideoOff,
  PenTool,
  X,
  ShieldCheck,
  Copy,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { PACKAGES } from '../data/content';
import MfsLogo from './MfsLogo';

const CATEGORIES = [
  { id: 'ALL', label: 'সকল প্যাকেজ' },
  { id: 'General', label: 'কম্বাইন্ড' },
  { id: 'Written', label: 'লিখিত (Written)' },
  { id: 'Bank', label: 'ব্যাংক' },
  { id: 'Primary', label: 'প্রাইমারি' },
];

const MFS_PROVIDERS = [
  {
    id: 'bkash',
    name: 'বিকাশ (bKash)',
    shortName: 'bKash',
    bnName: 'বিকাশ',
    number: '01615-649989',
    rawNumber: '01615649989',
    type: 'Personal (Send Money)',
    ussd: '*247#',
    accentBg: 'bg-[#E2136E]',
    accentText: 'text-[#E2136E]',
    accentBorder: 'border-[#E2136E]',
    ringClass: 'ring-[#E2136E]/25',
    softBg: 'bg-pink-50/80 dark:bg-pink-950/30',
    steps: [
      'bKash অ্যাপ খুলুন অথবা ডায়াল করুন *247#',
      '“Send Money” অপশন সিলেক্ট করুন',
      '01615-649989 নম্বরে নির্ধারিত টাকা পাঠান',
      'প্রাপ্ত Transaction ID (TrxID) নিচে লিখে সাবমিট করুন',
    ],
  },
  {
    id: 'nagad',
    name: 'নগদ (Nagad)',
    shortName: 'Nagad',
    bnName: 'নগদ',
    number: '01743-507177',
    rawNumber: '01743507177',
    type: 'Personal (Send Money)',
    ussd: '*167#',
    accentBg: 'bg-gradient-to-r from-[#F97316] to-[#DC2626]',
    accentText: 'text-[#EA580C]',
    accentBorder: 'border-[#F97316]',
    ringClass: 'ring-[#F97316]/25',
    softBg: 'bg-orange-50/80 dark:bg-orange-950/30',
    steps: [
      'Nagad অ্যাপ খুলুন অথবা ডায়াল করুন *167#',
      '“Send Money” অপশন সিলেক্ট করুন',
      '01743-507177 নম্বরে নির্ধারিত টাকা পাঠান',
      'প্রাপ্ত TxnID নিচে লিখে সাবমিট করুন',
    ],
  },
  {
    id: 'rocket',
    name: 'রকেট (Rocket)',
    shortName: 'Rocket',
    bnName: 'রকেট',
    number: '01743-507177',
    rawNumber: '01743507177',
    type: 'Personal (Send Money)',
    ussd: '*322#',
    accentBg: 'bg-[#8C3494]',
    accentText: 'text-[#8C3494] dark:text-purple-300',
    accentBorder: 'border-[#8C3494]',
    ringClass: 'ring-[#8C3494]/25',
    softBg: 'bg-purple-50/80 dark:bg-purple-950/30',
    steps: [
      'Rocket অ্যাপ খুলুন অথবা ডায়াল করুন *322#',
      '“Send Money” অপশন সিলেক্ট করুন',
      '01743-507177 নম্বরে নির্ধারিত টাকা পাঠান',
      'প্রাপ্ত Transaction ID নিচে লিখে সাবমিট করুন',
    ],
  },
  {
    id: 'upay',
    name: 'উপায় (Upay)',
    shortName: 'Upay',
    bnName: 'উপায়',
    number: '01743-507177',
    rawNumber: '01743507177',
    type: 'Personal (Send Money)',
    ussd: '*268#',
    accentBg: 'bg-[#0066B3]',
    accentText: 'text-[#0066B3] dark:text-sky-300',
    accentBorder: 'border-[#0066B3]',
    ringClass: 'ring-[#0066B3]/25',
    softBg: 'bg-sky-50/80 dark:bg-sky-950/30',
    steps: [
      'Upay অ্যাপ খুলুন অথবা ডায়াল করুন *268#',
      '“Send Money” অপশন সিলেক্ট করুন',
      '01743-507177 নম্বরে নির্ধারিত টাকা পাঠান',
      'প্রাপ্ত Transaction ID নিচে লিখে সাবমিট করুন',
    ],
  },
];

function isValidBdPhone(phone) {
  const cleaned = phone.replace(/[^0-9]/g, '');
  return /^01[3-9]\d{8,9}$/.test(cleaned);
}

export default function PackagesView() {
  const [cat, setCat] = useState('ALL');
  const [selectedPkg, setSelectedPkg] = useState(null);
  const [providerId, setProviderId] = useState('bkash');
  const [copied, setCopied] = useState(false);
  const [senderNumber, setSenderNumber] = useState('');
  const [trxId, setTrxId] = useState('');
  const [error, setError] = useState('');
  const [submittedOrder, setSubmittedOrder] = useState(null);

  const visible = PACKAGES.filter((p) => (cat === 'ALL' ? true : p.category === cat));
  const activeProvider = MFS_PROVIDERS.find((m) => m.id === providerId) || MFS_PROVIDERS[0];

  const openCheckout = (pkg, initialProvider) => {
    setSelectedPkg(pkg);
    if (initialProvider) setProviderId(initialProvider);
    setError('');
    setSubmittedOrder(null);
    setSenderNumber('');
    setTrxId('');
    setCopied(false);
  };

  const closeCheckout = () => {
    setSelectedPkg(null);
    setError('');
    setSubmittedOrder(null);
  };

  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText(activeProvider.rawNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleSubmitOrder = (e) => {
    e.preventDefault();
    if (!selectedPkg) return;
    if (selectedPkg.price === 0) {
      setSubmittedOrder({
        pkgName: selectedPkg.name,
        amount: 0,
        method: 'ফ্রি ট্রায়াল',
        sender: 'N/A',
        trxId: 'FREE-TRIAL',
        time: new Date().toLocaleString('bn-BD'),
      });
      return;
    }

    if (!isValidBdPhone(senderNumber)) {
      setError('সঠিক ১১ বা ১২ ডিজিটের বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)');
      return;
    }
    if (trxId.trim().length < 6) {
      setError('সঠিক Transaction ID (TrxID) লিখুন (কমপক্ষে ৬ অক্ষর)');
      return;
    }

    setError('');
    const order = {
      id: `ord-${Date.now()}`,
      pkgName: selectedPkg.name,
      amount: selectedPkg.price,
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
      localStorage.setItem('liveprep_orders', JSON.stringify([order, ...existing].slice(0, 20)));
    } catch {
      // Ignore storage errors
    }
    setSubmittedOrder(order);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700 dark:bg-orange-900/40 dark:text-orange-300">
          স্বচ্ছ ও নির্ভুল প্রাইসিং
        </span>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
          আপনার প্রস্তুতির জন্য সেরা প্যাকেজ
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          সহজ ও দ্রুত পেমেন্ট — bKash, Nagad, Rocket এবং Upay (Send Money)
        </p>

        {/* Official MFS Brand Strip */}
        <div className="mx-auto mt-5 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
          {MFS_PROVIDERS.map((m) => (
            <div
              key={m.id}
              className="group flex flex-col items-center justify-center rounded-2xl border border-slate-200/90 bg-white px-3 py-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700/80 dark:bg-slate-900"
            >
              <div className="flex h-11 w-full items-center justify-center rounded-xl bg-white px-2.5 py-1.5 ring-1 ring-slate-100">
                <MfsLogo id={m.id} className="max-h-8 w-full max-w-[100px]" />
              </div>
              <p className="mt-2 font-mono text-[11px] font-bold tracking-tight text-slate-700 dark:text-slate-200">
                {m.number}
              </p>
              <span className={`mt-0.5 text-[10px] font-bold ${m.accentText}`}>Send Money</span>
            </div>
          ))}
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap justify-center gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setCat(c.id)}
            className={`rounded-full px-4 py-2 text-sm font-bold transition ${
              cat === c.id
                ? 'bg-blue-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Package Cards */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((pkg) => (
          <div
            key={pkg.id}
            className={`relative flex flex-col justify-between rounded-2xl border p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-6 ${
              pkg.popular
                ? 'border-blue-500 bg-gradient-to-b from-blue-50/70 to-white dark:border-blue-500 dark:from-blue-950/30 dark:to-slate-900'
                : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {pkg.duration}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    pkg.popular
                      ? 'bg-orange-500 text-white'
                      : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                  }`}
                >
                  {pkg.discount}
                </span>
              </div>

              <h3 className="mt-3 text-lg font-bold text-slate-900 sm:text-xl dark:text-white">{pkg.name}</h3>

              <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-semibold">
                <span
                  className={`inline-flex items-center gap-1 rounded px-2 py-0.5 ${
                    pkg.hasVideo
                      ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
                      : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {pkg.hasVideo ? <Video className="h-3 w-3" /> : <VideoOff className="h-3 w-3" />}
                  {pkg.hasVideo ? 'ভিডিও ক্লাসসহ' : 'ভিডিও ক্লাস ছাড়া'}
                </span>
                {pkg.hasWritten && (
                  <span className="inline-flex items-center gap-1 rounded bg-violet-100 px-2 py-0.5 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300">
                    <PenTool className="h-3 w-3" /> লিখিত মূল্যায়ন
                  </span>
                )}
              </div>

              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                  {pkg.price === 0 ? '৳০' : `৳${pkg.price}`}
                </span>
                {pkg.originalPrice > 0 && (
                  <span className="text-sm text-slate-400 line-through">৳{pkg.originalPrice}</span>
                )}
              </div>

              <ul className="mt-4 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                {pkg.features.map((feat, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 space-y-2.5">
              <button
                onClick={() => openCheckout(pkg)}
                className={`w-full rounded-xl py-2.5 text-sm font-bold transition ${
                  pkg.popular
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md hover:brightness-110'
                    : 'bg-slate-900 text-white hover:bg-blue-600 dark:bg-slate-800 dark:hover:bg-blue-600'
                }`}
              >
                {pkg.price === 0 ? 'ফ্রি শুরু করুন' : 'এনরোল করুন'}
              </button>
              {pkg.price > 0 && (
                <div className="grid grid-cols-4 gap-1.5 pt-1">
                  {MFS_PROVIDERS.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => openCheckout(pkg, m.id)}
                      title={`${m.name} দিয়ে Send Money করুন`}
                      className="flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-1.5 py-1 shadow-xs transition hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-sm focus:outline-none"
                    >
                      <MfsLogo id={m.id} className="max-h-6 w-full" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Send Money Payment Gateway Modal */}
      {selectedPkg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 backdrop-blur-sm sm:p-4"
          onClick={closeCheckout}
        >
          <div
            className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="sticky top-0 z-10 flex items-start justify-between gap-2 border-b border-slate-100 bg-white/95 px-5 py-4 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide text-blue-600 dark:text-blue-400">
                  মোবাইল ব্যাংকিং · Send Money
                </p>
                <h3 className="text-base font-extrabold text-slate-900 sm:text-lg dark:text-white">
                  {selectedPkg.name}
                </h3>
              </div>
              <button
                onClick={closeCheckout}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
                aria-label="বন্ধ করুন"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5">
              {submittedOrder ? (
                <div className="space-y-4 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <div>
                    <h4 className="text-xl font-extrabold text-slate-900 dark:text-white">
                      {submittedOrder.amount === 0 ? 'ফ্রি ট্রায়াল অ্যাক্টিভ!' : 'পেমেন্ট রিকোয়েস্ট গৃহীত হয়েছে!'}
                    </h4>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      {submittedOrder.amount === 0
                        ? 'আপনি এখনই সকল ফ্রি মডেল টেস্ট ও রিসোর্স ব্যবহার করতে পারবেন।'
                        : 'আপনার TrxID যাচাইয়ের পর সর্বোচ্চ ১৫–৩০ মিনিটের মধ্যে প্যাকেজটি চালু হবে।'}
                    </p>
                  </div>
                  <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-left text-xs sm:text-sm dark:border-slate-700 dark:bg-slate-800/70">
                    <p><strong>প্যাকেজ:</strong> {submittedOrder.pkgName}</p>
                    <p><strong>মাধ্যম:</strong> {submittedOrder.method}</p>
                    <p><strong>পরিমাণ:</strong> ৳{submittedOrder.amount}</p>
                    {submittedOrder.amount > 0 && (
                      <>
                        <p><strong>প্রাপক নম্বর:</strong> <span className="font-mono">{submittedOrder.paidTo}</span></p>
                        <p><strong>প্রেরক নম্বর:</strong> <span className="font-mono">{submittedOrder.sender}</span></p>
                        <p><strong>TrxID:</strong> <span className="font-mono font-bold text-blue-600 dark:text-blue-400">{submittedOrder.trxId}</span></p>
                      </>
                    )}
                    <p className="text-slate-500 dark:text-slate-400"><strong>সময়:</strong> {submittedOrder.time}</p>
                  </div>
                  <button
                    onClick={closeCheckout}
                    className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
                  >
                    সম্পন্ন
                  </button>
                </div>
              ) : selectedPkg.price === 0 ? (
                <form onSubmit={handleSubmitOrder} className="space-y-4">
                  <div className="rounded-xl bg-emerald-50 p-4 text-center dark:bg-emerald-950/30">
                    <p className="text-3xl font-extrabold text-emerald-700 dark:text-emerald-300">৳০</p>
                    <p className="mt-1 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                      ৭ দিনের ফ্রি ট্রায়াল — কোনো পেমেন্ট বা কার্ড লাগবে না
                    </p>
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700"
                  >
                    ফ্রি ট্রায়াল চালু করুন
                  </button>
                </form>
              ) : (
                <form onSubmit={handleSubmitOrder} className="space-y-4">
                  {/* Total Payable */}
                  <div className="flex items-center justify-between rounded-xl bg-gradient-to-r from-slate-100 to-blue-50 px-4 py-3 dark:from-slate-800 dark:to-blue-950/40">
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      মোট প্রদেয় ({selectedPkg.duration})
                    </span>
                    <span className="text-2xl font-extrabold text-blue-600 dark:text-blue-400">
                      ৳{selectedPkg.price}
                    </span>
                  </div>

                  {/* 4 Official Branded Provider Selector Buttons */}
                  <div>
                    <p className="mb-2.5 text-xs font-bold text-slate-600 dark:text-slate-400">
                      পেমেন্ট মাধ্যম সিলেক্ট করুন:
                    </p>
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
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
                            className={`relative flex flex-col items-center justify-center rounded-xl border-2 px-2 py-2.5 transition-all ${
                              active
                                ? `${m.accentBorder} ${m.softBg} ring-4 ${m.ringClass} shadow-sm`
                                : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800/80 dark:hover:border-slate-600'
                            }`}
                          >
                            {active && (
                              <span className={`absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full ${m.accentBg} text-white shadow-sm ring-2 ring-white dark:ring-slate-900`}>
                                <Check className="h-3 w-3 stroke-[3]" />
                              </span>
                            )}
                            <div className="flex h-10 w-full items-center justify-center rounded-lg bg-white px-2 py-1 ring-1 ring-slate-100">
                              <MfsLogo id={m.id} className="max-h-7 w-full" />
                            </div>
                            <span className="mt-1.5 text-[11px] font-bold text-slate-800 dark:text-slate-200">
                              {m.bnName} ({m.shortName})
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Send Money Number Card */}
                  <div className={`rounded-xl border-2 p-4 ${activeProvider.softBg} ${activeProvider.accentBorder}/40`}>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-20 shrink-0 items-center justify-center rounded-xl bg-white px-2 py-1.5 shadow-sm ring-1 ring-slate-200/80">
                          <MfsLogo id={activeProvider.id} className="max-h-8 w-full" />
                        </div>
                        <div>
                          <p className={`text-xs font-bold ${activeProvider.accentText}`}>
                            {activeProvider.name} · {activeProvider.type}
                          </p>
                          <p className="mt-0.5 font-mono text-xl font-extrabold tracking-wide text-slate-900 dark:text-white">
                            {activeProvider.number}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={copyNumber}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white shadow-sm transition ${activeProvider.accentBg} hover:brightness-110`}
                      >
                        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        {copied ? 'কপি হয়েছে!' : 'নম্বর কপি'}
                      </button>
                    </div>

                    <ol className="mt-3 list-decimal space-y-1 border-t border-slate-200/70 pt-3 pl-4 text-xs leading-relaxed text-slate-700 dark:border-slate-700/70 dark:text-slate-300">
                      {activeProvider.steps.map((st, idx) => (
                        <li key={idx}>{st}</li>
                      ))}
                    </ol>
                  </div>

                  {/* Input Fields */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                        আপনার {activeProvider.shortName} নম্বর
                      </label>
                      <input
                        type="tel"
                        value={senderNumber}
                        onChange={(e) => setSenderNumber(e.target.value)}
                        placeholder="01XXXXXXXXX"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                        Transaction ID (TrxID)
                      </label>
                      <input
                        type="text"
                        value={trxId}
                        onChange={(e) => setTrxId(e.target.value)}
                        placeholder="যেমন: 9X7A2B4C"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm font-semibold uppercase text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="flex items-start gap-2 rounded-xl bg-rose-50 px-3 py-2.5 text-xs font-semibold text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    <span>
                      টাকা পাঠানোর পর সঠিক TrxID দিন। যাচাইয়ের জন্য আপনার তথ্য নিরাপদে সংরক্ষিত থাকে।
                    </span>
                  </p>

                  <button
                    type="submit"
                    className={`flex w-full items-center justify-center gap-2.5 rounded-xl py-3 text-sm font-bold text-white shadow-md transition hover:brightness-110 ${activeProvider.accentBg}`}
                  >
                    <span className="inline-flex h-6 w-12 items-center justify-center rounded-md bg-white px-1 py-0.5 shadow-xs">
                      <MfsLogo id={activeProvider.id} className="max-h-4 w-full" />
                    </span>
                    <span>৳{selectedPkg.price} {activeProvider.bnName} Send Money নিশ্চিত করুন</span>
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
