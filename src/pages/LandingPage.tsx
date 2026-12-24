import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ExternalLink, MapPin, ShieldCheck } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { HeroSection } from '../components/HeroSection';
import { Footer } from '../components/Footer';
import { SoilToTreeCanvas } from '../components/SoilToTreeCanvas';
import { GROWTH_STAGES, PUBLIC_REGISTRY_TREES, googleMapsUrl } from '../lib/earthlyData';

const STAGE_PREVIEW_POINTS = [0, 240, 520, 800, 1000];

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export function LandingPage() {
  const [previewIdx, setPreviewIdx] = useState(2);
  const [pulseKey, setPulseKey] = useState(0);

  const activeStage = GROWTH_STAGES[previewIdx];
  const activePoints = STAGE_PREVIEW_POINTS[previewIdx];

  const handleSelectStage = (idx: number) => {
    setPreviewIdx(idx);
    setPulseKey((k) => k + 1);
  };

  return (
    <div className="min-h-screen bg-[#F5F0E6] text-[#1D1814]">
      <Navbar heroOverlay />

      <main>
        <HeroSection />

        {/* Section 2: Quiet Editorial Statement */}
        <section id="story" className="paper-texture border-b border-[#1D1814]/8">
          <div className="mx-auto max-w-[1320px] px-6 py-24 md:px-10 md:py-32">
            <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.7, ease: EASE_OUT }}
                className="flex flex-col gap-5"
              >
                <p className="font-mono text-[0.76rem] uppercase tracking-[0.2em] text-[#5C5349]">
                  About Earthly
                </p>
                <figure className="overflow-hidden rounded-xl border border-[#1D1814]/10 bg-[#ECE4D5]">
                  <img
                    src="/media/hero-soil-seed.jpg"
                    alt="Farmer hands placing a native seed into moist soil at Earthly Farmlands"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <figcaption className="px-4 py-3 font-mono text-[0.72rem] tracking-[0.04em] text-[#5C5349]">
                    Native seed sowing · Earthly Farmlands, Tamil Nadu
                  </figcaption>
                </figure>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.8, ease: EASE_OUT }}
              >
                <h2 className="text-[clamp(1.75rem,3.3vw,2.75rem)] font-medium leading-[1.22] tracking-[-0.025em] text-[#1D1814]">
                  Ordinary household waste bags rarely leave anything living behind. Every Earthly
                  pack carries a single-use code inside the wrapper that puts a real native tree
                  into Tamil Nadu soil.
                </h2>
                <div className="mt-8 grid gap-8 pt-8 border-t border-[#1D1814]/12 sm:grid-cols-2">
                  <p className="text-[0.95rem] leading-[1.68] text-[#5C5349]">
                    Made for kitchens across India in two honest lines — 100% certified compostable
                    bags and high-strength recycled LDPE bags — each printed with practical
                    wet-and-dry segregation notes on the belly-band.
                  </p>
                  <p className="text-[0.95rem] leading-[1.68] text-[#5C5349]">
                    This site serves purely as our sustainability registration and tree-tracking
                    portal — no app download required, just verifiable points, planted saplings,
                    coordinates, and field photographs.
                  </p>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Section 3: Interactive Soil-to-Tree Living Preview */}
        <section id="growth" className="bg-[#ECE4D5] border-b border-[#1D1814]/8">
          <div className="mx-auto max-w-[1320px] px-6 py-24 md:px-10 md:py-28">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.75, ease: EASE_OUT }}
              className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between"
            >
              <div>
                <p className="font-mono text-[0.75rem] uppercase tracking-[0.2em] text-[#2F6842]">
                  Five living stages
                </p>
                <h2 className="mt-3 text-[clamp(1.9rem,3.4vw,2.85rem)] font-semibold leading-[1.12] tracking-[-0.025em] text-[#1D1814]">
                  From bare soil to a full tree.
                </h2>
              </div>
              <p className="max-w-[400px] text-[0.95rem] leading-[1.6] text-[#5C5349]">
                Select any milestone below to watch your digital plot evolve from aerated red-brown
                loam to a mature neem canopy. Every 1,000 Green Points unlocks one planted tree.
              </p>
            </motion.div>

            <div className="mt-12 grid gap-8 lg:grid-cols-[1.42fr_0.58fr] lg:items-stretch">
              {/* Live custom procedural botanical canvas */}
              <div className="relative overflow-hidden rounded-2xl border border-[#1D1814]/12 bg-[#DDD8CC] min-h-[420px] sm:min-h-[500px] lg:min-h-[590px] h-full shadow-[0_18px_45px_rgba(30,22,14,0.08)]">
                <SoilToTreeCanvas points={activePoints} pulseKey={pulseKey} compact />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#1A140F]/68 via-[#1A140F]/28 to-transparent"
                />

                <div className="pointer-events-none absolute left-4 top-4 rounded-full bg-[#1A140F]/72 px-3.5 py-1.5 font-mono text-[0.72rem] tracking-[0.06em] text-[#F5F0E6]">
                  STAGE {activeStage.stage} · {activePoints} / 1,000 PTS
                </div>
                <div className="pointer-events-none absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4">
                  <div className="max-w-[360px]">
                    <p className="text-[1.05rem] font-medium text-[#F5F0E6]">
                      {activeStage.title}
                    </p>
                    <p className="mt-0.5 text-[0.83rem] leading-[1.45] text-[#F5F0E6]/78">
                      {activeStage.description}
                    </p>
                  </div>
                </div>
              </div>

              {/* Clean interactive stage selector list */}
              <div className="flex flex-col justify-between gap-2.5">
                {GROWTH_STAGES.map((st, idx) => {
                  const isActive = idx === previewIdx;
                  return (
                    <button
                      key={st.stage}
                      type="button"
                      onClick={() => handleSelectStage(idx)}
                      className={`group flex flex-1 flex-col justify-center rounded-xl border px-5 py-4 text-left transition-colors ${
                        isActive
                          ? 'border-[#1E3F2B] bg-[#1E3F2B] text-[#F5F0E6]'
                          : 'border-[#1D1814]/12 bg-[#F5F0E6]/75 text-[#1D1814] hover:border-[#1D1814]/30 hover:bg-[#F5F0E6]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={`font-mono text-[0.72rem] uppercase tracking-[0.12em] ${
                            isActive ? 'text-[#F3DFB9]' : 'text-[#5C5349]'
                          }`}
                        >
                          Stage {st.stage} · {st.rangeLabel}
                        </span>
                        <span
                          className={`h-2 w-2 rounded-full transition-colors ${
                            isActive ? 'bg-[#C46346]' : 'bg-[#1D1814]/18 group-hover:bg-[#2F6842]'
                          }`}
                        />
                      </div>
                      <p className="mt-1.5 text-[1.04rem] font-medium tracking-[-0.01em]">
                        {st.title}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: How It Works (3 clear editorial steps) */}
        <section id="how-it-works" className="paper-texture border-b border-[#1D1814]/8">
          <div className="mx-auto max-w-[1320px] px-6 py-24 md:px-10 md:py-28">
            <div className="max-w-[600px]">
              <p className="font-mono text-[0.75rem] uppercase tracking-[0.2em] text-[#5C5349]">
                How it works
              </p>
              <h2 className="mt-3 text-[clamp(1.9rem,3.4vw,2.75rem)] font-semibold leading-[1.14] tracking-[-0.025em]">
                Built for a quick kitchen scan on any phone.
              </h2>
            </div>

            <div className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
              {[
                {
                  num: '01',
                  title: 'Open the inner wrapper code',
                  body: 'Each roll or box carries one unique single-use QR printed inside the packaging, plus a legible hyphenated fallback code like E8K2-M9X4 if you prefer typing.',
                  foot: 'goearthlygreen.com/q/E8K2M9X4P1',
                },
                {
                  num: '02',
                  title: 'Verify once on WhatsApp',
                  body: 'Sign in with a 4-digit WhatsApp verification code. No passwords to forget, no SMS gateway delays, and no app store download required.',
                  foot: 'OTP delivered directly on WhatsApp',
                },
                {
                  num: '03',
                  title: 'Roll over points and claim a tree',
                  body: 'Points past 1,000 roll straight into your next tree cycle. Once allocated, dedicate your tree and receive its Tree ID, photo, and GPS coordinates.',
                  foot: '1,000 Green Points = 1 planted tree',
                },
              ].map((step, i) => (
                <motion.article
                  key={step.num}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.7, delay: i * 0.08, ease: EASE_OUT }}
                  className="flex flex-col border-t border-[#1D1814]/18 pt-6"
                >
                  <span className="font-mono text-[0.78rem] text-[#C46346]">{step.num}</span>
                  <h3 className="mt-4 text-[1.28rem] font-semibold tracking-[-0.02em] text-[#1D1814]">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-[0.94rem] leading-[1.68] text-[#5C5349]">{step.body}</p>
                  <p className="mt-auto pt-6 font-mono text-[0.76rem] text-[#1E3F2B]">{step.foot}</p>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* Section 5: Earthly Farmlands, Tamil Nadu */}
        <section id="farmlands" className="bg-[#1E3F2B] text-[#F5F0E6]">
          <div className="grid lg:grid-cols-2 lg:min-h-[660px]">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.85, ease: EASE_OUT }}
              className="relative min-h-[380px] w-full overflow-hidden bg-[#152D1E] lg:min-h-full"
            >
              <img
                src="/media/farmland-tn.jpg"
                alt="Rows of young and maturing native trees at Earthly Farmlands in Tamil Nadu"
                className="h-full w-full object-cover lg:absolute lg:inset-0"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, delay: 0.08, ease: EASE_OUT }}
              className="flex items-center px-6 py-20 md:px-12 lg:px-16 lg:py-24 xl:pl-20 xl:pr-[max(4rem,calc((100vw-1320px)/2+2.5rem))]"
            >
              <div className="max-w-[540px]">
                <p className="font-mono text-[0.75rem] uppercase tracking-[0.2em] text-[#F3DFB9]">
                  Earthly Farmlands · Tamil Nadu
                </p>
                <h2 className="mt-3 text-[clamp(1.85rem,3.1vw,2.6rem)] font-semibold leading-[1.15] tracking-[-0.025em]">
                  Real saplings planted on soil we can point to on a map.
                </h2>
                <p className="mt-5 text-[0.96rem] leading-[1.7] text-[#F5F0E6]/82">
                  Rather than generic carbon offsets, every 1,000-point milestone reserves a
                  physical native sapling — neem, guava, or pongamia — across our agroforestry
                  plots in Tamil Nadu. Field staff tag each sapling with its plot ID, log GPS
                  coordinates, and upload planting photography straight to your dashboard.
                </p>

                <dl className="mt-9 grid grid-cols-2 gap-6 border-t border-[#F5F0E6]/18 pt-7">
                  <div>
                    <dt className="font-mono text-[0.72rem] uppercase tracking-[0.12em] text-[#F5F0E6]/62">
                      Recycled LDPE roll
                    </dt>
                    <dd className="mt-1 text-[1.45rem] font-semibold tabular text-[#F3DFB9]">
                      200 pts
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[0.72rem] uppercase tracking-[0.12em] text-[#F5F0E6]/62">
                      Compostable box
                    </dt>
                    <dd className="mt-1 text-[1.45rem] font-semibold tabular text-[#F3DFB9]">
                      250 pts
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[0.72rem] uppercase tracking-[0.12em] text-[#F5F0E6]/62">
                      One real tree
                    </dt>
                    <dd className="mt-1 text-[1.45rem] font-semibold tabular">1,000 pts</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[0.72rem] uppercase tracking-[0.12em] text-[#F5F0E6]/62">
                      Site coordinates
                    </dt>
                    <dd className="mt-1 font-mono text-[0.92rem] text-[#F5F0E6]/92">
                      11.1271° N, 78.6569° E
                    </dd>
                  </div>
                </dl>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Section 6: Public Field Registry Sample */}
        <section id="registry" className="paper-texture border-b border-[#1D1814]/8">
          <div className="mx-auto max-w-[1320px] px-6 py-24 md:px-10 md:py-28">
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="font-mono text-[0.75rem] uppercase tracking-[0.2em] text-[#5C5349]">
                  Field log sample
                </p>
                <h2 className="mt-3 text-[clamp(1.85rem,3.2vw,2.65rem)] font-semibold leading-[1.14] tracking-[-0.025em]">
                  Trees documented in the ground.
                </h2>
              </div>
              <Link
                to="/dashboard"
                className="group inline-flex items-center gap-2 text-[0.92rem] font-medium text-[#1E3F2B] hover:text-[#1D1814] transition-colors"
              >
                <span>View your own tree record</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            <div className="mt-12 grid gap-7 md:grid-cols-3">
              {PUBLIC_REGISTRY_TREES.map((tree, idx) => (
                <motion.article
                  key={tree.tree_id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.7, delay: idx * 0.08, ease: EASE_OUT }}
                  className="overflow-hidden rounded-2xl border border-[#1D1814]/10 bg-[#ECE4D5]/55"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#2C2017]">
                    <img
                      src={tree.photo_url}
                      alt={`${tree.species} planted at ${tree.location_label}`}
                      className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                    />
                    <span className="absolute left-3.5 top-3.5 rounded-full bg-[#1E3F2B]/90 px-3 py-1 font-mono text-[0.68rem] uppercase tracking-[0.08em] text-[#F5F0E6]">
                      Planted
                    </span>
                  </div>
                  <div className="p-5">
                    <p className="font-mono text-[0.76rem] font-medium text-[#2F6842]">
                      {tree.tree_id}
                    </p>
                    <h3 className="mt-1.5 text-[1.12rem] font-semibold text-[#1D1814]">
                      {tree.dedication_name}
                    </h3>
                    <p className="mt-0.5 text-[0.88rem] text-[#5C5349]">{tree.species}</p>
                    <div className="mt-4 flex items-center justify-between border-t border-[#1D1814]/10 pt-3.5 text-[0.78rem]">
                      <span className="text-[#5C5349]">{tree.planted_at}</span>
                      <a
                        href={googleMapsUrl(tree.gps_lat, tree.gps_lng)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[#1E3F2B] hover:underline"
                      >
                        <MapPin className="h-3.5 w-3.5" />
                        <span>
                          {tree.gps_lat.toFixed(4)}, {tree.gps_lng.toFixed(4)}
                        </span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* Section 7: Honest Closing CTA + DPDP note */}
        <section className="bg-[#ECE4D5]">
          <div className="mx-auto max-w-[1320px] px-6 py-24 md:px-10 md:py-28">
            <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
              <div>
                <h2 className="text-[clamp(1.95rem,3.6vw,3rem)] font-semibold leading-[1.12] tracking-[-0.025em] text-[#1D1814]">
                  Have a code inside your Earthly pack?
                </h2>
                <p className="mt-4 max-w-[520px] text-[0.98rem] leading-[1.65] text-[#5C5349]">
                  Create your account in under a minute using your WhatsApp mobile number, redeem
                  your single-use code, and start growing your first native tree today.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    to="/register"
                    className="group inline-flex items-center gap-2 rounded-full bg-[#1E3F2B] px-7 py-3.5 text-[0.94rem] font-medium text-[#F5F0E6] transition-colors hover:bg-[#173222]"
                  >
                    <span>Create account &amp; register code</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                  <Link
                    to="/q/E8K2M9X4P1"
                    className="rounded-full border border-[#1D1814]/22 px-6 py-3.5 text-[0.92rem] font-medium text-[#1D1814] hover:border-[#1D1814]/50 transition-colors"
                  >
                    Preview QR scan link
                  </Link>
                </div>
              </div>

              <div className="rounded-2xl border border-[#1D1814]/12 bg-[#F5F0E6] p-6 md:p-7">
                <div className="flex items-center gap-2.5 text-[#1E3F2B]">
                  <ShieldCheck className="h-5 w-5" />
                  <p className="font-mono text-[0.74rem] uppercase tracking-[0.14em]">
                    Minimal data promise
                  </p>
                </div>
                <p className="mt-3 text-[0.9rem] leading-[1.66] text-[#5C5349]">
                  In line with India's Digital Personal Data Protection (DPDP) Act, Earthly asks
                  only for your name, a WhatsApp-active phone number for OTP and planting alerts,
                  and an optional Instagram handle. Consent timestamp and terms version are stored
                  explicitly.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
