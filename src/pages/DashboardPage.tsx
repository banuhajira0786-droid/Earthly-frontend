import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, animate, motion, useReducedMotion } from 'framer-motion';
import {
  CheckCircle2,
  ExternalLink,
  MapPin,
  Pencil,
  Plus,
  QrCode,
  RotateCcw,
  SlidersHorizontal,
  Trees,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Horizon } from '../components/Horizon';
import { SoilToTreeCanvas } from '../components/SoilToTreeCanvas';
import { TreeUnlockCinematic } from '../components/TreeUnlockCinematic';
import { TreeDedicationModal } from '../components/TreeDedicationModal';
import { TreeDetailDrawer } from '../components/TreeDetailDrawer';
import { EditProfileModal } from '../components/EditProfileModal';
import { useEarthly } from '../context/EarthlyContext';
import {
  GROWTH_STAGES,
  computeGrowthStage,
  formatShortDate,
  googleMapsUrl,
} from '../lib/earthlyData';
import { EarthlyTree, POINTS_PER_TREE } from '../types/earthly';

interface LocationFlash {
  flash?: string;
  flashTone?: 'ok' | 'warn';
}

/** Even spacing for the five milestones on the growth rail */
const RAIL_POINTS = [0, 200, 400, 750, 1000];

function railPercent(points: number) {
  for (let i = 1; i < RAIL_POINTS.length; i++) {
    if (points <= RAIL_POINTS[i]) {
      const from = RAIL_POINTS[i - 1];
      return (i - 1 + (points - from) / (RAIL_POINTS[i] - from)) * 25;
    }
  }
  return 100;
}

/** Counts up or down to the new balance while the tree grows */
function CountingNumber({ value, duration = 1.1 }: { value: number; duration?: number }) {
  const [shown, setShown] = useState(value);
  const shownRef = useRef(value);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) {
      shownRef.current = value;
      setShown(value);
      return;
    }
    const controls = animate(shownRef.current, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        shownRef.current = v;
        setShown(Math.round(v));
      },
    });
    return () => controls.stop();
  }, [value, duration, reduced]);
  return <>{shown}</>;
}

