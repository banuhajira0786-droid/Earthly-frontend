import { useState, type FormEvent } from 'react';
import { CheckCircle2, Download, Lock, MapPin, QrCode, Sprout } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { useEarthly } from '../context/EarthlyContext';
import { formatShortDate } from '../lib/earthlyData';
import { EarthlyTree, PackType } from '../types/earthly';

const PHOTO_OPTIONS = [
  { label: 'Neem Sapling (Plot A)', url: '/media/tree-neem.jpg' },
  { label: 'Guava Sapling (Plot B)', url: '/media/tree-guava.jpg' },
  { label: 'Pongamia Sapling (Plot C)', url: '/media/tree-pongamia.jpg' },
];

export function AdminPortalPage() {
  const [unlocked, setUnlocked] = useState(false);
  const [passkey, setPasskey] = useState('');
  const [packType, setPackType] = useState<PackType>('COMPOSTABLE');
  const [batchId, setBatchId] = useState('BATCH-2027-03');
  const [batchCount, setBatchCount] = useState(10);
  const [lastBatchCsvCount, setLastBatchCsvCount] = useState<number | null>(null);
  const [selectedTree, setSelectedTree] = useState<EarthlyTree | null>(null);
  const [assignId, setAssignId] = useState('');
  const [lat, setLat] = useState('11.1284');
  const [lng, setLng] = useState('78.6582');
  const [photoUrl, setPhotoUrl] = useState(PHOTO_OPTIONS[0].url);
  const [notice, setNotice] = useState<string | null>(null);

  const { allTrees, qrCodes, generateQrBatch, markTreePlanted } = useEarthly();

  const pendingTrees = allTrees.filter((t) => t.status === 'PENDING_PLANTING');
  const plantedTrees = allTrees.filter((t) => t.status === 'PLANTED');

  const handleUnlock = (e: FormEvent) => {
    e.preventDefault();
    setUnlocked(true);
  };

  const handleGenerateAndDownload = (e: FormEvent) => {
    e.preventDefault();
    const generated = generateQrBatch(packType, batchCount, batchId.trim() || 'BATCH-2027');
    setLastBatchCsvCount(generated.length);

    const header = 'token,full_url,fallback_code,batch_id,pack_type,points_value\n';
    const rows = generated
      .map(
        (r) =>
          `${r.qr_token},https://goearthlygreen.com/q/${r.qr_token},${r.fallback_code},${r.batch_id},${r.pack_type},${r.points_value}`
      )
      .join('\n');

    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${batchId.trim() || 'earthly-qr'}-${packType.toLowerCase()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setNotice(`Generated ${generated.length} unambiguous single-use QR codes and downloaded CSV.`);
  };

  const handleOpenFulfillment = (tree: EarthlyTree) => {
    setSelectedTree(tree);
    setAssignId(tree.tree_id);
    setLat(String(tree.gps_lat ?? 11.1271));
    setLng(String(tree.gps_lng ?? 78.6569));
    setPhotoUrl(tree.photo_url);
  };

  const handleConfirmPlant = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedTree) return;
    markTreePlanted(selectedTree.tree_id, {
      assignedTreeId: assignId,
      gps_lat: Number.parseFloat(lat) || 11.1271,
      gps_lng: Number.parseFloat(lng) || 78.6569,
      photo_url: photoUrl,
    });
    setNotice(
      `Tree ${assignId.toUpperCase()} marked as PLANTED. Customer dashboard record updated.`
    );
    setSelectedTree(null);
  };

  if (!unlocked) {
    return (
      <div className="min-h-screen flex flex-col bg-mist">
        <Navbar />
        <main className="flex-1 flex items-center justify-center px-6 py-20">
          <form
            onSubmit={handleUnlock}
            className="w-full max-w-[440px] leaf-panel border border-ink/12 bg-dew/60 p-8"
          >
            <div className="flex items-center gap-2 text-neem">
              <Lock className="h-4.5 w-4.5" />
              <span className="eyebrow">
                Internal Operations
              </span>
            </div>
            <h1 className="mt-3 text-[1.65rem] font-semibold tracking-[-0.02em] text-ink">
              Earthly /admin portal
            </h1>
            <p className="mt-2 text-[0.9rem] leading-[1.6] text-ink-soft">
              Protected workspace for QR token CSV batches and field planting verification. In this
              frontend preview, submit to inspect the interface.
            </p>
            <label htmlFor="admin-pass" className="mt-5 block text-[0.82rem] font-medium text-ink">
              Operator passphrase
            </label>
            <input
              id="admin-pass"
              type="password"
              value={passkey}
              onChange={(e) => setPasskey(e.target.value)}
              placeholder="Preview access (any value)"
              className="mt-1.5 w-full rounded-lg border border-ink/18 bg-white px-4 py-2.5 text-[0.92rem] focus:border-neem"
            />
            <button
              type="submit"
              className="mt-5 w-full btn-leaf bg-neem px-5 py-3 text-[0.92rem] font-medium text-mist hover:bg-neem-deep transition-colors"
            >
              Open operations preview
            </button>
          </form>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-mist">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-[1360px] px-5 py-10 sm:px-8 lg:px-10 md:py-12">
        <div className="flex flex-col gap-4 border-b border-ink/12 pb-7 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow text-laterite">
              Internal Operations (/admin)
            </p>
            <h1 className="mt-1.5 text-[2rem] font-semibold tracking-[-0.025em] text-ink">
              QR Batches &amp; Planting Fulfillment
            </h1>
          </div>
          <div className="flex gap-6 font-mono text-[0.8rem] text-ink-soft">
            <span>{qrCodes.filter((q) => q.status === 'UNCLAIMED').length} unclaimed QR</span>
            <span>{pendingTrees.length} pending planting</span>
            <span>{plantedTrees.length} planted</span>
          </div>
        </div>

        {notice && (
          <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-leaf/28 bg-shootwash/65 px-4 py-3 text-[0.88rem] text-neem">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        <div className="mt-8 grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          {/* QR Batch CSV Generator */}
          <section className="leaf-panel border border-ink/12 bg-dew/55 p-6">
            <div className="flex items-center gap-2 text-neem">
              <QrCode className="h-4.5 w-4.5" />
              <h2 className="text-[1.1rem] font-semibold text-ink">
                Generate QR CSV batch
              </h2>
            </div>
            <p className="mt-2 text-[0.86rem] leading-[1.55] text-ink-soft">
              Generates unambiguous 10-character tokens (excluding 0, O, I, 1) with hyphenated
              fallback codes for variable data printing.
            </p>

            <form onSubmit={handleGenerateAndDownload} className="mt-5 space-y-4">
              <div>
                <label className="block text-[0.82rem] font-medium text-ink">
                  Batch identifier
                </label>
                <input
                  type="text"
                  value={batchId}
                  onChange={(e) => setBatchId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-ink/18 bg-white px-3.5 py-2.5 font-mono text-[0.88rem]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[0.82rem] font-medium text-ink">
                    Pack line
                  </label>
                  <select
                    value={packType}
                    onChange={(e) => setPackType(e.target.value as PackType)}
                    className="mt-1 w-full rounded-lg border border-ink/18 bg-white px-3 py-2.5 text-[0.88rem]"
                  >
                    <option value="COMPOSTABLE">Compostable (250 pts)</option>
                    <option value="LDPE">Recycled LDPE (200 pts)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[0.82rem] font-medium text-ink">
                    Label count
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={batchCount}
                    onChange={(e) => setBatchCount(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-ink/18 bg-white px-3.5 py-2.5 font-mono text-[0.88rem]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 btn-leaf bg-neem px-5 py-3 text-[0.9rem] font-medium text-mist hover:bg-neem-deep transition-colors"
              >
                <Download className="h-4 w-4" />
                <span>Generate &amp; export printer CSV</span>
              </button>

              {lastBatchCsvCount !== null && (
                <p className="font-mono text-[0.76rem] text-leaf">
                  Last export: {lastBatchCsvCount} records staged into browser ledger.
                </p>
              )}
            </form>
          </section>

          {/* Pending Planting Queue */}
          <section className="leaf-panel border border-ink/12 bg-mist p-6">
            <div className="flex items-center gap-2 text-laterite">
              <Sprout className="h-4.5 w-4.5" />
              <h2 className="text-[1.1rem] font-semibold text-ink">
                Pending planting queue
              </h2>
            </div>

            {pendingTrees.length === 0 ? (
              <p className="mt-5 text-[0.92rem] text-ink-soft">
                No trees awaiting field verification.
              </p>
            ) : (
              <ul className="mt-5 divide-y divide-ink/10 border-t border-ink/10">
                {pendingTrees.map((t) => (
                  <li
                    key={t.tree_id}
                    className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="font-mono text-[0.78rem] font-medium text-laterite">
                        {t.tree_id}
                      </p>
                      <p className="text-[0.98rem] font-semibold text-ink">
                        {t.dedication_name}
                      </p>
                      <p className="text-[0.82rem] text-ink-soft">
                        {t.species} · Allocated {formatShortDate(t.allocated_at)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleOpenFulfillment(t)}
                      className="inline-flex items-center justify-center gap-1.5 btn-leaf border border-neem px-4 py-2 text-[0.84rem] font-medium text-neem hover:bg-neem hover:text-mist transition-colors"
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      <span>Upload GPS &amp; mark planted</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {selectedTree && (
              <form
                onSubmit={handleConfirmPlant}
                className="mt-6 rounded-xl border border-neem/30 bg-dew/65 p-5 space-y-4"
              >
                <p className="eyebrow text-neem">
                  Confirm planting · {selectedTree.dedication_name}
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-[0.78rem] font-medium text-ink">
                      Physical Tree ID
                    </label>
                    <input
                      type="text"
                      value={assignId}
                      onChange={(e) => setAssignId(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-ink/18 bg-white px-3 py-2 font-mono text-[0.82rem]"
                    />
                  </div>
                  <div>
                    <label className="block text-[0.78rem] font-medium text-ink">
                      Latitude
                    </label>
                    <input
                      type="text"
                      value={lat}
                      onChange={(e) => setLat(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-ink/18 bg-white px-3 py-2 font-mono text-[0.82rem]"
                    />
                  </div>
                  <div>
                    <label className="block text-[0.78rem] font-medium text-ink">
                      Longitude
                    </label>
                    <input
                      type="text"
                      value={lng}
                      onChange={(e) => setLng(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-ink/18 bg-white px-3 py-2 font-mono text-[0.82rem]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[0.78rem] font-medium text-ink">
                    Verified field photograph (S3 asset preview)
                  </label>
                  <select
                    value={photoUrl}
                    onChange={(e) => setPhotoUrl(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-ink/18 bg-white px-3 py-2 text-[0.86rem]"
                  >
                    {PHOTO_OPTIONS.map((opt) => (
                      <option key={opt.url} value={opt.url}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="btn-leaf bg-neem px-5 py-2.5 text-[0.88rem] font-medium text-mist hover:bg-neem-deep"
                  >
                    Mark as PLANTED
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedTree(null)}
                    className="btn-leaf border border-ink/20 px-4 py-2.5 text-[0.86rem] text-ink-soft"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
