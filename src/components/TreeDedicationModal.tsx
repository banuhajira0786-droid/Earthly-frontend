import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MapPin, X } from 'lucide-react';
import { EarthlyTree } from '../types/earthly';
import { googleMapsUrl } from '../lib/earthlyData';
import { useModalScrollLock } from '../hooks/useModalScrollLock';

interface TreeDedicationModalProps {
  tree: EarthlyTree | null;
  userFirstName: string;
  onClose: () => void;
  onSave: (treeId: string, dedicationName: string, instagramId: string | null) => void;
}

export function TreeDedicationModal({
  tree,
  userFirstName,
  onClose,
  onSave,
}: TreeDedicationModalProps) {
  const [dedication, setDedication] = useState('');
  const [instagram, setInstagram] = useState('');

  useModalScrollLock(Boolean(tree));

  useEffect(() => {
    if (tree) {
      setDedication(tree.dedication_name);
      setInstagram(tree.instagram_id ?? '');
    }
  }, [tree]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!tree) return;
    onSave(tree.tree_id, dedication, instagram || null);
    onClose();
  };

  return (
    <AnimatePresence>
      {tree && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto overscroll-contain bg-[#1A140F]/68 p-3 sm:items-center sm:p-6 backdrop-blur-[2px]"
          data-lenis-prevent
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="tree-unlocked-title"
            data-lenis-prevent
            className="relative my-auto flex w-full max-w-[680px] max-h-[calc(100dvh-1.5rem)] sm:max-h-[90dvh] flex-col overflow-hidden rounded-2xl bg-[#F5F0E6] shadow-[0_28px_80px_rgba(14,10,6,0.4)]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="absolute right-3 top-3 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#1A140F]/65 text-[#F5F0E6] hover:bg-[#1A140F]/85 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            <form
              onSubmit={handleSubmit}
              className="flex min-h-0 flex-1 flex-col md:grid md:grid-cols-[0.95fr_1.05fr] md:overflow-hidden"
            >
              {/* Scrollable content area on mobile; split columns on desktop */}
              <div
                className="flex-1 min-h-0 overflow-y-auto overscroll-contain md:contents"
                data-lenis-prevent
              >
                {/* Real photograph + assigned Tree ID & coordinates */}
                <div className="relative flex shrink-0 flex-col justify-between bg-[#1A140F] text-[#F5F0E6]">
                  <img
                    src={tree.photo_url}
                    alt={tree.species}
                    className="h-36 w-full object-cover sm:h-48 md:h-full md:absolute md:inset-0"
                  />
                  <div className="hidden md:block absolute inset-0 bg-gradient-to-t from-[#1A140F]/88 via-[#1A140F]/25 to-[#1A140F]/40" />

                  <div className="relative z-10 p-4 sm:p-5 md:mt-auto">
                    <span className="inline-block rounded-full bg-[#C46346] px-3 py-1 text-[0.7rem] font-mono uppercase tracking-[0.1em] text-[#F5F0E6]">
                      1,000 pts milestone
                    </span>
                    <p className="mt-2 font-mono text-[0.92rem] font-medium tracking-[0.04em] text-[#F5F0E6]">
                      {tree.tree_id}
                    </p>
                    <p className="mt-0.5 text-[0.84rem] text-[#F5F0E6]/82">{tree.species}</p>
                    <a
                      href={googleMapsUrl(tree.gps_lat, tree.gps_lng)}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 text-[0.78rem] font-mono text-[#F3DFB9] hover:underline"
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      {tree.gps_lat?.toFixed(4)}° N, {tree.gps_lng?.toFixed(4)}° E
                    </a>
                  </div>
                </div>

                {/* Dedication inscription form */}
                <div
                  className="flex flex-1 flex-col p-5 sm:p-6 md:overflow-y-auto md:overscroll-contain md:p-8"
                  data-lenis-prevent
                >
                  <p className="font-mono text-[0.72rem] uppercase tracking-[0.18em] text-[#2F6842]">
                    Tree allocated
                  </p>
                  <h2
                    id="tree-unlocked-title"
                    className="mt-1.5 text-[1.48rem] sm:text-[1.68rem] font-semibold leading-[1.15] tracking-[-0.025em] text-[#1D1814]"
                  >
                    Congratulations, {userFirstName}.
                  </h2>
                  <p className="mt-2 text-[0.88rem] sm:text-[0.92rem] leading-[1.55] text-[#5C5349]">
                    You have earned a single real tree at {tree.location_label}. It is now stored
                    in your dashboard while our field team prepares planting.
                  </p>

                  <div className="mt-4 space-y-4">
                    <div>
                      <label
                        htmlFor="dedication-input"
                        className="block text-[0.8rem] font-medium text-[#1D1814]"
                      >
                        Dedication inscription
                      </label>
                      <input
                        id="dedication-input"
                        type="text"
                        value={dedication}
                        onChange={(e) => setDedication(e.target.value)}
                        required
                        maxLength={80}
                        placeholder="e.g. In Memory of K. Sharma"
                        className="mt-1.5 w-full rounded-lg border border-[#1D1814]/18 bg-white/80 px-3.5 py-2.5 text-[0.92rem] text-[#1D1814] placeholder:text-[#8E8377] focus:border-[#1E3F2B]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="ig-input"
                        className="block text-[0.8rem] font-medium text-[#1D1814]"
                      >
                        Instagram handle <span className="font-normal text-[#7A7065]">(optional)</span>
                      </label>
                      <input
                        id="ig-input"
                        type="text"
                        value={instagram}
                        onChange={(e) => setInstagram(e.target.value)}
                        maxLength={40}
                        placeholder="@yourhandle"
                        className="mt-1.5 w-full rounded-lg border border-[#1D1814]/18 bg-white/80 px-3.5 py-2.5 text-[0.92rem] text-[#1D1814] placeholder:text-[#8E8377] focus:border-[#1E3F2B]"
                      />
                      <p className="mt-1 text-[0.76rem] text-[#7A7065]">
                        Used only for optional tagging in Earthly Hall of Fame updates.
                      </p>
                    </div>
                  </div>

                  {/* Desktop inline buttons */}
                  <div className="mt-6 hidden md:flex items-center gap-3">
                    <button
                      type="submit"
                      className="flex-1 rounded-full bg-[#1E3F2B] px-5 py-3 text-[0.9rem] font-medium text-[#F5F0E6] transition-colors hover:bg-[#173222]"
                    >
                      Save to My Trees
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="rounded-full border border-[#1D1814]/18 px-4 py-3 text-[0.88rem] font-medium text-[#4A4138] hover:border-[#1D1814]/40 transition-colors"
                    >
                      Later
                    </button>
                  </div>
                </div>
              </div>

              {/* Pinned mobile action footer — always visible and clickable on 320px+ screens */}
              <div className="flex shrink-0 items-center gap-3 border-t border-[#1D1814]/10 bg-[#F5F0E6] px-4 py-3 sm:px-6 md:hidden">
                <button
                  type="submit"
                  className="flex-1 rounded-full bg-[#1E3F2B] px-5 py-3 text-[0.9rem] font-medium text-[#F5F0E6] transition-colors hover:bg-[#173222]"
                >
                  Save to My Trees
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-[#1D1814]/18 px-4 py-3 text-[0.88rem] font-medium text-[#4A4138] hover:border-[#1D1814]/40 transition-colors"
                >
                  Later
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
