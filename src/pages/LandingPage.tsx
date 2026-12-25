import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { ArrowRight, ExternalLink, MapPin, ShieldCheck } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { GrowthScene } from '../components/GrowthScene';
import { Horizon } from '../components/Horizon';
import { Footer } from '../components/Footer';
import { PUBLIC_REGISTRY_TREES, googleMapsUrl } from '../lib/earthlyData';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const WRAP = 'mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10';

const STATEMENT =
  'Ordinary household waste bags rarely leave anything living behind. Every Earthly pack carries a single-use code inside the wrapper that puts a real native tree into Tamil Nadu soil.';

const STEPS = [
  {
    num: '01',
    title: 'Open the inner wrapper code',
    body: 'Each roll or box carries one unique single-use QR printed inside the packaging, plus a legible hyphenated fallback code like E8K2-M9X4 if you prefer typing.',
    foot: 'goearthlygreen.com/q/E8K2M9X4P1',
    place: 'lg:left-0 lg:top-[40px]',
  },
  {
    num: '02',
    title: 'Verify once on WhatsApp',
    body: 'Sign in with a 4-digit WhatsApp verification code. No passwords to forget, no SMS gateway delays, and no app store download required.',
    foot: 'OTP delivered directly on WhatsApp',
    place: 'lg:left-[60%] lg:top-[290px]',
  },
  {
    num: '03',
    title: 'Roll over points and claim a tree',
    body: 'Points past 1,000 roll straight into your next tree cycle. Once allocated, dedicate your tree and receive its Tree ID, photo, and GPS coordinates.',
    foot: '1,000 Green Points = 1 planted tree',
    place: 'lg:left-0 lg:top-[540px]',
  },
];

const LEDGER = [
  { term: 'Recycled LDPE roll', value: '200 pts' },
  { term: 'Compostable box', value: '250 pts' },
  { term: 'One real tree', value: '1,000 pts' },
  { term: 'Site coordinates', value: '11.1271° N, 78.6569° E' },
];

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, (p) => 0.28 + 0.72 * Math.min(1, Math.max(0, (p - range[0]) / (range[1] - range[0]))));
  return <motion.span style={{ opacity }}>{children} </motion.span>;
}

/** The statement lights up word by word as it is read down the page */
function Statement() {
  const ref = useRef<HTMLHeadingElement | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.55'] });
  const words = STATEMENT.split(' ');
  return (
    <h2 ref={ref} className="text-[clamp(2rem,4.7vw,4.5rem)] leading-[1.03] text-mist">
      {words.map((w, i) => (
        <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
          {w}
        </Word>
      ))}
    </h2>
  );
}

function StorySection() {
  return (
    <section id="story" className="on-dark relative bg-humus pb-32 pt-20 text-mist md:pb-48 md:pt-28">
      <div className={WRAP}>
        <p className="eyebrow mb-5 text-clay">About Earthly</p>
        <Statement />

        <div className="mt-16 grid gap-10 md:mt-24 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
          {/* The figure is what gets observed: a fully clipped element never counts as in view */}
          <motion.figure initial="buried" whileInView="shown" viewport={{ once: true, amount: 0.25 }}>
            <motion.div
              variants={{
                buried: { clipPath: 'inset(100% 0% 0% 0%)' },
                shown: { clipPath: 'inset(0% 0% 0% 0%)' },
              }}
              transition={{ duration: 1.1, ease: EASE_OUT }}
            >
              <img
                src="/media/hero-soil-seed.jpg"
                alt="Farmer hands placing a native seed into moist soil at Earthly Farmlands"
                className="aspect-[3/2] w-full rounded-[0_30%_0_30%] object-cover"
              />
            </motion.div>
            <figcaption className="mt-4 text-[0.92rem] text-mist/72">
              Native seed sowing · Earthly Farmlands, Tamil Nadu
            </figcaption>
          </motion.figure>
          <div className="flex flex-col justify-end gap-6 text-[1.08rem] leading-[1.65] text-mist/85 lg:pb-12">
            <p>
              Made for kitchens across India in two honest lines — 100% certified compostable bags
              and high-strength recycled LDPE bags — each printed with practical wet-and-dry
              segregation notes on the belly-band.
            </p>
            <p>
              This site serves purely as our sustainability registration and tree-tracking portal —
              no app download required, just verifiable points, planted saplings, coordinates, and
              field photographs.
            </p>
          </div>
        </div>
      </div>
      <Horizon className="text-laterite" />
    </section>
  );
}

