import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { HERO_CHAPTERS } from '../lib/earthlyData';
import { useEarthly } from '../context/EarthlyContext';

const MOTES = [
  { left: '14%', top: '76%', size: 4, dur: '11s', delay: '0s' },
  { left: '28%', top: '82%', size: 3, dur: '13s', delay: '2s' },
  { left: '46%', top: '74%', size: 5, dur: '14s', delay: '1.2s' },
  { left: '63%', top: '79%', size: 3, dur: '10s', delay: '3.5s' },
  { left: '77%', top: '72%', size: 4, dur: '12s', delay: '0.8s' },
  { left: '88%', top: '80%', size: 3, dur: '15s', delay: '2.7s' },
];

export function HeroSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const { user } = useEarthly();

  const chapter = HERO_CHAPTERS[activeIndex];

  useEffect(() => {
    // Preload all 4 hero cinema scenes so crossfades are instantaneous on 4G/5G
    HERO_CHAPTERS.forEach((item) => {
      const img = new Image();
      img.src = item.imageSrc;
    });
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_CHAPTERS.length);
    }, chapter.durationMs);

    return () => window.clearInterval(id);
  }, [activeIndex, chapter.durationMs]);

  return (
    <section
      aria-label="Earthly planting story"
      className="relative h-[100svh] min-h-[680px] max-h-[1080px] w-full overflow-hidden bg-[#1A140F]"
    >
      {/* 4-chapter full-bleed cinema background reel (supports real .mp4 clips cleanly with zero-flash high-res posters) */}
      <AnimatePresence mode="sync">
        <motion.div
          key={chapter.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          {chapter.videoSrc ? (
            <video
              key={chapter.videoSrc}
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
              className={`h-full w-full object-cover will-change-transform ${chapter.motionClass}`}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Natural earthy vignette so typography reads with quiet authority */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#16110C]/62 via-[#1A140F]/34 to-[#16110C]/78"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1A140F]/35 via-transparent to-[#1A140F]/25"
      />

      {/* Subtle warm film grain */}
      <div aria-hidden="true" className="film-grain pointer-events-none absolute inset-0" />

      {/* Delicate floating sunlit dust motes */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {MOTES.map((m, idx) => (
          <span
            key={idx}
            className="hero-mote absolute rounded-full bg-[#F5E7CE]/75"
            style={{
              left: m.left,
              top: m.top,
              width: m.size,
              height: m.size,
              animationDuration: m.dur,
              animationDelay: m.delay,
              filter: 'blur(0.5px)',
            }}
          />
        ))}
      </div>

      {/* Centered monumental headline: big normal sans -> flowing cursive center -> big normal sans */}
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center md:px-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-[980px]"
        >
          <p className="mb-6 text-[0.78rem] font-mono uppercase tracking-[0.22em] text-[#F5F0E6]/78">
            Earthly Farmlands · Tamil Nadu
          </p>

          <h1 className="text-[#F5F0E6] drop-shadow-[0_4px_24px_rgba(14,10,6,0.35)]">
            <span className="block text-[clamp(2.35rem,5.7vw,4.9rem)] font-semibold leading-[1.04] tracking-[-0.032em]">
              Every pack you finish
            </span>
            <span className="font-cursive my-1 block text-[clamp(3.15rem,7.8vw,6.8rem)] font-semibold leading-[1.02] tracking-[0.005em] text-[#F3DFB9]">
              plants a real tree
            </span>
            <span className="block text-[clamp(2.35rem,5.7vw,4.9rem)] font-semibold leading-[1.04] tracking-[-0.032em]">
              in living soil.
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-[540px] text-[clamp(0.98rem,1.2vw,1.1rem)] leading-[1.6] text-[#F5F0E6]/85">
            Scan the single-use code inside your household pack, collect Green Points toward
            1,000, and follow a GPS-tagged native tree grown in your name.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link
              to={user ? '/dashboard' : '/register'}
              className="group inline-flex items-center gap-2.5 rounded-full bg-[#C46346] px-7 py-3.5 text-[0.94rem] font-medium text-[#F5F0E6] shadow-[0_12px_30px_rgba(20,12,7,0.28)] transition-colors hover:bg-[#A94F35]"
            >
              <span>{user ? 'Open your tree dashboard' : 'Register a pack code'}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>

            {!user && (
              <Link
                to="/login"
                className="inline-flex items-center rounded-full border border-[#F5F0E6]/45 bg-[#1A140F]/22 px-7 py-3.5 text-[0.94rem] font-medium text-[#F5F0E6] transition-colors hover:bg-[#F5F0E6]/14"
              >
                Sign in with WhatsApp
              </Link>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
