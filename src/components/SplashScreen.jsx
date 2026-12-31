import { useEffect, useState } from 'react';

export default function SplashScreen({ onFinish }) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const exitTimer = setTimeout(() => setExiting(true), 1650);
    const doneTimer = setTimeout(() => onFinish?.(), 2100);
    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, [onFinish]);

  const skip = () => {
    setExiting(true);
    setTimeout(() => onFinish?.(), 260);
  };

  return (
    <div
      onClick={skip}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-br from-[#070d1f] via-[#10214f] to-[#2b1422] px-6 text-white transition-all duration-500 ${
        exiting ? 'pointer-events-none scale-105 opacity-0' : 'opacity-100'
      }`}
      role="status"
      aria-label="প্রস্তুতি লাইভ লোড হচ্ছে"
    >
      {/* Ambient glowing rings */}
      <div className="relative flex items-center justify-center">
        <div className="absolute h-44 w-44 animate-ping rounded-full bg-blue-500/15 [animation-duration:2.2s]" />
        <div className="absolute h-36 w-36 rounded-full bg-gradient-to-tr from-blue-500/25 via-transparent to-orange-500/25 blur-xl" />

        {/* Animated Custom Stacked-Card Logo */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 128 128"
          fill="none"
          className="relative h-28 w-28 drop-shadow-[0_18px_36px_rgba(37,99,235,0.45)] sm:h-32 sm:w-32"
        >
          <defs>
            <linearGradient id="spBg" x1="0" y1="0" x2="128" y2="128" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="55%" stopColor="#1e3a8a" />
              <stop offset="100%" stopColor="#2563eb" />
            </linearGradient>
            <linearGradient id="spOrange" x1="20" y1="24" x2="108" y2="108" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fbbf24" />
              <stop offset="55%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#e11d48" />
            </linearGradient>
            <linearGradient id="spBlue" x1="16" y1="18" x2="96" y2="96" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#2563eb" />
            </linearGradient>
          </defs>
          <rect width="128" height="128" rx="28" fill="url(#spBg)" className="splash-tile" />
          <rect
            x="26"
            y="24"
            width="66"
            height="72"
            rx="14"
            transform="rotate(-10 26 24)"
            fill="url(#spBlue)"
            opacity="0.92"
            className="splash-card-back"
          />
          <rect
            x="31"
            y="28"
            width="66"
            height="72"
            rx="14"
            transform="rotate(-3 31 28)"
            fill="#f8fafc"
            className="splash-card-mid"
          />
          <rect x="36" y="34" width="66" height="70" rx="14" fill="url(#spOrange)" className="splash-card-front" />
          <path
            d="M54 70.5L64.5 81L86 58"
            stroke="#ffffff"
            strokeWidth="10"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="splash-check"
          />
          <circle cx="101" cy="27" r="9" fill="#10b981" stroke="#0f172a" strokeWidth="3" className="splash-dot" />
        </svg>
      </div>

      {/* Brand Wordmark */}
      <div className="splash-text mt-6 text-center">
        <div className="flex items-center justify-center gap-2">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            প্রস্তুতি <span className="bg-gradient-to-r from-amber-300 via-orange-400 to-rose-400 bg-clip-text text-transparent">লাইভ</span>
          </h1>
          <span className="rounded-md bg-blue-500/30 px-2 py-0.5 text-xs font-bold text-sky-200 ring-1 ring-white/15">
            BD
          </span>
        </div>
        <p className="mt-2 text-sm font-medium text-slate-300">
          বিসিএস, ব্যাংক ও সকল চাকরি পরীক্ষার স্মার্ট প্রস্তুতি
        </p>
      </div>

      {/* Progress bar */}
      <div className="mt-7 h-1.5 w-48 overflow-hidden rounded-full bg-white/15">
        <div className="splash-progress h-full rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-orange-500" />
      </div>

      <p className="mt-3 text-[11px] font-medium text-slate-400">
        শুরু করতে ট্যাপ করুন
      </p>
    </div>
  );
}
