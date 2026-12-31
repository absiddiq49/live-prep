import { useState } from 'react';
import { Check, Video, VideoOff, PenTool, X, ShieldCheck } from 'lucide-react';
import { PACKAGES } from '../data/content';

const CATEGORIES = [
  { id: 'ALL', label: 'সকল প্যাকেজ' },
  { id: 'General', label: 'কম্বাইন্ড' },
  { id: 'Written', label: 'লিখিত (Written)' },
  { id: 'Bank', label: 'ব্যাংক' },
  { id: 'Primary', label: 'প্রাইমারি' },
];

export default function PackagesView() {
  const [cat, setCat] = useState('ALL');
  const [selectedPkg, setSelectedPkg] = useState(null);

  const visible = PACKAGES.filter((p) => (cat === 'ALL' ? true : p.category === cat));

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
          ভিডিও ক্লাস ও লিখিত মূল্যায়ন স্পষ্টভাবে চিহ্নিত · bKash, Nagad, Rocket ও ব্যাংক কার্ড সমর্থিত
        </p>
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
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((pkg) => (
          <div
            key={pkg.id}
            className={`relative flex flex-col justify-between rounded-2xl border p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
              pkg.popular
                ? 'border-blue-500 bg-gradient-to-b from-blue-50/70 to-white dark:border-blue-500 dark:from-blue-950/30 dark:to-slate-900'
                : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {pkg.duration}
                </span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${pkg.popular ? 'bg-orange-500 text-white' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'}`}>
                  {pkg.discount}
                </span>
              </div>

              <h3 className="mt-3 text-xl font-bold text-slate-900 dark:text-white">{pkg.name}</h3>

              <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-semibold">
                <span className={`inline-flex items-center gap-1 rounded px-2 py-0.5 ${pkg.hasVideo ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'}`}>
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

            <button
              onClick={() => setSelectedPkg(pkg)}
              className={`mt-6 w-full rounded-xl py-2.5 text-sm font-bold transition ${
                pkg.popular
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md hover:brightness-110'
                  : 'bg-slate-900 text-white hover:bg-blue-600 dark:bg-slate-800 dark:hover:bg-blue-600'
              }`}
            >
              {pkg.price === 0 ? 'ফ্রি শুরু করুন' : 'এনরোল করুন'}
            </button>
          </div>
        ))}
      </div>

      {/* Checkout Preview Modal */}
      {selectedPkg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm" onClick={() => setSelectedPkg(null)}>
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{selectedPkg.name}</h3>
              <button onClick={() => setSelectedPkg(null)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-2xl font-extrabold text-blue-600 dark:text-blue-400">
              {selectedPkg.price === 0 ? 'ফ্রি (৭ দিন)' : `৳${selectedPkg.price} / ${selectedPkg.duration}`}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs font-bold">
              {['bKash', 'Nagad', 'Rocket', 'ব্যাংক কার্ড'].map((pm) => (
                <div key={pm} className="rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-center text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {pm}
                </div>
              ))}
            </div>
            <p className="mt-4 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              এটি একটি ডেমো প্রিভিউ অ্যাপ — কোনো বাস্তব পেমেন্ট কাটা হবে না।
            </p>
            <button
              onClick={() => setSelectedPkg(null)}
              className="mt-5 w-full rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white"
            >
              বুঝেছি, বন্ধ করুন
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
