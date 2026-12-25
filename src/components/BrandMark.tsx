interface BrandMarkProps {
  tone?: 'light' | 'dark';
  showDomain?: boolean;
  className?: string;
}

export function BrandMark({
  tone = 'dark',
  showDomain = false,
  className = '',
}: BrandMarkProps) {
  const light = tone === 'light';

  return (
    <span className={`inline-flex items-center gap-2 select-none ${className}`}>
      <svg width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true" className="shrink-0">
        <path d="M18 30V15.5" stroke={light ? '#F0F6EF' : '#1C5230'} strokeWidth="2.4" strokeLinecap="round" />
        <path d="M18 17.5C18 11.8 22.3 7.8 28 7.8C28 13.6 24.1 17.8 18 17.5Z" fill={light ? '#D2EA6F' : '#2F7A3C'} />
        <path d="M18 21.5C18 16.8 14.3 13.4 9.2 13.4C9.2 18.2 12.8 21.5 18 21.5Z" fill={light ? '#F0F6EF' : '#1C5230'} />
        <path d="M11 30H25" stroke={light ? '#F2B797' : '#B0442A'} strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className={`display text-[1.45rem] ${light ? 'text-mist' : 'text-ink'}`}>Earthly</span>
        {showDomain && (
          <span className={`mt-1 text-[0.78rem] ${light ? 'text-mist/70' : 'text-ink-soft'}`}>
            goearthlygreen.com
          </span>
        )}
      </span>
    </span>
  );
}
