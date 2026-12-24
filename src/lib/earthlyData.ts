import {
  ActivityEntry,
  EarthlyTree,
  EarthlyUser,
  GrowthStageMeta,
  PackType,
  QRCodeRecord,
  TERMS_VERSION,
} from '../types/earthly';

export const GROWTH_STAGES: GrowthStageMeta[] = [
  {
    stage: 0,
    minPoints: 0,
    maxPoints: 0,
    rangeLabel: '0 pts',
    title: 'Prepared Soil Bed',
    shortLabel: 'Soil',
    description: 'Aerated red-brown Tamil Nadu loam, rested and ready for the first seed.',
  },
  {
    stage: 1,
    minPoints: 1,
    maxPoints: 399,
    rangeLabel: '200-250 pts',
    title: 'Seed Sown',
    shortLabel: 'Seed',
    description: 'A native seed pressed into moist soil as the first fine roots begin to wake.',
  },
  {
    stage: 2,
    minPoints: 400,
    maxPoints: 749,
    rangeLabel: '400-600 pts',
    title: 'Young Sprout',
    shortLabel: 'Sprout',
    description: 'Two tender leaves break through damp clods toward the morning light.',
  },
  {
    stage: 3,
    minPoints: 750,
    maxPoints: 999,
    rangeLabel: '750-800 pts',
    title: 'Rooted Sapling',
    shortLabel: 'Sapling',
    description: 'A woody stem with branching foliage, deep anchoring roots, and steady shade.',
  },
  {
    stage: 4,
    minPoints: 1000,
    maxPoints: 1000,
    rangeLabel: '1,000 pts',
    title: 'Mature Tree',
    shortLabel: 'Full Tree',
    description: 'Threshold reached. A real sapling is allocated in your name at Earthly Farmlands.',
  },
];

export function computeGrowthStage(points: number): GrowthStageMeta {
  if (points >= 1000) return GROWTH_STAGES[4];
  if (points >= 750) return GROWTH_STAGES[3];
  if (points >= 400) return GROWTH_STAGES[2];
  if (points >= 1) return GROWTH_STAGES[1];
  return GROWTH_STAGES[0];
}

export interface HeroChapter {
  id: string;
  index: string;
  label: string;
  caption: string;
  imageSrc: string;
  /** Optional local or CDN MP4 clip — drops in cleanly with instant poster fallback */
  videoSrc?: string;
  motionClass: string;
  durationMs: number;
}

export const HERO_CHAPTERS: HeroChapter[] = [
  {
    id: 'soil',
    index: '01',
    label: 'The Soil',
    caption: 'Earthly Farmlands, Tamil Nadu — dawn preparation',
    imageSrc: '/media/hero-soil-seed.jpg',
    motionClass: 'hero-motion-0',
    durationMs: 5600,
  },
  {
    id: 'sprout',
    index: '02',
    label: 'First Sprout',
    caption: 'First emergence through damp red-brown loam',
    imageSrc: '/media/hero-sprout.jpg',
    motionClass: 'hero-motion-1',
    durationMs: 5600,
  },
  {
    id: 'sapling',
    index: '03',
    label: 'Planting Day',
    caption: 'Hand-planted native neem and guava saplings',
    imageSrc: '/media/hero-sapling-plant.jpg',
    motionClass: 'hero-motion-2',
    durationMs: 5600,
  },
  {
    id: 'canopy',
    index: '04',
    label: 'Living Canopy',
    caption: 'Agroforestry groves restoring local shade and soil',
    imageSrc: '/media/hero-canopy.jpg',
    motionClass: 'hero-motion-3',
    durationMs: 5600,
  },
];

export const TREE_SPECIES_POOL = [
  {
    species: 'Neem (Azadirachta indica)',
    code: 'NEEM',
    zone: 'ZONE-A',
    plot: 'Plot A — North Bund',
    photo: '/media/tree-neem.jpg',
    baseLat: 11.1271,
    baseLng: 78.6569,
  },
  {
    species: 'Guava (Psidium guajava)',
    code: 'GUAVA',
    zone: 'ZONE-B',
    plot: 'Plot B — Orchard Row',
    photo: '/media/tree-guava.jpg',
    baseLat: 11.1284,
    baseLng: 78.6582,
  },
  {
    species: 'Pongamia (Millettia pinnata)',
    code: 'PUNGAM',
    zone: 'ZONE-C',
    plot: 'Plot C — East Contour',
    photo: '/media/tree-pongamia.jpg',
    baseLat: 11.1259,
    baseLng: 78.6554,
  },
];