function HowItWorksSection() {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.8', 'end 0.7'] });
  // The taproot passes each junction just before that junction's side roots set off
  const tap = useTransform(scrollYProgress, [0, 0.1, 0.38, 0.68, 1], [0.28, 0.45, 0.6, 0.76, 1]);
  const root1 = useTransform(scrollYProgress, [0, 0.1, 0.32, 1], [0, 0, 1, 1]);
  const root2 = useTransform(scrollYProgress, [0, 0.38, 0.6, 1], [0, 0, 1, 1]);
  const root3 = useTransform(scrollYProgress, [0, 0.68, 0.9, 1], [0, 0, 1, 1]);
  // A zero-length path with round caps still paints a dot, so hide it until it starts
  const root1Shown = useTransform(root1, (v) => (v > 0.01 ? 1 : 0));
  const root2Shown = useTransform(root2, (v) => (v > 0.01 ? 1 : 0));
  const root3Shown = useTransform(root3, (v) => (v > 0.01 ? 1 : 0));

  return (
    <section id="how-it-works" className="on-dark relative bg-laterite pb-32 pt-16 text-mist md:pb-44 md:pt-24">
      <div className={WRAP}>
        <p className="eyebrow">How it works</p>
        <h2 className="mt-3 max-w-[13em] text-[clamp(2.2rem,5vw,4.6rem)] leading-[0.98]">
          Built for a quick kitchen scan on any phone.
        </h2>

        <div ref={ref} className="relative mt-14 lg:mt-10 lg:h-[840px]">
          {/* One root, reaching each step in turn */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1280 840"
            preserveAspectRatio="none"
            fill="none"
            stroke="#F2B797"
            strokeLinecap="round"
            className="pointer-events-none absolute inset-0 hidden h-full w-full overflow-visible lg:block"
          >
            <motion.path
              style={{ pathLength: tap }}
              strokeWidth="9"
              d="M1010 -400C1040 -260 930 -210 925 -90C920 50 700 40 668 150C640 250 720 300 690 410C664 500 600 540 622 650C636 720 690 780 672 1020"
            />
            <motion.path style={{ pathLength: root1, opacity: root1Shown }} strokeWidth="4.5" d="M668 150C630 118 600 128 556 98" />
            <motion.path style={{ pathLength: root1, opacity: root1Shown }} strokeWidth="2.5" d="M664 168C632 170 612 188 580 184" />
            <motion.path style={{ pathLength: root2, opacity: root2Shown }} strokeWidth="4.5" d="M698 350C716 346 726 356 748 346" />
            <motion.path style={{ pathLength: root2, opacity: root2Shown }} strokeWidth="2.5" d="M690 410C708 424 722 418 740 436" />
            <motion.path style={{ pathLength: root3, opacity: root3Shown }} strokeWidth="4.5" d="M618 620C596 596 580 610 552 598" />
            <motion.path style={{ pathLength: root3, opacity: root3Shown }} strokeWidth="2.5" d="M622 650C604 664 594 658 574 680" />
          </svg>
          {/* Straight root on small screens */}
          <motion.span
            aria-hidden="true"
            style={{ scaleY: scrollYProgress }}
            className="absolute bottom-0 left-[3px] top-2 w-[5px] origin-top rounded-full bg-clay lg:hidden"
          />

          <ol className="space-y-14 pl-9 lg:space-y-0 lg:pl-0">
            {STEPS.map((step) => (
              <motion.li
                key={step.num}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{ duration: 0.7, ease: EASE_OUT }}
                className={`lg:absolute lg:w-[40%] ${step.place}`}
              >
                <div className="flex items-start gap-5 lg:gap-7">
                  <span className="display tabular text-[3.4rem] leading-[0.8] text-clay lg:text-[5.6rem]">
                    {step.num}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-[1.5rem] leading-[1.1] lg:text-[1.9rem]">{step.title}</h3>
                    <p className="mt-3 text-[1.03rem] leading-[1.6] text-mist/92">{step.body}</p>
                    <p className="mt-4 font-semibold text-shoot [overflow-wrap:anywhere]">{step.foot}</p>
                  </div>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
      <Horizon className="text-neem-deep" flip />
    </section>
  );
}

function FarmlandsSection() {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start start'] });
  const clipPath = useTransform(
    scrollYProgress,
    [0, 0.15, 0.85, 1],
    [
      'inset(6% 24% 6% 24% round 0px 280px 0px 280px)',
      'inset(6% 24% 6% 24% round 0px 280px 0px 280px)',
      'inset(0% 0% 0% 0% round 0px 0px 0px 0px)',
      'inset(0% 0% 0% 0% round 0px 0px 0px 0px)',
    ]
  );
  const zoom = useTransform(scrollYProgress, [0, 1], [1.25, 1]);

  return (
    <section id="farmlands" className="bg-neem-deep text-mist">
      <div ref={ref} className="h-[62svh] overflow-hidden md:h-[92svh]">
        <motion.div style={{ clipPath }} className="h-full w-full overflow-hidden">
          <motion.img
            src="/media/farmland-tn.jpg"
            alt="Rows of young and maturing native trees at Earthly Farmlands in Tamil Nadu"
            style={{ scale: zoom }}
            className="h-full w-full object-cover"
          />
        </motion.div>
      </div>

      <div className={`${WRAP} py-20 md:py-28`}>
        <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
          <div>
            <p className="eyebrow text-shoot">Earthly Farmlands · Tamil Nadu</p>
            <h2 className="mt-3 text-[clamp(2.1rem,4.4vw,4.1rem)] leading-[1]">
              Real saplings planted on soil we can point to on a map.
            </h2>
          </div>
          <p className="max-w-[36rem] text-[1.08rem] leading-[1.65] text-mist/85 lg:pt-10">
            Rather than generic carbon offsets, every 1,000-point milestone reserves a physical
            native sapling — neem, guava, or pongamia — across our agroforestry plots in Tamil Nadu.
            Field staff tag each sapling with its plot ID, log GPS coordinates, and upload planting
            photography straight to your dashboard.
          </p>
        </div>

        <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-9 border-t border-mist/25 pt-8 md:mt-20 lg:grid-cols-4">
          {LEDGER.map((row, i) => (
            <div key={row.term}>
              <dt className="text-[0.98rem] text-mist/78">{row.term}</dt>
              <dd
                className={`display tabular mt-2 leading-[1.05] ${
                  i === 3
                    ? 'text-[clamp(1.25rem,1.9vw,1.7rem)] !tracking-normal'
                    : 'text-[clamp(2rem,3.6vw,3.4rem)] text-shoot'
                }`}
              >
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function RegistrySection() {
  return (
    <section id="registry" className="bg-mist">
      <div className={`${WRAP} pb-24 pt-20 md:pb-36 md:pt-32`}>
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow text-leaf">Field log sample</p>
            <h2 className="mt-3 max-w-[9em] text-[clamp(2.2rem,5vw,4.6rem)] leading-[0.98]">
              Trees documented in the ground.
            </h2>
          </div>
          <Link
            to="/dashboard"
            className="group inline-flex items-center gap-2 pb-2 text-[1.02rem] font-semibold text-neem underline decoration-leaf/40 underline-offset-[6px] hover:decoration-leaf"
          >
            <span>View your own tree record</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="mt-14 grid gap-14 md:grid-cols-3 md:gap-8 lg:gap-12">
          {PUBLIC_REGISTRY_TREES.map((tree, idx) => (
            <motion.article
              key={tree.tree_id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.8, delay: idx * 0.1, ease: EASE_OUT }}
              className={['', 'md:mt-16', 'md:mt-32'][idx]}
            >
              <div className={`${idx === 1 ? 'leaf-frame-flip' : 'leaf-frame'} aspect-square bg-dew`}>
                <img
                  src={tree.photo_url}
                  alt={`${tree.species} planted at ${tree.location_label}`}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-1000 hover:scale-[1.06]"
                />
              </div>
              <div className="mt-6 flex items-center justify-between gap-3">
                <p className="font-mono text-[0.88rem] font-medium text-leaf">{tree.tree_id}</p>
                <span className="rounded-[2px_10px_2px_10px] bg-shoot px-3 py-1 text-[0.82rem] font-semibold text-ink">
                  Planted
                </span>
              </div>
              <h3 className="mt-2 text-[1.7rem] leading-[1.1]">{tree.dedication_name}</h3>
              <p className="mt-1 text-[1rem] text-ink-soft">{tree.species}</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[0.92rem]">
                <span className="text-ink-soft">{tree.planted_at}</span>
                <a
                  href={googleMapsUrl(tree.gps_lat, tree.gps_lng)}
                  target="_blank"
                  rel="noreferrer"
                  className="tabular inline-flex items-center gap-1.5 py-1 font-medium text-neem hover:underline"
                >
                  <MapPin className="h-4 w-4" />
                  <span>
                    {tree.gps_lat.toFixed(4)}, {tree.gps_lng.toFixed(4)}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

function ClosingSection() {
  return (
    <section className="relative bg-shoot">
      <div className={`${WRAP} pb-32 pt-20 md:pb-48 md:pt-28`}>
        <div className="grid gap-14 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:gap-20">
          <div>
            <h2 className="text-[clamp(2.5rem,6.4vw,6rem)] leading-[0.94]">
              Have a code inside your Earthly pack?
            </h2>
            <p className="mt-6 max-w-[33rem] text-[1.1rem] leading-[1.6] text-ink/85">
              Create your account in under a minute using your WhatsApp mobile number, redeem your
              single-use code, and start growing your first native tree today.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/register"
                className="btn-leaf group inline-flex items-center gap-2.5 bg-neem-deep px-6 py-4 text-[1rem] font-semibold text-mist hover:bg-ink"
              >
                <span>Create account &amp; register code</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/q/E8K2M9X4P1"
                className="btn-leaf border-2 border-ink/70 px-6 py-3.5 text-[1rem] font-semibold hover:bg-ink hover:text-mist"
              >
                Preview QR scan link
              </Link>
            </div>
          </div>

          <div className="border-t-2 border-ink/70 pt-5">
            <p className="flex items-center gap-2.5 text-[1.1rem] font-semibold">
              <ShieldCheck className="h-5 w-5" />
              Minimal data promise
            </p>
            <p className="mt-3 text-[1rem] leading-[1.6] text-ink/85">
              In line with India's Digital Personal Data Protection (DPDP) Act, Earthly asks only
              for your name, a WhatsApp-active phone number for OTP and planting alerts, and an
              optional Instagram handle. Consent timestamp and terms version are stored explicitly.
            </p>
          </div>
        </div>
      </div>
      <Horizon className="text-humus" />
    </section>
  );
}

export function LandingPage() {
  return (
    <div className="min-h-screen bg-mist text-ink">
      <Navbar heroOverlay />
      <main>
        <GrowthScene />
        <StorySection />
        <HowItWorksSection />
        <FarmlandsSection />
        <RegistrySection />
        <ClosingSection />
      </main>
      <Footer />
    </div>
  );
}
