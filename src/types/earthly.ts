export type TreeStatus = 'PENDING_PLANTING' | 'PLANTED';

export type PackType = 'LDPE' | 'COMPOSTABLE';

export interface QRCodeRecord {
  qr_token: string;
  fallback_code: string;
  batch_id: string;
  pack_type: PackType;
  points_value: number;
  status: 'UNCLAIMED' | 'REDEEMED';
  redeemed_by_phone: string | null;
  redeemed_at: string | null;
}

export interface EarthlyUser {
  phone_number: string; // E.164 format e.g. +919876543210
  full_name: string;
  instagram_id: string | null;
  current_points: number; // Progress inside current 1000-pt cycle (lifetime % 1000)
  lifetime_points: number;
  trees_earned_count: number;
  whatsapp_consent: boolean;
  consent_timestamp: string; // ISO8601 UTC
  terms_version: string; // e.g. v1.0_2027
}

export interface EarthlyTree {
  tree_id: string; // e.g. ZONE-A-NEEM-0081
  phone_number: string;
  species: string;
  plot_zone: string;
  dedication_name: string;
  instagram_id: string | null;
  status: TreeStatus;
  gps_lat: number | null;
  gps_lng: number | null;
  location_label: string;
  photo_url: string;
  allocated_at: string; // ISO8601
  planted_at: string | null; // ISO8601
}

export interface ActivityEntry {
  id: string;
  timestamp: string;
  label: string;
  detail: string;
  points_delta: number;
  kind: 'scan' | 'milestone' | 'planted' | 'account';
}

export interface GrowthStageMeta {
  stage: 0 | 1 | 2 | 3 | 4;
  minPoints: number;
  maxPoints: number;
  rangeLabel: string;
  title: string;
  shortLabel: string;
  description: string;
}

export const TERMS_VERSION = 'v1.0_2027';
export const POINTS_PER_TREE = 1000;