export function DashboardPage() {
  const {
    user,
    userTrees,
    qrCodes,
    activity,
    newlyUnlockedTree,
    clearNewlyUnlockedTree,
    redeemQrToken,
    simulatePackPoints,
    simulateFullTreeUnlock,
    resetCurrentCyclePreview,
    updateTreeDedication,
    requestOtp,
    verifyProfileOtp,
    updateProfile,
    signInDemoAccount,
  } = useEarthly();

  const location = useLocation();
  const flashState = (location.state as LocationFlash | null) ?? null;

  const [codeInput, setCodeInput] = useState('');
  const [statusMessage, setStatusMessage] = useState<{ text: string; tone: 'ok' | 'warn' } | null>(
    flashState?.flash ? { text: flashState.flash, tone: flashState.flashTone ?? 'ok' } : null
  );
  const [pulseKey, setPulseKey] = useState(0);
  const [showCelebrationCanvas, setShowCelebrationCanvas] = useState(false);
  const [cinematicOpen, setCinematicOpen] = useState(false);
  const [award, setAward] = useState<{ id: number; points: number } | null>(null);
  const [treeToDedicate, setTreeToDedicate] = useState<EarthlyTree | null>(null);
  const reducedMotion = useReducedMotion();
  const [selectedTree, setSelectedTree] = useState<EarthlyTree | null>(null);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [previewControlsOpen, setPreviewControlsOpen] = useState(true);

  useEffect(() => {
    if (!newlyUnlockedTree) {
      setTreeToDedicate(null);
      return;
    }
    // Points are full: play the tree's whole life full-screen, then ask for the dedication
    setShowCelebrationCanvas(true);
    if (!reducedMotion) {
      setCinematicOpen(true);
      return;
    }
    const id = window.setTimeout(() => setTreeToDedicate(newlyUnlockedTree), 600);
    return () => window.clearTimeout(id);
  }, [newlyUnlockedTree, reducedMotion]);

  const showAward = (points?: number) => {
    if (points) setAward({ id: Date.now(), points });
  };

  // Banner clears itself once it has been read
  useEffect(() => {
    if (!statusMessage || statusMessage.tone === 'warn') return;
    const id = window.setTimeout(() => setStatusMessage(null), 7000);
    return () => window.clearTimeout(id);
  }, [statusMessage]);

  // If visitor opened /dashboard directly without signing in, show clean gated prompt with instant preview option
  if (!user) {
    return (
      <div className="flex min-h-screen flex-col bg-sky">
        <Navbar />
        <main className="relative -mt-[64px] flex min-h-[100svh] flex-1 items-start justify-center overflow-hidden px-5 pb-[34svh] pt-[17svh] text-center">
          <div className="absolute inset-0">
            <SoilToTreeCanvas points={520} initialPoints={0} growSpeed={0.9} groundLine={0.84} scale={0.8} />
          </div>
          <div className="relative max-w-[640px]">
            <p className="eyebrow text-neem">Customer Dashboard</p>
            <h1 className="mt-3 text-[clamp(2.4rem,6vw,4.4rem)] leading-[0.96]">
              Sign in to see your living plot.
            </h1>
            <p className="mx-auto mt-5 max-w-[34rem] text-[1.05rem] leading-[1.55] text-ink/85">
              Use your WhatsApp-active mobile number to view your Green Points balance, watch your
              soil-to-tree progression, and inspect your planted tree records.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/register"
                className="btn-leaf bg-neem px-6 py-3.5 font-semibold text-mist hover:bg-neem-deep"
              >
                Create account
              </Link>
              <Link
                to="/login"
                className="btn-leaf border-2 border-ink/70 px-6 py-3 font-semibold hover:bg-ink hover:text-mist"
              >
                Sign in
              </Link>
              <button
                type="button"
                onClick={signInDemoAccount}
                className="w-full px-3 py-2 font-semibold text-laterite-deep underline underline-offset-4 hover:text-ink sm:w-auto"
              >
                Load preview account (Arjun Patel)
              </button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const displayedPoints = showCelebrationCanvas ? POINTS_PER_TREE : user.current_points;
  const stage = computeGrowthStage(displayedPoints);
  const pointsRemaining = Math.max(0, POINTS_PER_TREE - user.current_points);
  const unclaimedSampleCodes = qrCodes.filter((c) => c.status === 'UNCLAIMED').slice(0, 3);
  const firstName = user.full_name.split(' ')[0];

  const handleRedeemSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = redeemQrToken(codeInput);
    setStatusMessage({ text: res.message, tone: res.ok ? 'ok' : 'warn' });
    if (res.ok) {
      showAward(res.pointsAdded);
      setCodeInput('');
      setPulseKey((k) => k + 1);
      if (!res.unlockedTrees?.length && !newlyUnlockedTree) setShowCelebrationCanvas(false);
    }
  };

  const handlePackSimulate = (type: 'LDPE' | 'COMPOSTABLE') => {
    const res = simulatePackPoints(type);
    showAward(res.pointsAdded);
    setStatusMessage({ text: res.message, tone: res.ok ? 'ok' : 'warn' });
    setPulseKey((k) => k + 1);
    if (res.unlockedTrees && res.unlockedTrees.length > 0) {
      setShowCelebrationCanvas(true);
    } else if (!newlyUnlockedTree) {
      setShowCelebrationCanvas(false);
    }
  };

  const handleFullTreeSimulate = () => {
    const res = simulateFullTreeUnlock();
    setStatusMessage({ text: res.message, tone: 'ok' });
    setShowCelebrationCanvas(true);
    setPulseKey((k) => k + 1);
  };

  const handleResetPreview = () => {
    clearNewlyUnlockedTree();
    resetCurrentCyclePreview();
    setShowCelebrationCanvas(false);
    setPulseKey((k) => k + 1);
    setStatusMessage({
      text: 'Current cycle reset to 0 pts (prepared soil bed). Previously earned trees remain saved.',
      tone: 'ok',
    });
  };

  const handleModalClose = () => {
    setCinematicOpen(false);
    clearNewlyUnlockedTree();
    setShowCelebrationCanvas(false);
  };

  const handleSaveDedication = (
    treeId: string,
    dedicationName: string,
    instagramId: string | null
  ) => {
    updateTreeDedication(treeId, dedicationName, instagramId);
    setStatusMessage({
      text: `Saved dedication for ${treeId}. It is now listed under My Trees.`,
      tone: 'ok',
    });
  };

  return (
    <div className="flex min-h-screen flex-col bg-mist text-ink">
      <Navbar />

      {/* Live status banner */}
      <AnimatePresence>
        {statusMessage && (
          <motion.div
            initial={{ opacity: 0, y: -16, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -16, x: '-50%' }}
            transition={{ duration: 0.3 }}
            role="status"
            className={`fixed bottom-5 left-1/2 z-40 flex w-[calc(100%-2.5rem)] max-w-[540px] lg:bottom-auto lg:top-[112px] items-center justify-between gap-4 rounded-[4px_20px_4px_20px] px-5 py-3.5 text-[0.97rem] font-medium shadow-[0_12px_36px_rgba(18,36,26,0.22)] ${
              statusMessage.tone === 'ok' ? 'bg-ink text-mist' : 'bg-laterite-deep text-mist'
            }`}
          >
            <span className="flex items-center gap-2.5">
              {statusMessage.tone === 'ok' && <CheckCircle2 className="h-5 w-5 shrink-0 text-shoot" />}
              {statusMessage.text}
            </span>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              className="shrink-0 text-[0.9rem] underline underline-offset-4"
            >
              Dismiss
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-1">
        {/* The living plot: sky, tree and soil fill the first screen */}
        <section className="relative -mt-[64px] bg-sky lg:min-h-[max(100svh,860px)]">
          <div className="relative mx-auto grid max-w-[1360px] px-5 pt-[112px] sm:px-8 lg:min-h-[max(100svh,860px)] lg:grid-cols-[minmax(0,1fr)_350px] lg:grid-rows-[1fr_auto] lg:gap-x-10 lg:px-10 lg:pb-7 lg:pt-[96px]">
            {/* Member and balance */}
            <div className="relative z-10 lg:pointer-events-none lg:max-w-[330px]">
              <p className="eyebrow text-neem">Earthly Growth Dashboard</p>
              <h1 className="mt-1.5 text-[clamp(2.4rem,4.4vw,3.9rem)] leading-[0.95]">
                {user.full_name}
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.95rem] text-ink/80">
                <p className="tabular">
                  {user.phone_number}
                  {user.instagram_id ? ` · ${user.instagram_id}` : ''}
                </p>
                <button
                  type="button"
                  onClick={() => setEditProfileOpen(true)}
                  className="pointer-events-auto inline-flex items-center gap-1.5 py-1 font-semibold text-neem underline decoration-leaf/40 underline-offset-4 hover:decoration-leaf"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit profile</span>
                </button>
              </div>

              <div className="mt-6 lg:mt-9">
                <p className="text-[0.95rem] font-semibold text-ink/80">Active cycle</p>
                <p className="display tabular text-[clamp(4.2rem,7.4vw,6.6rem)] leading-[0.9] text-neem">
                  <CountingNumber
                    value={displayedPoints}
                    duration={showCelebrationCanvas ? 3.2 : 1.1}
                  />
                  <span className="text-[1.3rem] tracking-normal text-ink/80"> / 1,000</span>
                </p>
              </div>
              <div className="mt-5 flex gap-9">
                <div>
                  <p className="text-[0.95rem] text-ink/80">Lifetime pts</p>
                  <p className="display tabular mt-0.5 text-[1.9rem] leading-none">
                    {user.lifetime_points.toLocaleString('en-IN')}
                  </p>
                </div>
                <div>
                  <p className="text-[0.95rem] text-ink/80">Trees earned</p>
                  <p className="display tabular mt-0.5 inline-flex items-center gap-1.5 text-[1.9rem] leading-none text-laterite-deep">
                    <Trees className="h-6 w-6" />
                    {user.trees_earned_count}
                  </p>
                </div>
              </div>
            </div>

            {/* Tree */}
            <div className="relative -mx-5 -mt-10 h-[450px] sm:-mx-8 sm:h-[540px] lg:hidden">
              <SoilToTreeCanvas
                points={displayedPoints}
                initialPoints={0}
                pulseKey={pulseKey}
                paused={cinematicOpen}
                growSpeed={showCelebrationCanvas ? 1 : 2}
                groundLine={0.76}
                scale={1.15}
              />
              <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-sky to-transparent" />
            </div>
            <div className="absolute inset-y-0 left-1/2 hidden w-screen -translate-x-1/2 lg:block">
              <SoilToTreeCanvas
                points={displayedPoints}
                initialPoints={0}
                pulseKey={pulseKey}
                paused={cinematicOpen}
                growSpeed={showCelebrationCanvas ? 1 : 2}
                originX={0.47}
                groundLine={0.71}
                scale={0.98}
              />
            </div>

            {/* Points just earned, rising off the tree */}
            <AnimatePresence>
              {award && !cinematicOpen && (
                <motion.p
                  key={award.id}
                  aria-hidden="true"
                  initial={{ opacity: 0, y: 70, scale: 0.6 }}
                  animate={{ opacity: [0, 1, 1, 0], y: [70, 0, -20, -90], scale: [0.6, 1.08, 1, 0.95] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 2.4, times: [0, 0.18, 0.7, 1] }}
                  onAnimationComplete={() => setAward(null)}
                  className="display tabular pointer-events-none absolute left-1/2 top-[430px] z-20 -translate-x-1/2 whitespace-nowrap rounded-[6px_28px_6px_28px] bg-shoot px-6 py-3 text-[2.4rem] leading-none text-ink lg:left-[47%] lg:top-[24%] lg:text-[3.2rem]"
                >
                  +{award.points} pts
                </motion.p>
              )}
            </AnimatePresence>

            {/* Redeem and preview controls */}
            <aside className="relative z-10 order-last -mx-5 space-y-4 bg-humus px-5 pb-4 pt-6 sm:-mx-8 sm:px-8 lg:order-none lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mx-0 lg:bg-transparent lg:p-0">
              <div className="relative rounded-[10px] bg-mist px-6 pb-5 pt-6 shadow-[0_18px_40px_rgba(18,36,26,0.16)]">
                <h2 className="flex items-center gap-2.5 text-[1.45rem] leading-tight">
                  <QrCode className="h-5 w-5 text-leaf" />
                  Redeem a pack code
                </h2>
                <p className="mt-2 text-[0.96rem] leading-[1.5] text-ink-soft">
                  Enter the fallback code printed inside your Earthly pack wrapper to add Green
                  Points immediately.
                </p>

                <form onSubmit={handleRedeemSubmit} className="mt-4 space-y-3">
                  <input
                    type="text"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                    placeholder="E8K2-M9X4"
                    aria-label="Pack fallback code"
                    className="w-full rounded-[4px] border-2 border-ink/25 bg-white px-4 py-3 text-center font-mono text-[1.2rem] uppercase tracking-[0.06em] text-ink placeholder:text-ink-faint focus:border-neem"
                  />
                  <button
                    type="submit"
                    className="btn-leaf w-full bg-neem px-5 py-3.5 font-semibold text-mist hover:bg-neem-deep"
                  >
                    Claim Green Points
                  </button>
                </form>

                {unclaimedSampleCodes.length > 0 && (
                  <div className="ticket-tear -mx-6 mt-5 px-6 pt-4">
                    <span aria-hidden="true" className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-[#d9e2d6]" />
                    <span aria-hidden="true" className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-[#e6e6d3]" />
                    <p className="text-[0.9rem] font-semibold text-ink-soft">Unused sample codes</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {unclaimedSampleCodes.map((c) => (
                        <button
                          key={c.qr_token}
                          type="button"
                          onClick={() => setCodeInput(c.fallback_code)}
                          className="rounded-[4px] bg-dew px-2.5 py-1.5 font-mono text-[0.8rem] text-ink transition-colors hover:bg-shoot"
                        >
                          {c.fallback_code} (+{c.points_value})
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Interactive animation preview (frontend-first reviewer tool) */}
              <div className="leaf-panel bg-shootwash p-5">
                <button
                  type="button"
                  aria-expanded={previewControlsOpen}
                  onClick={() => setPreviewControlsOpen((o) => !o)}
                  className="flex w-full items-center justify-between text-left"
                >
                  <span className="inline-flex items-center gap-2 font-semibold">
                    <SlidersHorizontal className="h-4 w-4" />
                    Simulate growth stages
                  </span>
                  <span className="text-[0.9rem] text-ink-soft">
                    {previewControlsOpen ? 'Hide' : 'Show'}
                  </span>
                </button>

                {previewControlsOpen && (
                  <div className="mt-3 space-y-2.5">
                    <p className="text-[0.9rem] leading-[1.45] text-ink-soft">
                      Test adding points to watch the soil-to-tree animation grow in real time and
                      unlock a dedicated Tree record at 1,000 pts.
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handlePackSimulate('LDPE')}
                        className="btn-leaf inline-flex items-center justify-center gap-1 bg-mist px-3 py-3 text-[0.95rem] font-semibold hover:bg-shoot"
                      >
                        <Plus className="h-4 w-4" />
                        200 LDPE
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePackSimulate('COMPOSTABLE')}
                        className="btn-leaf inline-flex items-center justify-center gap-1 bg-mist px-3 py-3 text-[0.95rem] font-semibold hover:bg-shoot"
                      >
                        <Plus className="h-4 w-4" />
                        250 Comp.
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={handleFullTreeSimulate}
                      className="btn-leaf w-full bg-laterite px-3 py-3 text-[0.95rem] font-semibold text-mist hover:bg-laterite-deep"
                    >
                      Reach 1,000 pts &amp; unlock a tree
                    </button>
                    <button
                      type="button"
                      onClick={handleResetPreview}
                      className="inline-flex w-full items-center justify-center gap-1.5 py-1.5 text-[0.9rem] text-ink-soft hover:text-ink"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset current cycle to bare soil
                    </button>
                  </div>
                )}
              </div>
            </aside>

            {/* Stage and growth rail, set into the soil */}
            <div className="relative z-10 -mx-5 bg-humus px-5 pt-1 text-mist sm:-mx-8 sm:px-8 lg:col-start-1 lg:row-start-2 lg:mx-0 lg:bg-transparent lg:p-0">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div className="max-w-[330px]">
                  <p className="text-[0.95rem] font-semibold text-shoot">
                    TREE #{user.trees_earned_count + (showCelebrationCanvas ? 0 : 1)} · STAGE{' '}
                    {stage.stage}
                  </p>
                  <p className="display mt-0.5 text-[1.7rem] leading-tight">{stage.title}</p>
                  <p className="mt-1 text-[0.95rem] leading-[1.45] text-mist/85">
                    {stage.description}
                  </p>
                </div>
                <div className="sm:text-right">
                  <p className="tabular text-[1rem] font-semibold">
                    {displayedPoints} / 1,000 Green Points
                  </p>
                  {!showCelebrationCanvas && (
                    <p className="tabular text-[0.95rem] text-shoot">
                      {pointsRemaining} pts to next tree
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-6 pb-1">
                <div className="relative h-[5px] bg-mist/22">
                  <motion.div
                    className="absolute inset-y-0 left-0 bg-shoot"
                    initial={{ width: '0%' }}
                    animate={{ width: `${railPercent(displayedPoints)}%` }}
                    transition={{
                      duration: showCelebrationCanvas ? 3.2 : 1.1,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  />
                  {GROWTH_STAGES.map((st, i) => (
                    <span
                      key={st.stage}
                      aria-hidden="true"
                      style={{ left: `${i * 25}%` }}
                      className={`absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-[0_70%_0_70%] transition-colors duration-700 ${
                        displayedPoints >= st.minPoints ? 'bg-shoot' : 'bg-[#7c6a5c]'
                      } ${i === 0 ? 'translate-x-0' : ''} ${i === 4 ? '-translate-x-full' : ''}`}
                    />
                  ))}
                </div>
                <div className="relative mt-3.5 h-11">
                  {GROWTH_STAGES.map((st, i) => {
                    const reached = displayedPoints >= st.minPoints;
                    return (
                      <div
                        key={st.stage}
                        style={{ left: `${i * 25}%` }}
                        className={`absolute whitespace-nowrap ${
                          i === 0
                            ? ''
                            : i === 4
                              ? '-translate-x-full text-right'
                              : '-translate-x-1/2 text-center'
                        } ${reached ? 'text-mist' : 'text-mist/72'}`}
                      >
                        <p className="text-[0.88rem] font-semibold sm:text-[1rem]">{st.shortLabel}</p>
                        <p className="tabular text-[0.74rem] sm:text-[0.86rem]">{st.rangeLabel}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Deeper soil: the rollover maths */}
        <section className="relative bg-humus pb-20 pt-6 text-mist md:pb-32">
          <p className="tabular mx-auto max-w-[1360px] px-5 text-[1rem] text-mist/85 sm:px-8 lg:px-10">
            Rollover math: {user.lifetime_points} lifetime pts mod 1,000 ={' '}
            <strong className="text-shoot">{user.current_points} pts</strong> toward Tree #
            {user.trees_earned_count + 1} ({user.trees_earned_count} earned so far)
          </p>
          <Horizon className="text-mist" />
        </section>

        {/* My Trees */}
        <section className="mx-auto max-w-[1360px] px-5 pb-20 pt-10 sm:px-8 md:pb-28 lg:px-10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow text-leaf">My Trees</p>
              <h2 className="mt-1.5 text-[clamp(2rem,4vw,3.4rem)] leading-[1]">
                Your allocated &amp; planted trees
              </h2>
            </div>
            <p className="text-[1rem] text-ink-soft">
              {userTrees.length} {userTrees.length === 1 ? 'record' : 'records'} stored
            </p>
          </div>

          {userTrees.length === 0 ? (
            <div className="leaf-panel mt-10 bg-dew px-6 py-14 text-center">
              <p className="display text-[1.6rem]">
                Your first tree is waiting at 1,000 Green Points.
              </p>
              <p className="mx-auto mt-3 max-w-[460px] leading-[1.6] text-ink-soft">
                Redeem pack codes above — or use the preview controls to reach 1,000 pts and see
                how a tree ID, photograph, and Tamil Nadu location are recorded here.
              </p>
            </div>
          ) : (
            <div className="mt-10 grid gap-x-10 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
              {userTrees.map((tree, idx) => (
                <motion.article
                  key={tree.tree_id}
                  layout={!reducedMotion}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  onClick={() => setSelectedTree(tree)}
                  className={`group cursor-pointer ${
                    idx > 0
                      ? ''
                      : userTrees.length === 1
                        ? 'md:col-span-2 lg:col-span-3 lg:grid lg:grid-cols-[1.45fr_1fr] lg:items-center lg:gap-14'
                        : 'md:col-span-2 lg:row-span-2'
                  }`}
                >
                  <div
                    className={`${idx % 2 ? 'leaf-frame-flip' : 'leaf-frame'} bg-dew ${
                      idx === 0 ? 'aspect-[5/4] md:aspect-[16/9]' : 'aspect-[5/4]'
                    }`}
                  >
                    <img
                      src={tree.photo_url}
                      alt={tree.species}
                      className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-[1.06]"
                    />
                  </div>
                  <div>
                  <div className="mt-5 flex items-center justify-between gap-2">
                    <span className="font-mono text-[0.86rem] font-medium text-leaf">
                      {tree.tree_id}
                    </span>
                    <span
                      className={`rounded-[2px_10px_2px_10px] px-3 py-1 text-[0.82rem] font-semibold ${
                        tree.status === 'PLANTED' ? 'bg-shoot text-ink' : 'bg-laterite text-mist'
                      }`}
                    >
                      {tree.status === 'PLANTED' ? 'Planted' : 'Pending planting'}
                    </span>
                  </div>
                  <h3
                    className={
                      idx === 0
                        ? 'mt-3 text-[clamp(2rem,3.6vw,3.3rem)] leading-[1]'
                        : 'mt-2 text-[1.55rem] leading-[1.1]'
                    }
                  >{tree.dedication_name}</h3>
                  <p className="mt-1 text-ink-soft">{tree.species}</p>
                  <p className="text-[0.95rem] text-ink-soft">
                    {tree.location_label} · {formatShortDate(tree.planted_at ?? tree.allocated_at)}
                  </p>
                  <div className="mt-3 flex items-center justify-between text-[0.93rem]">
                    <a
                      href={googleMapsUrl(tree.gps_lat, tree.gps_lng)}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="tabular inline-flex items-center gap-1.5 py-1 font-medium text-neem hover:underline"
                    >
                      <MapPin className="h-4 w-4" />
                      <span>
                        {tree.gps_lat?.toFixed(4)}, {tree.gps_lng?.toFixed(4)}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <button
                      type="button"
                      className="py-1 font-semibold underline decoration-leaf/40 underline-offset-4 group-hover:decoration-leaf"
                    >
                      Field record
                    </button>
                  </div>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </section>

        {/* Activity ledger */}
        <section className="bg-dew">
          <div className="mx-auto grid max-w-[1360px] gap-8 px-5 pb-24 pt-16 sm:px-8 md:pb-36 md:pt-24 lg:grid-cols-[1fr_2fr] lg:gap-16 lg:px-10">
            <div>
              <p className="eyebrow text-leaf">Ledger history</p>
              <h2 className="mt-1.5 text-[clamp(1.9rem,3.4vw,2.8rem)] leading-[1]">
                Recent activity
              </h2>
            </div>
            <ul className="relative">
              <motion.span
                aria-hidden="true"
                initial={{ scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
                className="absolute bottom-6 left-[11px] top-2 w-[3px] origin-top rounded-full bg-leaf"
              />
              {activity.slice(0, 8).map((entry, i) => (
                <li
                  key={entry.id}
                  className="relative grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 py-4 pl-12 first:pt-0"
                >
                  <motion.span
                    aria-hidden="true"
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.45, delay: 0.15 + i * 0.09 }}
                    className={`absolute top-5 h-5 w-5 ${
                      i % 2
                        ? '-left-[8px] origin-bottom-right rounded-[75%_0_75%_0]'
                        : 'left-[13px] origin-bottom-left rounded-[0_75%_0_75%]'
                    } ${entry.kind === 'milestone' ? 'bg-laterite' : 'bg-leaf'}`}
                  />
                  <div>
                    <p className="text-[1.05rem] font-semibold">{entry.label}</p>
                    <p className="text-[0.93rem] text-ink-soft">{entry.detail}</p>
                  </div>
                  <div className="text-right">
                    {entry.points_delta > 0 && (
                      <p className="display tabular text-[1.35rem] leading-tight text-leaf">
                        +{entry.points_delta} pts
                      </p>
                    )}
                    <p className="text-[0.88rem] text-ink-soft">{formatShortDate(entry.timestamp)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <Footer />

      <TreeUnlockCinematic
        open={cinematicOpen}
        finished={treeToDedicate !== null}
        treeNumber={user.trees_earned_count}
        onFinish={() => setTreeToDedicate(newlyUnlockedTree)}
      />

      <TreeDedicationModal
        tree={treeToDedicate}
        userFirstName={firstName}
        onClose={handleModalClose}
        onSave={handleSaveDedication}
      />

      <TreeDetailDrawer tree={selectedTree} onClose={() => setSelectedTree(null)} />

      <EditProfileModal
        open={editProfileOpen}
        user={user}
        onClose={() => setEditProfileOpen(false)}
        onRequestOtp={requestOtp}
        onVerifyOtp={verifyProfileOtp}
        onSave={updateProfile}
        onSaved={(message) => setStatusMessage({ text: message, tone: 'ok' })}
      />
    </div>
  );
}