export const PUBLIC_REGISTRY_TREES = [
  {
    tree_id: 'ZONE-A-NEEM-0081',
    species: 'Neem (Azadirachta indica)',
    dedication_name: 'Meera Krishnan',
    location_label: 'Plot A, Earthly Farmlands, Tamil Nadu',
    gps_lat: 11.1271,
    gps_lng: 78.6569,
    planted_at: '14 Oct 2026',
    photo_url: '/media/tree-neem.jpg',
    status: 'PLANTED' as const,
  },
  {
    tree_id: 'ZONE-B-GUAVA-0042',
    species: 'Guava (Psidium guajava)',
    dedication_name: 'Arjun Patel',
    location_label: 'Plot B, Earthly Farmlands, Tamil Nadu',
    gps_lat: 11.1284,
    gps_lng: 78.6582,
    planted_at: '02 Nov 2026',
    photo_url: '/media/tree-guava.jpg',
    status: 'PLANTED' as const,
  },
  {
    tree_id: 'ZONE-C-PUNGAM-0118',
    species: 'Pongamia (Millettia pinnata)',
    dedication_name: 'In Memory of K. Sharma',
    location_label: 'Plot C, Earthly Farmlands, Tamil Nadu',
    gps_lat: 11.1259,
    gps_lng: 78.6554,
    planted_at: '29 Nov 2026',
    photo_url: '/media/tree-pongamia.jpg',
    status: 'PLANTED' as const,
  },
];

export const INITIAL_QR_CODES: QRCodeRecord[] = [
  {
    qr_token: 'E8K2M9X4P1',
    fallback_code: 'E8K2-M9X4',
    batch_id: 'BATCH-2027-C01',
    pack_type: 'COMPOSTABLE',
    points_value: 250,
    status: 'UNCLAIMED',
    redeemed_by_phone: null,
    redeemed_at: null,
  },
  {
    qr_token: 'R7N3W5Q8L2',
    fallback_code: 'R7N3-W5Q8',
    batch_id: 'BATCH-2027-L01',
    pack_type: 'LDPE',
    points_value: 200,
    status: 'UNCLAIMED',
    redeemed_by_phone: null,
    redeemed_at: null,
  },
  {
    qr_token: 'V4H9T2K6M3',
    fallback_code: 'V4H9-T2K6',
    batch_id: 'BATCH-2027-C01',
    pack_type: 'COMPOSTABLE',
    points_value: 250,
    status: 'UNCLAIMED',
    redeemed_by_phone: null,
    redeemed_at: null,
  },
  {
    qr_token: 'P9J4C7Y2X8',
    fallback_code: 'P9J4-C7Y2',
    batch_id: 'BATCH-2027-L02',
    pack_type: 'LDPE',
    points_value: 200,
    status: 'UNCLAIMED',
    redeemed_by_phone: null,
    redeemed_at: null,
  },
  {
    qr_token: 'D6M3Z8B5K4',
    fallback_code: 'D6M3-Z8B5',
    batch_id: 'BATCH-2027-C02',
    pack_type: 'COMPOSTABLE',
    points_value: 250,
    status: 'UNCLAIMED',
    redeemed_by_phone: null,
    redeemed_at: null,
  },
];

export const SEED_DEMO_USER: EarthlyUser = {
  phone_number: '+919876543210',
  full_name: 'Arjun Patel',
  instagram_id: '@arjun_greens',
  current_points: 450,
  lifetime_points: 1450,
  trees_earned_count: 1,
  whatsapp_consent: true,
  consent_timestamp: '2026-11-04T09:15:22.000Z',
  terms_version: TERMS_VERSION,
};

export const SEED_DEMO_TREES: EarthlyTree[] = [
  {
    tree_id: 'ZONE-A-NEEM-0081',
    phone_number: '+919876543210',
    species: 'Neem (Azadirachta indica)',
    plot_zone: 'Plot A — North Bund',
    dedication_name: 'In Memory of K. Sharma',
    instagram_id: '@arjun_greens',
    status: 'PLANTED',
    gps_lat: 11.1271,
    gps_lng: 78.6569,
    location_label: 'Earthly Farmlands, Tamil Nadu',
    photo_url: '/media/tree-neem.jpg',
    allocated_at: '2026-10-20T06:30:00.000Z',
    planted_at: '2026-11-02T07:45:00.000Z',
  },
];

