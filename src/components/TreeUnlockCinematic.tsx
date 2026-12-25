import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useMotionValue, useMotionValueEvent, useTransform } from 'framer-motion';
import { SoilToTreeCanvas } from './SoilToTreeCanvas';
import { useModalScrollLock } from '../hooks/useModalScrollLock';
import { GROWTH_STAGES, computeGrowthStage } from '../lib/earthlyData';

const GROW_SECONDS = 7.5;
const HOLD_MS = 2200;

interface TreeUnlockCinematicProps {
  open: boolean;
  /** True once the dedication form is on top; the grown tree stays behind it */
  finished: boolean;
  treeNumber: number;
  onFinish: () => void;
}

/** Full-screen replay of one tree's whole life, shown when 1,000 points are reached */
export function TreeUnlockCinematic(props: TreeUnlockCinematicProps) {
  useModalScrollLock(props.open && !props.finished);
  return <AnimatePresence>{props.open && <Scene key="scene" {...props} />}</AnimatePresence>;
}

function Scene({ finished, treeNumber, onFinish }: TreeUnlockCinematicProps) {
  const points = useMotionValue(0);
  // Start close on the seed, then pull back as the tree outgrows the frame
  const zoom = useTransform(points, [0, 150, 480, 760, 880, 1000], [3.4, 3, 2.3, 1.2, 0.98, 0.98]);
  const label = useTransform(points, (p) => String(Math.round(p)));
  const railScale = useTransform(points, [0, 1000], [0, 1]);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [stageIdx, setStageIdx] = useState(0);
  const [burst, setBurst] = useState(0);
  const [narrow] = useState(() => window.innerWidth < 640);
  const stage = GROWTH_STAGES[stageIdx];
  const mature = stageIdx === 4;

  useMotionValueEvent(points, 'change', (p) => setStageIdx(computeGrowthStage(p).stage));

  useEffect(() => {
    rootRef.current?.focus();
    let hold = 0;
    const controls = animate(points, 1000, {
      duration: GROW_SECONDS,
      delay: 0.7,
      ease: [0.4, 0.1, 0.5, 1],
      onComplete: () => {
        setBurst((b) => b + 1);
        hold = window.setTimeout(onFinish, HOLD_MS);
      },
    });
    const seed = window.setTimeout(() => setBurst((b) => b + 1), 500);
    return () => {
      controls.stop();
      window.clearTimeout(hold);
      window.clearTimeout(seed);
    };
    // Runs once per showing
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (finished) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onFinish();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finished, onFinish]);

  return (
    <motion.div
      ref={rootRef}
      tabIndex={-1}
      role={finished ? undefined : 'dialog'}
      aria-modal={finished ? undefined : true}
      aria-hidden={finished || undefined}
      aria-label={`Tree #${treeNumber}`}
      data-cinematic
      initial={{ clipPath: 'circle(0% at 50% 80%)' }}
      animate={{ clipPath: 'circle(125% at 50% 80%)' }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[45] overflow-hidden bg-sky outline-none"
    >
      <div className="absolute inset-0">
        <SoilToTreeCanvas
          points={GROWTH_STAGES[stageIdx].minPoints}
          initialPoints={0}
          pointsMotion={points}
          zoomMotion={zoom}
          pulseKey={burst}
          growSpeed={9}
          groundLine={0.8}
          scale={narrow ? 1.6 : 1.02}
          celebrate
        />
      </div>

      <div className="absolute inset-x-0 top-[5svh] px-5 text-center">
        <p className="text-[1.1rem] font-semibold text-neem">Tree #{treeNumber}</p>
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={stage.stage}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.25 }}
            className="display text-[clamp(2.3rem,min(6vw,9svh),5rem)] leading-[1.05]"
          >
            {stage.title}
          </motion.p>
        </AnimatePresence>
      </div>

      <div className="on-dark absolute inset-x-0 bottom-0 bg-gradient-to-t from-humus to-transparent px-5 pb-[3.5svh] pt-16 text-mist">
        <div className="mx-auto max-w-[820px]">
          <div className="flex items-end justify-between gap-6">
            <p className="tabular font-semibold">
              <motion.span className="display text-[clamp(2.6rem,8svh,4.4rem)] leading-none text-shoot">
                {label}
              </motion.span>{' '}
              / 1,000 pts
            </p>
            {!finished && (
              <button
                type="button"
                onClick={onFinish}
                className="btn-leaf border border-mist/50 px-5 py-2.5 font-semibold hover:bg-mist hover:text-ink"
              >
                {mature ? 'Continue' : 'Skip'}
              </button>
            )}
          </div>
          <div className="mt-4 h-[5px] bg-mist/22">
            <motion.div style={{ scaleX: railScale }} className="h-full origin-left bg-shoot" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
