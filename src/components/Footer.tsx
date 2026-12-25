import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, useReducedMotion } from 'framer-motion';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const LETTERS = ['E', 'a', 'r', 't', 'h', 'l', 'y'];
const LEAF_COLORS = ['#2f7a3c', '#4f9a45', '#79b84f', '#d2ea6f'];

/** Crown leaves around the top of the "l", in a 200 x 150 box whose bottom centre is the letter */
const CROWN = Array.from({ length: 84 }, (_, i) => {
  const r = (n: number) => {
    const v = Math.sin((i + 1) * n) * 43758.5453;
    return v - Math.floor(v);
  };
  const a = r(12.98) * Math.PI * 2;
  const d = Math.sqrt(r(78.23));
  return {
    x: 100 + Math.cos(a) * d * 88,
    y: 66 + Math.sin(a) * d * 52,
    turn: r(37.71) * 360,
    size: 0.75 + r(9.17) * 0.7,
    // Paint dark leaves first so the bright ones catch the light on top
    color: LEAF_COLORS[Math.floor((i / 84) * 4)],
    delay: 1.15 + d * 0.55 + r(5.3) * 0.25,
  };
});

/** Roots run from the letters down to the four columns (columns start at these x positions) */
const ROOTS = [
  'M205 -2C200 46 84 50 50 96C36 116 22 122 16 150',
  'M520 -6C516 34 470 48 452 84C440 110 428 118 424 150',
  'M800 -6C804 30 770 52 752 84C742 108 734 120 730 150',
  'M1130 -6C1120 40 1070 50 1056 92C1048 114 1040 124 1036 150',
];
const ROOTLETS = [
  'M88 66C104 84 108 98 134 106',
  'M466 62C438 66 424 82 398 84',
  'M768 62C796 74 806 96 836 100',
  'M1062 76C1088 92 1100 92 1124 112',
];

const linkClass =
  'group inline-flex items-center gap-2 py-0.5 text-mist/90 transition-colors hover:text-shoot';

function LeafLink({ to, children }: { to: string; children: string }) {
  return (
    <li>
      <Link to={to} className={linkClass}>
        <span
          aria-hidden="true"
          className="-ml-[18px] h-2.5 w-2.5 origin-bottom-left scale-0 rounded-[0_75%_0_75%] bg-shoot transition-transform duration-300 group-hover:scale-100 group-focus-visible:scale-100"
        />
        {children}
      </Link>
    </li>
  );
}