export const SEED_PENDING_ADMIN_TREES: EarthlyTree[] = [
  {
    tree_id: 'ZONE-B-GUAVA-0042',
    phone_number: '+919840112233',
    species: 'Guava (Psidium guajava)',
    plot_zone: 'Plot B — Orchard Row',
    dedication_name: 'Priya & Karthik',
    instagram_id: '@priyakarthik',
    status: 'PENDING_PLANTING',
    gps_lat: 11.1284,
    gps_lng: 78.6582,
    location_label: 'Earthly Farmlands, Tamil Nadu',
    photo_url: '/media/tree-guava.jpg',
    allocated_at: '2026-12-18T11:20:00.000Z',
    planted_at: null,
  },
  {
    tree_id: 'ZONE-C-PUNGAM-0124',
    phone_number: '+919900445566',
    species: 'Pongamia (Millettia pinnata)',
    plot_zone: 'Plot C — East Contour',
    dedication_name: 'For Ananya Rao',
    instagram_id: null,
    status: 'PENDING_PLANTING',
    gps_lat: 11.1259,
    gps_lng: 78.6554,
    location_label: 'Earthly Farmlands, Tamil Nadu',
    photo_url: '/media/tree-pongamia.jpg',
    allocated_at: '2026-12-21T08:10:00.000Z',
    planted_at: null,
  },
];

export const SEED_ACTIVITY: ActivityEntry[] = [
  {
    id: 'act-1',
    timestamp: '2026-12-19T14:22:00.000Z',
    label: 'Compostable pack redeemed',
    detail: 'Code H3W7-N2M9 · Batch BATCH-2026-C09',
    points_delta: 250,
    kind: 'scan',
  },
  {
    id: 'act-2',
    timestamp: '2026-12-08T10:05:00.000Z',
    label: 'Recycled LDPE roll redeemed',
    detail: 'Code Q8K4-V5T2 · Batch BATCH-2026-L04',
    points_delta: 200,
    kind: 'scan',
  },
  {
    id: 'act-3',
    timestamp: '2026-11-02T07:45:00.000Z',
    label: 'Tree #1 verified as planted',
    detail: 'ZONE-A-NEEM-0081 · 11.1271° N, 78.6569° E',
    points_delta: 0,
    kind: 'planted',
  },
  {
    id: 'act-4',
    timestamp: '2026-10-20T06:30:00.000Z',
    label: '1,000-point milestone reached',
    detail: 'Tree allocation reserved in Tamil Nadu',
    points_delta: 0,
    kind: 'milestone',
  },
];

/** Exact algorithm from PDF Section 6.2 — excludes ambiguous 0, O, I, 1 */
const UNAMBIGUOUS_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateSecureToken(length = 10): string {
  const bytes = new Uint8Array(length);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  let out = '';
  for (let i = 0; i < length; i++) {
    out += UNAMBIGUOUS_ALPHABET[bytes[i] % UNAMBIGUOUS_ALPHABET.length];
  }
  return out;
}

export function formatFallbackCode(token: string): string {
  const clean = token.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (clean.length >= 8) {
    return `${clean.slice(0, 4)}-${clean.slice(4, 8)}`;
  }
  return clean;
}

export function createBatchRecord(packType: PackType, batchId: string): QRCodeRecord {
  const token = generateSecureToken(10);
  return {
    qr_token: token,
    fallback_code: formatFallbackCode(token),
    batch_id: batchId,
    pack_type: packType,
    points_value: packType === 'COMPOSTABLE' ? 250 : 200,
    status: 'UNCLAIMED',
    redeemed_by_phone: null,
    redeemed_at: null,
  };
}

export function buildTreeAllocation(
  ownerPhone: string,
  dedicationName: string,
  instagramId: string | null,
  sequenceIndex: number
): EarthlyTree {
  const pick = TREE_SPECIES_POOL[sequenceIndex % TREE_SPECIES_POOL.length];
  const serial = String(42 + sequenceIndex * 7).padStart(4, '0');
  const jitterLat = Number((pick.baseLat + ((sequenceIndex * 13) % 9) * 0.0003).toFixed(4));
  const jitterLng = Number((pick.baseLng + ((sequenceIndex * 17) % 9) * 0.0003).toFixed(4));

  return {
    tree_id: `${pick.zone}-${pick.code}-${serial}`,
    phone_number: ownerPhone,
    species: pick.species,
    plot_zone: pick.plot,
    dedication_name: dedicationName,
    instagram_id: instagramId,
    status: 'PENDING_PLANTING',
    gps_lat: jitterLat,
    gps_lng: jitterLng,
    location_label: 'Earthly Farmlands, Tamil Nadu',
    photo_url: pick.photo,
    allocated_at: new Date().toISOString(),
    planted_at: null,
  };
}

export function normalizeIndianPhone(input: string): string {
  const digits = input.replace(/\D/g, '');
  if (digits.startsWith('91') && digits.length === 12) return `+${digits}`;
  if (digits.length === 10) return `+91${digits}`;
  return digits ? `+${digits}` : '';
}

export function formatShortDate(iso: string | null): string {
  if (!iso) return 'Scheduled';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function googleMapsUrl(lat: number | null, lng: number | null): string {
  if (lat === null || lng === null) return 'https://www.google.com/maps?q=11.1271,78.6569';
  return `https://www.google.com/maps?q=${lat},${lng}`;
}
