/** Uneven soil line between two sections. `className` sets the colour of the layer below. */
export function Horizon({ className, flip = false }: { className: string; flip?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 90"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute inset-x-0 -bottom-px h-[44px] w-full md:h-[84px] ${
        flip ? '-scale-x-100' : ''
      } ${className}`}
    >
      <path
        fill="currentColor"
        d="M0 52C70 44 120 20 210 24C300 28 340 60 440 58C540 56 590 22 700 26C800 30 850 66 960 62C1060 58 1110 14 1220 18C1310 22 1370 48 1440 40V90H0Z"
      />
    </svg>
  );
}
