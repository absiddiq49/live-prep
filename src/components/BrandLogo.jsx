export default function BrandLogo({ className = 'h-9 w-9', showPulse = false }) {
  return (
    <div className={`relative inline-flex shrink-0 items-center justify-center ${className}`}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 128 128"
        fill="none"
        className="h-full w-full drop-shadow-md"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="lpBg" x1="0" y1="0" x2="128" y2="128" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="55%" stopColor="#1e3a8a" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>
          <linearGradient id="lpOrange" x1="20" y1="24" x2="108" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="55%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#e11d48" />
          </linearGradient>
          <linearGradient id="lpBlue" x1="16" y1="18" x2="96" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>
        </defs>
        <rect width="128" height="128" rx="28" fill="url(#lpBg)" />
        <rect x="26" y="24" width="66" height="72" rx="14" transform="rotate(-10 26 24)" fill="url(#lpBlue)" opacity="0.92" />
        <rect x="31" y="28" width="66" height="72" rx="14" transform="rotate(-3 31 28)" fill="#f8fafc" />
        <rect x="36" y="34" width="66" height="70" rx="14" fill="url(#lpOrange)" />
        <path d="M54 70.5L64.5 81L86 58" stroke="#ffffff" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="101" cy="27" r="9" fill="#10b981" stroke="#0f172a" strokeWidth="3" />
      </svg>
      {showPulse && (
        <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500" />
        </span>
      )}
    </div>
  );
}