export function Footer() {
  const sceneRef = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  const seen = useInView(sceneRef, { amount: 0.35 });
  const grown = seen || Boolean(reduced);
  const t = (duration: number, delay = 0) =>
    reduced ? { duration: 0 } : { duration, delay: grown ? delay : 0, ease: EASE_OUT };

  return (
    <footer className="on-dark relative bg-neem-deep text-mist">
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 60"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-[calc(100%-1px)] h-7 w-full text-neem-deep md:h-12"
      >
        <path fill="currentColor" d="M0 34C160 4 330 8 520 30C720 54 900 50 1090 24C1230 6 1350 14 1440 32V60H0Z" />
      </svg>

      {/* The brand name grows out of the ground; its "l" becomes the tree */}
      <div ref={sceneRef} aria-hidden="true" className="relative overflow-x-clip">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
          <div className="[container-type:inline-size]">
            <div className="display flex select-none justify-center pt-[0.58em] text-[33cqw] leading-none text-shoot">
              {LETTERS.map((ch, i) => (
                <span key={i} className="relative block h-[0.8em]">
                  {ch === 'l' && (
                    <svg
                      viewBox="0 0 200 150"
                      className="footer-crown absolute bottom-[0.66em] left-[calc(50%+0.0165em)] z-10 w-[1.02em] -translate-x-1/2 overflow-visible"
                    >
                      <g stroke="#d2ea6f" strokeLinecap="round" fill="none">
                        {['M100 159V84', 'M100 128C92 104 66 98 52 76', 'M100 122C110 100 134 96 150 72'].map(
                          (d, k) => (
                            <motion.path
                              key={d}
                              d={d}
                              strokeWidth={k ? 11 : 27}
                              strokeLinecap={k ? 'round' : 'butt'}
                              initial={false}
                              animate={{ pathLength: grown ? 1 : 0, opacity: grown ? 1 : 0 }}
                              transition={t(0.6, 0.95 + k * 0.08)}
                            />
                          )
                        )}
                      </g>
                      {CROWN.map((leaf, k) => (
                        <g key={k} transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.turn})`}>
                          <motion.path
                            d="M-11 0C-5 -9 6 -8 13 0C6 8 -5 9 -11 0Z"
                            fill={leaf.color}
                            initial={false}
                            animate={{ scale: grown ? leaf.size : 0 }}
                            transition={t(0.7, leaf.delay)}
                          />
                        </g>
                      ))}
                    </svg>
                  )}
                  {/* Each letter is cut at the ground line; the tail of the y reaches into the soil */}
                  <span
                    className="relative z-20 block"
                    style={{
                      clipPath: `inset(-20% -10% ${ch === 'y' ? '-30%' : '19.5%'} -10%)`,
                    }}
                  >
                    <motion.span
                      className="block"
                      initial={false}
                      animate={{ y: grown ? '0%' : '112%' }}
                      whileHover={reduced ? undefined : { y: '-5%', transition: { duration: 0.25 } }}
                      transition={t(0.95, i * 0.075)}
                    >
                      {ch}
                    </motion.span>
                  </span>
                </span>
              ))}
            </div>
          </div>
        </div>
        {!reduced &&
          [0, 1, 2, 3, 4].map((k) => (
            <span
              key={k}
              className="footer-fall absolute h-3 w-3 rounded-[0_75%_0_75%] md:h-4 md:w-4"
              style={{
                left: `${62 + k * 6}%`,
                top: `${24 + ((k * 7) % 12)}%`,
                backgroundColor: LEAF_COLORS[1 + (k % 3)],
                animationDelay: `${2.5 + k * 1.7}s`,
                animationPlayState: seen ? 'running' : 'paused',
              }}
            />
          ))}
      </div>

      {/* Soil: roots lead to the links */}
      <div className="bg-humus">
        <div className="relative mx-auto max-w-[1360px] px-5 pb-10 sm:px-8 lg:px-10">
          <svg
            aria-hidden="true"
            viewBox="0 0 1280 150"
            preserveAspectRatio="none"
            fill="none"
            strokeLinecap="round"
            className="pointer-events-none hidden h-[150px] w-full overflow-visible lg:block"
          >
            {ROOTS.map((d, i) => (
              <motion.path
                key={d}
                d={d}
                stroke="#b08a68"
                strokeWidth="5"
                initial={false}
                animate={{ pathLength: grown ? 1 : 0, opacity: grown ? 1 : 0 }}
                transition={t(1.3, 0.6 + i * 0.12)}
              />
            ))}
            {ROOTLETS.map((d, i) => (
              <motion.path
                key={d}
                d={d}
                stroke="#8a6a50"
                strokeWidth="2.5"
                initial={false}
                animate={{ pathLength: grown ? 1 : 0, opacity: grown ? 1 : 0 }}
                transition={t(0.8, 1.3 + i * 0.12)}
              />
            ))}
          </svg>

          <div className="grid gap-10 pt-20 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:gap-12 lg:pt-5">
            <div>
              <h3 className="text-[1.25rem] text-shoot">goearthlygreen.com</h3>
              <p className="mt-4 max-w-[340px] leading-[1.6] text-mist/80">
                A sustainability registration, Green Points, and tree-tracking portal connecting
                everyday household habits with agroforestry at Earthly Farmlands in Tamil Nadu.
              </p>
              <p className="tabular mt-3 text-mist/80">11.1271° N, 78.6569° E · Tamil Nadu, India</p>
            </div>

            <div>
              <h3 className="text-[1.25rem] text-shoot">Portal</h3>
              <ul className="mt-4 space-y-2">
                <LeafLink to="/register">Register a pack</LeafLink>
                <LeafLink to="/login">WhatsApp sign in</LeafLink>
                <LeafLink to="/dashboard">Growth dashboard</LeafLink>
                <LeafLink to="/q/E8K2M9X4P1">Test QR entry flow</LeafLink>
              </ul>
            </div>

            <div>
              <h3 className="text-[1.25rem] text-shoot">Operations</h3>
              <ul className="mt-4 space-y-2 text-mist/75">
                <LeafLink to="/admin">Internal /admin portal</LeafLink>
                <li className="py-0.5">Single-use QR verification</li>
                <li className="py-0.5">GPS photo field logs</li>
                <li className="py-0.5">No external storefront</li>
              </ul>
            </div>

            <div>
              <h3 className="text-[1.25rem] text-shoot">Privacy &amp; Compliance</h3>
              <p className="mt-4 leading-[1.6] text-mist/80">
                Aligned with India's DPDP Act. We collect only your name, WhatsApp-active number,
                and optional Instagram handle, with explicit consent logging (terms v1.0_2027).
              </p>
            </div>
          </div>

          <p className="mt-14 text-[0.95rem] text-mist/72">
            Earthly · Dedicated sustainability registration and tree-tracking portal.
          </p>
        </div>
      </div>
    </footer>
  );
}
