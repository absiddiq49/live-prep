const META = {
  bkash: { file: 'bkash.svg', alt: 'বিকাশ (bKash)' },
  nagad: { file: 'nagad.svg', alt: 'নগদ (Nagad)' },
  rocket: { file: 'rocket.svg', alt: 'রকেট (Rocket)' },
  upay: { file: 'upay.svg', alt: 'উপায় (Upay)' },
};

export default function MfsLogo({ id, className = 'h-8 w-auto' }) {
  const item = META[id] || META.bkash;
  const src = `${import.meta.env.BASE_URL}logos/${item.file}`;

  return (
    <img
      src={src}
      alt={item.alt}
      loading="eager"
      decoding="async"
      className={`object-contain select-none ${className}`}
    />
  );
}
