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
  const wordColor = tone === 'light' ? 'text-[#F5F0E6]' : 'text-[#1D1814]';
  const domainColor = tone === 'light' ? 'text-[#F5F0E6]/65' : 'text-[#5C5349]';
  const stemStroke = tone === 'light' ? '#F5F0E6' : '#1E3F2B';
  const rightLeaf = tone === 'light' ? '#8AC076' : '#2F6842';
  const leftLeaf = tone === 'light' ? '#E9DFC9' : '#1E3F2B';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width="30"
        height="30"
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <path d="M18 30V15.5" stroke={stemStroke} strokeWidth="2.1" strokeLinecap="round" />
        <path
          d="M18 17.5C18 11.8 22.3 7.8 28 7.8C28 13.6 24.1 17.8 18 17.5Z"
          fill={rightLeaf}
        />
        <path
          d="M18 21.5C18 16.8 14.3 13.4 9.2 13.4C9.2 18.2 12.8 21.5 18 21.5Z"
          fill={leftLeaf}
        />
        <path d="M11 30H25" stroke="#C46346" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className={`text-[1.18rem] font-semibold tracking-[-0.02em] ${wordColor}`}>
          Earthly
        </span>
        {showDomain && (
          <span className={`mt-0.5 text-[0.66rem] tracking-[0.04em] font-mono ${domainColor}`}>
            goearthlygreen.com
          </span>
        )}
      </span>
    </span>
  );
}
