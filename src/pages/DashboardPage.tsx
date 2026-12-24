import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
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
import { SoilToTreeCanvas } from '../components/SoilToTreeCanvas';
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
  const [selectedTree, setSelectedTree] = useState<EarthlyTree | null>(null);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [previewControlsOpen, setPreviewControlsOpen] = useState(true);

  useEffect(() => {
    if (newlyUnlockedTree) {
      setShowCelebrationCanvas(true);
      setPulseKey((k) => k + 1);
    }
  }, [newlyUnlockedTree]);

  // If visitor opened /dashboard directly without signing in, show clean gated prompt with instant preview option
  if (!user) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F5F0E6]">
        <Navbar />
        <main className="flex-1 flex items-center justify-center px-6 py-20">
          <div className="max-w-[520px] text-center">
            <p className="font-mono text-[0.74rem] uppercase tracking-[0.2em] text-[#5C5349]">
              Customer Dashboard
            </p>
            <h1 className="mt-3 text-[2.1rem] font-semibold leading-[1.15] tracking-[-0.025em] text-[#1D1814]">
              Sign in to see your living plot.
            </h1>
            <p className="mt-3 text-[0.95rem] leading-[1.65] text-[#5C5349]">
              Use your WhatsApp-active mobile number to view your Green Points balance, watch your
              soil-to-tree progression, and inspect your planted tree records.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                to="/register"
                className="rounded-full bg-[#1E3F2B] px-6 py-3 text-[0.92rem] font-medium text-[#F5F0E6] hover:bg-[#173222] transition-colors"
              >
                Create account
              </Link>
              <Link
                to="/login"
                className="rounded-full border border-[#1D1814]/22 px-6 py-3 text-[0.92rem] font-medium text-[#1D1814] hover:border-[#1D1814]/50 transition-colors"
              >
                Sign in
              </Link>
              <button
                type="button"
                onClick={signInDemoAccount}
                className="w-full sm:w-auto text-[0.88rem] font-medium text-[#C46346] hover:underline underline-offset-4 px-3 py-2"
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
      setCodeInput('');
      setPulseKey((k) => k + 1);
      if (!res.unlockedTrees || res.unlockedTrees.length === 0) {
        setShowCelebrationCanvas(false);
      }
    }
  };

  const handlePackSimulate = (type: 'LDPE' | 'COMPOSTABLE') => {
    const res = simulatePackPoints(type);
    setStatusMessage({ text: res.message, tone: res.ok ? 'ok' : 'warn' });
    setPulseKey((k) => k + 1);
    if (res.unlockedTrees && res.unlockedTrees.length > 0) {
      setShowCelebrationCanvas(true);
    } else {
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
    resetCurrentCyclePreview();
    setShowCelebrationCanvas(false);
    setPulseKey((k) => k + 1);
    setStatusMessage({
      text: 'Current cycle reset to 0 pts (prepared soil bed). Previously earned trees remain saved.',
      tone: 'ok',
    });
  };

  const handleModalClose = () => {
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
    <div className="min-h-screen flex flex-col bg-[#F5F0E6] text-[#1D1814]">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-[1320px] px-6 py-10 md:px-10 md:py-12">
        {/* Header Profile Row */}
        <section className="flex flex-col gap-6 border-b border-[#1D1814]/12 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-[0.74rem] uppercase tracking-[0.18em] text-[#5C5349]">
              Earthly Growth Dashboard
            </p>
            <h1 className="mt-2 text-[clamp(1.95rem,3.4vw,2.75rem)] font-semibold leading-[1.12] tracking-[-0.025em]">
              {user.full_name}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
              <p className="font-mono text-[0.82rem] text-[#5C5349]">
                {user.phone_number}
                {user.instagram_id ? ` · ${user.instagram_id}` : ''}
              </p>
              <button
                type="button"
                onClick={() => setEditProfileOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#1D1814]/18 bg-[#ECE4D5]/70 px-3 py-1 text-[0.78rem] font-medium text-[#1D1814] hover:border-[#1E3F2B] hover:text-[#1E3F2B] transition-colors"
              >
                <Pencil className="h-3 w-3" />
                <span>Edit profile</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 sm:gap-8">
            <div className="border-l border-[#1D1814]/14 pl-4">
              <p className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-[#5C5349]">
                Active cycle
              </p>
              <p className="mt-1 text-[1.65rem] font-semibold tabular leading-none text-[#1E3F2B]">
                {user.current_points}
                <span className="text-[0.9rem] font-normal text-[#6B6155]"> / 1,000</span>
              </p>
            </div>
            <div className="border-l border-[#1D1814]/14 pl-4">
              <p className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-[#5C5349]">
                Lifetime pts
              </p>
              <p className="mt-1 text-[1.65rem] font-semibold tabular leading-none text-[#1D1814]">
                {user.lifetime_points.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="border-l border-[#1D1814]/14 pl-4">
              <p className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-[#5C5349]">
                Trees earned
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-[1.65rem] font-semibold tabular leading-none text-[#C46346]">
                <Trees className="h-5 w-5" />
                {user.trees_earned_count}
              </p>
            </div>
          </div>
        </section>

        {/* Live Status Banner */}
        <AnimatePresence>
          {statusMessage && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              role="status"
              className={`mt-6 flex items-center justify-between gap-4 rounded-xl border px-4 py-3.5 text-[0.89rem] ${
                statusMessage.tone === 'ok'
                  ? 'border-[#2F6842]/28 bg-[#DCE4D8]/65 text-[#1E3F2B]'
                  : 'border-[#C46346]/40 bg-[#C46346]/10 text-[#7D321C]'
              }`}
            >
              <span className="inline-flex items-center gap-2.5">
                {statusMessage.tone === 'ok' && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                {statusMessage.text}
              </span>
              <button
                type="button"
                onClick={() => setStatusMessage(null)}
                className="text-[0.8rem] font-medium underline underline-offset-2 opacity-75 hover:opacity-100"
              >
                Dismiss
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Centerpiece: Botanical Soil-to-Tree Living Plot + Redemption Sidebar */}
        <section className="mt-8 grid gap-7 lg:grid-cols-[minmax(0,1fr)_350px] lg:items-start">
          {/* Left: Custom procedural ground-to-tree stage */}
          <div className="space-y-4">
            <div className="relative overflow-hidden rounded-2xl border border-[#1D1814]/14 bg-[#DDD8CC] h-[440px] sm:h-[520px] lg:h-[600px] shadow-[0_18px_45px_rgba(30,22,14,0.08)]">
              <SoilToTreeCanvas points={displayedPoints} pulseKey={pulseKey} />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#1A140F]/68 via-[#1A140F]/28 to-transparent"
              />

              <div className="pointer-events-none absolute left-4 top-4 right-4 flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-[#1A140F]/75 px-3.5 py-1.5 font-mono text-[0.72rem] tracking-[0.06em] text-[#F5F0E6]">
                  TREE #{user.trees_earned_count + (showCelebrationCanvas ? 0 : 1)} · STAGE{' '}
                  {stage.stage}
                </span>
                <span className="rounded-full bg-[#F5F0E6]/88 px-3.5 py-1.5 font-mono text-[0.72rem] font-medium text-[#1E3F2B]">
                  {displayedPoints} / 1,000 Green Points
                </span>
              </div>

              <div className="pointer-events-none absolute bottom-4 left-5 right-5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                <div className="max-w-[420px]">
                  <p className="text-[1.15rem] font-semibold tracking-[-0.01em] text-[#F5F0E6]">
                    {stage.title}
                  </p>
                  <p className="text-[0.84rem] leading-[1.45] text-[#F5F0E6]/80">
                    {stage.description}
                  </p>
                </div>
                {!showCelebrationCanvas && (
                  <p className="font-mono text-[0.74rem] text-[#F3DFB9]">
                    {pointsRemaining} pts to next tree
                  </p>
                )}
              </div>
            </div>

            {/* Growth Progress Rail & Rollover Formula */}
            <div className="rounded-2xl border border-[#1D1814]/12 bg-[#ECE4D5]/60 p-5">
              <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-[#1D1814]/10">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-[#8C5A3C] via-[#4E804B] to-[#1E3F2B]"
                  initial={false}
                  animate={{ width: `${Math.min(100, (displayedPoints / POINTS_PER_TREE) * 100)}%` }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>

              <div className="mt-4 grid grid-cols-5 gap-2 text-center sm:text-left">
                {GROWTH_STAGES.map((st) => {
                  const reached = displayedPoints >= st.minPoints;
                  return (
                    <div key={st.stage}>
                      <p
                        className={`font-mono text-[0.7rem] ${
                          reached ? 'font-medium text-[#1E3F2B]' : 'text-[#7A7065]'
                        }`}
                      >
                        {st.rangeLabel}
                      </p>
                      <p
                        className={`mt-0.5 text-[0.8rem] sm:text-[0.86rem] ${
                          reached ? 'font-medium text-[#1D1814]' : 'text-[#7A7065]'
                        }`}
                      >
                        {st.shortLabel}
                      </p>
                    </div>
                  );
                })}
              </div>

              <p className="mt-4 border-t border-[#1D1814]/10 pt-3 font-mono text-[0.74rem] text-[#5C5349]">
                Rollover math: {user.lifetime_points} lifetime pts mod 1,000 ={' '}
                <strong className="text-[#1D1814]">{user.current_points} pts</strong> toward Tree #
                {user.trees_earned_count + 1} ({user.trees_earned_count} earned so far)
              </p>
            </div>
          </div>

          {/* Right: Redeem Code + Interactive Growth Preview Controls */}
          <aside className="space-y-5">
            {/* Code Redemption Card */}
            <div className="rounded-2xl border border-[#1D1814]/12 bg-[#F5F0E6] p-6 shadow-[0_10px_28px_rgba(26,20,15,0.04)]">
              <div className="flex items-center gap-2 text-[#1E3F2B]">
                <QrCode className="h-4.5 w-4.5" />
                <h2 className="text-[1.02rem] font-semibold tracking-[-0.01em] text-[#1D1814]">
                  Redeem a pack code
                </h2>
              </div>
              <p className="mt-2 text-[0.86rem] leading-[1.55] text-[#5C5349]">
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
                  className="w-full rounded-lg border border-[#1D1814]/20 bg-white/90 px-4 py-3 font-mono text-[0.95rem] uppercase tracking-[0.08em] text-[#1D1814] placeholder:text-[#968A7E] focus:border-[#1E3F2B]"
                />
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#1E3F2B] px-5 py-3 text-[0.9rem] font-medium text-[#F5F0E6] transition-colors hover:bg-[#173222]"
                >
                  Claim Green Points
                </button>
              </form>

              {unclaimedSampleCodes.length > 0 && (
                <div className="mt-4 border-t border-[#1D1814]/10 pt-3.5">
                  <p className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-[#6B6155]">
                    Unused sample codes
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {unclaimedSampleCodes.map((c) => (
                      <button
                        key={c.qr_token}
                        type="button"
                        onClick={() => setCodeInput(c.fallback_code)}
                        className="rounded-md border border-[#1D1814]/15 bg-[#ECE4D5]/70 px-2.5 py-1 font-mono text-[0.74rem] text-[#1D1814] hover:border-[#1E3F2B] transition-colors"
                      >
                        {c.fallback_code} (+{c.points_value})
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Interactive Animation Preview Box (frontend-first reviewer tool) */}
            <div className="rounded-2xl border border-[#8C5A3C]/28 bg-[#ECE4D5]/70 p-5">
              <button
                type="button"
                onClick={() => setPreviewControlsOpen((o) => !o)}
                className="flex w-full items-center justify-between text-left"
              >
                <span className="inline-flex items-center gap-2 font-mono text-[0.74rem] uppercase tracking-[0.12em] text-[#4A3728]">
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Simulate growth stages
                </span>
                <span className="text-[0.76rem] text-[#6B6155]">
                  {previewControlsOpen ? 'Hide' : 'Show'}
                </span>
              </button>

              {previewControlsOpen && (
                <div className="mt-4 space-y-2.5">
                  <p className="text-[0.81rem] leading-[1.5] text-[#5C5349]">
                    Test adding points to watch the soil-to-tree animation grow in real time and
                    unlock a dedicated Tree record at 1,000 pts.
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handlePackSimulate('LDPE')}
                      className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#1D1814]/16 bg-[#F5F0E6] px-3 py-2.5 text-[0.82rem] font-medium text-[#1D1814] hover:border-[#1E3F2B] transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      200 LDPE
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePackSimulate('COMPOSTABLE')}
                      className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#1D1814]/16 bg-[#F5F0E6] px-3 py-2.5 text-[0.82rem] font-medium text-[#1D1814] hover:border-[#1E3F2B] transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      250 Comp.
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleFullTreeSimulate}
                    className="w-full rounded-lg bg-[#C46346] px-3 py-2.5 text-[0.83rem] font-medium text-[#F5F0E6] hover:bg-[#A94F35] transition-colors"
                  >
                    Reach 1,000 pts &amp; unlock a tree
                  </button>
                  <button
                    type="button"
                    onClick={handleResetPreview}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg py-1.5 text-[0.78rem] text-[#5C5349] hover:text-[#1D1814] transition-colors"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset current cycle to bare soil
                  </button>
                </div>
              )}
            </div>
          </aside>
        </section>

        {/* My Trees Section */}
        <section className="mt-16 border-t border-[#1D1814]/12 pt-12">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-[0.74rem] uppercase tracking-[0.18em] text-[#2F6842]">
                My Trees
              </p>
              <h2 className="mt-1.5 text-[1.75rem] font-semibold tracking-[-0.02em] text-[#1D1814]">
                Your allocated &amp; planted trees
              </h2>
            </div>
            <p className="font-mono text-[0.8rem] text-[#5C5349]">
              {userTrees.length} {userTrees.length === 1 ? 'record' : 'records'} stored
            </p>
          </div>

          {userTrees.length === 0 ? (
            <div className="mt-7 rounded-2xl border border-dashed border-[#1D1814]/22 bg-[#ECE4D5]/45 p-10 text-center">
              <p className="text-[1.05rem] font-medium text-[#1D1814]">
                Your first tree is waiting at 1,000 Green Points.
              </p>
              <p className="mx-auto mt-2 max-w-[420px] text-[0.9rem] text-[#5C5349]">
                Redeem pack codes above — or use the preview controls to reach 1,000 pts and see
                how a tree ID, photograph, and Tamil Nadu location are recorded here.
              </p>
            </div>
          ) : (
            <div className="mt-7 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {userTrees.map((tree) => (
                <article
                  key={tree.tree_id}
                  onClick={() => setSelectedTree(tree)}
                  className="group cursor-pointer overflow-hidden rounded-2xl border border-[#1D1814]/12 bg-[#ECE4D5]/50 transition-colors hover:border-[#1E3F2B]/45"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#2C2017]">
                    <img
                      src={tree.photo_url}
                      alt={tree.species}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    <span
                      className={`absolute left-3.5 top-3.5 rounded-full px-3 py-1 font-mono text-[0.68rem] uppercase tracking-[0.08em] text-[#F5F0E6] ${
                        tree.status === 'PLANTED' ? 'bg-[#1E3F2B]/92' : 'bg-[#C46346]/95'
                      }`}
                    >
                      {tree.status === 'PLANTED' ? 'Planted' : 'Pending planting'}
                    </span>
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[0.76rem] font-medium text-[#1E3F2B]">
                        {tree.tree_id}
                      </span>
                      <span className="text-[0.76rem] text-[#6B6155]">
                        {formatShortDate(tree.planted_at ?? tree.allocated_at)}
                      </span>
                    </div>
                    <h3 className="mt-2 text-[1.12rem] font-semibold tracking-[-0.015em] text-[#1D1814]">
                      {tree.dedication_name}
                    </h3>
                    <p className="mt-0.5 text-[0.87rem] text-[#5C5349]">{tree.species}</p>
                    <p className="mt-1 text-[0.82rem] text-[#6B6155]">{tree.location_label}</p>

                    <div className="mt-4 flex items-center justify-between border-t border-[#1D1814]/10 pt-3.5">
                      <a
                        href={googleMapsUrl(tree.gps_lat, tree.gps_lng)}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 font-mono text-[0.74rem] text-[#1E3F2B] hover:underline"
                      >
                        <MapPin className="h-3.5 w-3.5" />
                        <span>
                          {tree.gps_lat?.toFixed(4)}, {tree.gps_lng?.toFixed(4)}
                        </span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      <span className="text-[0.78rem] font-medium text-[#4A4138] group-hover:text-[#1E3F2B]">
                        Field record
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Activity Timeline */}
        <section className="mt-16 border-t border-[#1D1814]/12 pt-12 pb-6">
          <p className="font-mono text-[0.74rem] uppercase tracking-[0.18em] text-[#5C5349]">
            Ledger history
          </p>
          <h2 className="mt-1.5 text-[1.4rem] font-semibold tracking-[-0.02em] text-[#1D1814]">
            Recent activity
          </h2>

          <ul className="mt-5 divide-y divide-[#1D1814]/10 border-y border-[#1D1814]/10">
            {activity.slice(0, 8).map((entry) => (
              <li
                key={entry.id}
                className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-[0.92rem] font-medium text-[#1D1814]">{entry.label}</p>
                  <p className="font-mono text-[0.75rem] text-[#6B6155]">{entry.detail}</p>
                </div>
                <div className="flex items-center gap-4">
                  {entry.points_delta > 0 && (
                    <span className="font-mono text-[0.82rem] font-medium text-[#2F6842]">
                      +{entry.points_delta} pts
                    </span>
                  )}
                  <span className="font-mono text-[0.74rem] text-[#7A7065]">
                    {formatShortDate(entry.timestamp)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <Footer />

      <TreeDedicationModal
        tree={newlyUnlockedTree}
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
