export default function MfsLogo({ id, className = 'h-7 w-7' }) {
  if (id === 'bkash') {
    return (
      <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
        <rect width="48" height="48" rx="12" fill="#E2136E" />
        {/* Stylized origami bird emblem inspired by bKash */}
        <path d="M12 18L26 12L23 25L12 18Z" fill="#FFFFFF" />
        <path d="M26 12L35 20L23 25L26 12Z" fill="#FDE2EE" />
        <path d="M23 25L35 20L30 33L23 25Z" fill="#FFFFFF" opacity="0.92" />
        <path d="M15 34L23 25L30 33L15 34Z" fill="#F9A8D4" />
        <path d="M12 18L23 25L15 34L12 18Z" fill="#FCE7F3" opacity="0.88" />
        <circle cx="32.5" cy="18" r="1.5" fill="#E2136E" />
      </svg>
    );
  }

  if (id === 'nagad') {
    return (
      <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
        <defs>
          <linearGradient id="nagadGrad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#DC2626" />
          </linearGradient>
        </defs>
        <rect width="48" height="48" rx="12" fill="url(#nagadGrad)" />
        {/* Clean flame/spark coin emblem */}
        <circle cx="24" cy="25" r="12" fill="#FFFFFF" />
        <path d="M24 14C28.5 18.5 31 22.2 31 26.2C31 30.2 27.9 33.5 24 33.5C20.1 33.5 17 30.2 17 26.2C17 22.2 19.5 18.5 24 14Z" fill="#EA580C" />
        <path d="M24 20C26.2 22.2 27.5 24.3 27.5 26.5C27.5 28.6 25.9 30.3 24 30.3C22.1 30.3 20.5 28.6 20.5 26.5C20.5 24.3 21.8 22.2 24 20Z" fill="#FDE047" />
      </svg>
    );
  }

  if (id === 'rocket') {
    return (
      <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
        <defs>
          <linearGradient id="rocketGrad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#9333EA" />
            <stop offset="100%" stopColor="#6B21A8" />
          </linearGradient>
        </defs>
        <rect width="48" height="48" rx="12" fill="url(#rocketGrad)" />
        {/* Crisp stylized rocket launch emblem */}
        <path d="M24 9C29.5 14 31 21 31 27L24 30L17 27C17 21 18.5 14 24 9Z" fill="#FFFFFF" />
        <path d="M17 22L12.5 28L17.5 27.5L17 22Z" fill="#E9D5FF" />
        <path d="M31 22L35.5 28L30.5 27.5L31 22Z" fill="#E9D5FF" />
        <circle cx="24" cy="20" r="3" fill="#8C3494" />
        <path d="M21 31L24 38L27 31H21Z" fill="#FBBF24" />
      </svg>
    );
  }

  // Upay
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect width="48" height="48" rx="12" fill="#0066B3" />
      {/* Bold yellow U-arrow mark inspired by Upay */}
      <path
        d="M15 16V26C15 31 19 35 24 35C29 35 33 31 33 26V16"
        fill="none"
        stroke="#FFCB05"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path d="M28 15L33 10L38 15" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
