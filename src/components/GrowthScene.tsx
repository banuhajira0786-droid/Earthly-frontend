import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { SEED_DEPTH, SoilToTreeCanvas, treeScaleFor } from './SoilToTreeCanvas';
import { useEarthly } from '../context/EarthlyContext';
import { GROWTH_STAGES, HERO_CHAPTERS, computeGrowthStage } from '../lib/earthlyData';

/** Scroll progress through the scene -> Green Points shown by the tree */
const SCROLL_KEYS = [0, 0.18, 0.32, 0.49, 0.66, 0.86, 1];
const POINT_KEYS = [0, 0, 240, 520, 800, 1000, 1000];
/** Where each milestone button lands in the scene */
const STAGE_STOPS = [0.175, 0.32, 0.49, 0.66, 0.9];

interface LenisLike {
  scrollTo: (target: number, opts?: object) => void;
}

/**
 * Opening scene: the headline stands in the sky above bare soil. Scrolling drops the
 * photograph into the ground as a seed, then grows it through all five stages.
 */
export function GrowthScene() {
  const { user } = useEarthly();
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ w: 1440, h: 900 });
  const [stageIdx, setStageIdx] = useState(0);
  const [growing, setGrowing] = useState(false);
  const [chapterIdx, setChapterIdx] = useState(0);
  const chapter = HERO_CHAPTERS[chapterIdx];

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    HERO_CHAPTERS.forEach((item) => {
      const img = new Image();
      img.src = item.imageSrc;
    });
  }, []);

  useEffect(() => {
    if (growing) return;
    const id = window.setTimeout(
      () => setChapterIdx((i) => (i + 1) % HERO_CHAPTERS.length),
      chapter.durationMs
    );
    return () => window.clearTimeout(id);
  }, [chapterIdx, chapter.durationMs, growing]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });
  const points = useTransform(scrollYProgress, SCROLL_KEYS, POINT_KEYS);
  const pointsLabel = useTransform(points, (p) => String(Math.round(p / 10) * 10));

  useMotionValueEvent(points, 'change', (p) => setStageIdx(computeGrowthStage(Math.round(p)).stage));
  useMotionValueEvent(scrollYProgress, 'change', (t) => setGrowing(t > 0.11));

  // Layout shared by the canvas and the falling photograph
  const wide = size.w >= 1024;
  const originX = wide ? 0.71 : 0.5;
  const groundLine = wide ? 0.77 : 0.78;
  // On phones the full canopy has to stop below the stage description
  const scale = wide
    ? 1.15
    : Math.min(
        1.5,
        Math.max(0.85, (size.h * groundLine - 392) / (1.15 * treeScaleFor(size.w, size.h)))
      );
  const leafSize = wide
    ? Math.min(size.w * 0.34, size.h * 0.56)
    : Math.min(size.w * 0.42, size.h * 0.18);
  const leafCentre = wide ? size.h * 0.45 : size.h * groundLine - leafSize * 0.52;
  const seedY = size.h * groundLine + treeScaleFor(size.w, size.h, scale) * SEED_DEPTH;

  // Ranges always span 0..1: scroll-linked opacity and transforms run natively in the
  // browser, which would otherwise drift back to the resting style past the last key.
  const leafY = useTransform(
    scrollYProgress,
    [0, 0.05, 0.11, 0.17, 1],
    [0, 0, (seedY - leafCentre) * 0.3, seedY - leafCentre, seedY - leafCentre]
  );
  const leafScale = useTransform(scrollYProgress, [0, 0.05, 0.17, 1], [1, 0.82, 0.05, 0.05]);
  const leafTurn = useTransform(scrollYProgress, [0, 0.17, 1], [0, -52, -52]);
  const leafOpacity = useTransform(scrollYProgress, [0, 0.165, 0.2, 1], [1, 1, 0, 0]);

  const heroOpacity = useTransform(scrollYProgress, [0, 0.02, 0.09, 1], [1, 1, 0, 0]);
  const heroY = useTransform(scrollYProgress, [0, 0.1, 1], [0, -90, -90]);
  const heroVisibility = useTransform(scrollYProgress, (t) => (t > 0.095 ? 'hidden' : 'visible'));
  const growthOpacity = useTransform(scrollYProgress, [0, 0.11, 0.16, 1], [0, 0, 1, 1]);
  const growthY = useTransform(scrollYProgress, [0, 0.11, 0.17, 1], [36, 36, 0, 0]);
  const growthVisibility = useTransform(scrollYProgress, (t) => (t < 0.11 ? 'hidden' : 'visible'));

  const activeStage = GROWTH_STAGES[stageIdx];

  const goToStage = (idx: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const top =
      section.getBoundingClientRect().top +
      window.scrollY +
      STAGE_STOPS[idx] * (section.offsetHeight - window.innerHeight);
    const lenis = (window as unknown as { __earthlyLenis?: LenisLike }).__earthlyLenis;
    if (lenis) lenis.scrollTo(top, { duration: 1.6 });
    else window.scrollTo({ top });
  };

  return (
    <section
      ref={sectionRef}
      id="growth-scene"
      aria-label="Earthly planting story"
      className="relative h-[520svh] bg-humus lg:h-[600svh]"
    >
      {/* Landing point for the "Growth" link: soil prepared, copy in place */}
      <div id="growth" aria-hidden="true" className="absolute top-[calc(17.5%_+_64px)]" />

      <div ref={stageRef} className="sticky top-0 h-[100svh] min-h-[600px] overflow-hidden">
        <div className="absolute inset-0">
          <SoilToTreeCanvas
            points={[0, 240, 520, 800, 1000][stageIdx]}
            pointsMotion={points}
            growSpeed={7}
            originX={originX}
            groundLine={groundLine}
            scale={scale}
          />
        </div>

        {/* Planting reel in a leaf, which becomes the seed */}
        <motion.div
          className="absolute"
          style={{
            width: leafSize,
            height: leafSize,
            left: size.w * originX - leafSize / 2,
            top: leafCentre - leafSize / 2,
            y: leafY,
            scale: leafScale,
            rotate: leafTurn,
            opacity: leafOpacity,
            pointerEvents: 'none',
          }}
        >
          <div className="leaf-frame relative h-full w-full bg-bark">
            <AnimatePresence>
              <motion.div
                key={chapter.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.2 }}
                className="absolute inset-0"
              >
                {chapter.videoSrc ? (
                  <video
                    src={chapter.videoSrc}
                    poster={chapter.imageSrc}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="auto"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <img
                    src={chapter.imageSrc}
                    alt={chapter.caption}
                    className={`h-full w-full object-cover ${chapter.motionClass}`}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Opening copy, standing in the sky */}
        <motion.div
          style={{ opacity: heroOpacity, y: heroY, visibility: heroVisibility }}
          className="absolute inset-x-0 top-0 mx-auto flex max-w-[1360px] flex-col justify-center px-5 pt-[100px] sm:px-8 lg:bottom-[21%] lg:px-10 lg:pt-[72px]"
        >
          <p className="eyebrow text-neem">Earthly Farmlands · Tamil Nadu</p>
          <h1 className="mt-3 text-[clamp(2.5rem,min(6vw,10.4svh),6.4rem)] leading-[0.94] text-ink lg:mt-4">
            <span className="block">Every pack you finish</span>
            <span className="block">plants a real tree</span>
            <span className="block">in living soil.</span>
          </h1>
          <p className="mt-4 max-w-[30rem] text-[clamp(1rem,1.25vw,1.16rem)] leading-[1.5] text-ink/85 lg:mt-6">
            Scan the single-use code inside your household pack, collect Green Points toward 1,000,
            and follow a GPS-tagged native tree grown in your name.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3 lg:mt-8">
            <Link
              to={user ? '/dashboard' : '/register'}
              className="btn-leaf group inline-flex items-center gap-2.5 bg-neem px-5 py-3.5 text-[0.98rem] font-semibold text-mist hover:bg-neem-deep sm:px-7 sm:py-4"
            >
              <span>{user ? 'Open your tree dashboard' : 'Register a pack code'}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            {!user && (
              <Link
                to="/login"
                className="btn-leaf inline-flex items-center border-2 border-ink/70 px-5 py-3 text-[0.98rem] font-semibold text-ink hover:border-ink hover:bg-ink hover:text-mist sm:px-6 sm:py-3.5"
              >
                Sign in with WhatsApp
              </Link>
            )}
          </div>
        </motion.div>

        {/* Growth copy: fades in as the seed lands */}
        <motion.div
          style={{ opacity: growthOpacity, y: growthY, visibility: growthVisibility }}
          className="pointer-events-none absolute inset-x-0 top-0 mx-auto max-w-[1360px] px-5 pt-[98px] sm:px-8 lg:px-10 lg:pt-[max(84px,12svh)]"
        >
          <div className="lg:max-w-[41%]">
            <p className="eyebrow text-neem">Five living stages</p>
            <h2 className="mt-1.5 text-[clamp(1.9rem,min(4.1vw,7.4svh),4.1rem)] leading-[0.98] text-ink lg:mt-3">
              From bare soil to a full tree.
            </h2>
            <p className="mt-2.5 max-w-[31rem] text-[0.92rem] leading-[1.5] text-ink/80 lg:mt-[2.2svh] lg:text-[1.02rem]">
              Select any milestone below to watch your digital plot evolve from aerated red-brown
              loam to a mature neem canopy. Every 1,000 Green Points unlocks one planted tree.
            </p>

            <div className="mt-3 lg:mt-[3.4svh]">
              <p className="flex flex-wrap items-baseline gap-x-2 text-[0.95rem] font-semibold text-ink/80 lg:text-[1.05rem]">
                <span>Stage {activeStage.stage} ·</span>
                <motion.span className="display tabular text-[2.6rem] leading-none text-neem lg:text-[clamp(3.6rem,10svh,5.6rem)]">
                  {pointsLabel}
                </motion.span>
                <span>/ 1,000 PTS</span>
              </p>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeStage.stage}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                  className="mt-1.5 max-w-[28rem] lg:mt-[1.4svh]"
                >
                  <p className="display text-[1.2rem] text-ink lg:text-[1.6rem]">{activeStage.title}</p>
                  <p className="mt-0.5 text-[0.9rem] leading-[1.45] text-ink/80 lg:mt-1 lg:text-[1rem]">
                    {activeStage.description}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </motion.div>

        {/* Milestones, set into the soil */}
        <motion.div
          style={{ opacity: growthOpacity, visibility: growthVisibility }}
          className="on-dark absolute inset-x-0 bottom-0 bg-gradient-to-t from-humus via-humus/80 to-transparent pb-4 pt-10 lg:pb-6"
        >
          <div className="mx-auto grid max-w-[1360px] grid-cols-5 px-5 sm:px-8 lg:px-10">
            {GROWTH_STAGES.map((st, idx) => {
              const reached = idx <= stageIdx;
              const active = idx === stageIdx;
              return (
                <button
                  key={st.stage}
                  type="button"
                  aria-pressed={active}
                  onClick={() => goToStage(idx)}
                  className="group relative pr-2 pt-5 text-left lg:pr-6"
                >
                  <span aria-hidden="true" className="absolute inset-x-0 top-[5px] h-[3px] bg-mist/22">
                    <span
                      className={`block h-full origin-left bg-shoot transition-transform duration-500 ${
                        idx < stageIdx ? 'scale-x-100' : 'scale-x-0'
                      }`}
                    />
                  </span>
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 top-0 h-[13px] w-[13px] rounded-[0_70%_0_70%] transition-all duration-300 group-hover:scale-125 ${
                      reached ? 'bg-shoot' : 'bg-[#7c6a5c]'
                    } ${active ? 'scale-150' : ''}`}
                  />
                  <span
                    className={`hidden text-[0.88rem] sm:block ${active ? 'text-shoot' : 'text-mist/72'}`}
                  >
                    Stage {st.stage} · {st.rangeLabel}
                  </span>
                  <span
                    className={`mt-0.5 hidden font-semibold lg:block lg:text-[1.05rem] ${
                      reached ? 'text-mist' : 'text-mist/72'
                    }`}
                  >
                    {st.title}
                  </span>
                  <span
                    className={`block text-[0.8rem] font-semibold lg:hidden ${
                      active ? 'text-shoot' : 'text-mist/80'
                    }`}
                  >
                    {st.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
