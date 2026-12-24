import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, ExternalLink, MapPin, Sprout, X } from 'lucide-react';
import { EarthlyTree } from '../types/earthly';
import { formatShortDate, googleMapsUrl } from '../lib/earthlyData';
import { useModalScrollLock } from '../hooks/useModalScrollLock';

interface TreeDetailDrawerProps {
  tree: EarthlyTree | null;
  onClose: () => void;
}

export function TreeDetailDrawer({ tree, onClose }: TreeDetailDrawerProps) {
  useModalScrollLock(Boolean(tree));

  return (
    <AnimatePresence>
      {tree && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex justify-end bg-[#1A140F]/55 backdrop-blur-[2px]"
          data-lenis-prevent
          onClick={onClose}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            aria-label="Tree field record"
            data-lenis-prevent
            className="flex h-full w-full max-w-[460px] flex-col overflow-y-auto overscroll-contain bg-[#F5F0E6] shadow-[-20px_0_60px_rgba(20,14,10,0.25)]"
          >
            <div className="relative h-64 w-full shrink-0 overflow-hidden bg-[#1A140F]">
              <img src={tree.photo_url} alt={tree.species} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1A140F]/75 via-transparent to-[#1A140F]/30" />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close field record"
                className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#1A140F]/55 text-[#F5F0E6] hover:bg-[#1A140F]/80 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3">
                <div>
                  <span
                    className={`inline-block rounded-full px-3 py-0.5 text-[0.7rem] font-mono uppercase tracking-[0.08em] ${
                      tree.status === 'PLANTED'
                        ? 'bg-[#2F6842] text-[#F5F0E6]'
                        : 'bg-[#C46346] text-[#F5F0E6]'
                    }`}
                  >
                    {tree.status === 'PLANTED' ? 'Planted' : 'Pending planting'}
                  </span>
                  <p className="mt-2 font-mono text-[1rem] font-medium tracking-[0.04em] text-[#F5F0E6]">
                    {tree.tree_id}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex-1 p-6 md:p-7">
              <p className="font-mono text-[0.72rem] uppercase tracking-[0.16em] text-[#5C5349]">
                Earthly Field Record
              </p>
              <h2 className="mt-1.5 text-[1.45rem] font-semibold tracking-[-0.02em] text-[#1D1814]">
                {tree.dedication_name}
              </h2>
              <p className="mt-1 text-[0.94rem] text-[#5C5349]">{tree.species}</p>

              <dl className="mt-6 divide-y divide-[#1D1814]/10 border-y border-[#1D1814]/10 text-[0.9rem]">
                <div className="flex items-center justify-between py-3.5 gap-4">
                  <dt className="text-[#5C5349]">Plot &amp; site</dt>
                  <dd className="text-right font-medium text-[#1D1814]">{tree.plot_zone}</dd>
                </div>
                <div className="flex items-center justify-between py-3.5 gap-4">
                  <dt className="text-[#5C5349]">Location</dt>
                  <dd className="text-right font-medium text-[#1D1814]">{tree.location_label}</dd>
                </div>
                <div className="flex items-center justify-between py-3.5 gap-4">
                  <dt className="inline-flex items-center gap-1.5 text-[#5C5349]">
                    <MapPin className="h-3.5 w-3.5" />
                    GPS coordinates
                  </dt>
                  <dd className="font-mono text-[0.83rem] text-[#1D1814]">
                    {tree.gps_lat?.toFixed(4)}° N, {tree.gps_lng?.toFixed(4)}° E
                  </dd>
                </div>
                <div className="flex items-center justify-between py-3.5 gap-4">
                  <dt className="inline-flex items-center gap-1.5 text-[#5C5349]">
                    <Calendar className="h-3.5 w-3.5" />
                    Allocated
                  </dt>
                  <dd className="font-medium text-[#1D1814]">{formatShortDate(tree.allocated_at)}</dd>
                </div>
                <div className="flex items-center justify-between py-3.5 gap-4">
                  <dt className="inline-flex items-center gap-1.5 text-[#5C5349]">
                    <Sprout className="h-3.5 w-3.5" />
                    Planted on
                  </dt>
                  <dd className="font-medium text-[#1D1814]">
                    {tree.planted_at ? formatShortDate(tree.planted_at) : 'Scheduled with field team'}
                  </dd>
                </div>
                {tree.instagram_id && (
                  <div className="flex items-center justify-between py-3.5 gap-4">
                    <dt className="text-[#5C5349]">Hall of Fame handle</dt>
                    <dd className="font-mono text-[0.85rem] text-[#1E3F2B]">{tree.instagram_id}</dd>
                  </div>
                )}
              </dl>

              <a
                href={googleMapsUrl(tree.gps_lat, tree.gps_lng)}
                target="_blank"
                rel="noreferrer"
                className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1E3F2B] px-5 py-3 text-[0.9rem] font-medium text-[#F5F0E6] transition-colors hover:bg-[#173222]"
              >
                <span>Open coordinates in Google Maps</span>
                <ExternalLink className="h-4 w-4" />
              </a>

              <p className="mt-4 text-[0.8rem] leading-[1.55] text-[#6B6155]">
                Every tree allocation carries a unique plot ID recorded on Earthly Farmlands.
                Photographic updates are uploaded directly after field verification.
              </p>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
