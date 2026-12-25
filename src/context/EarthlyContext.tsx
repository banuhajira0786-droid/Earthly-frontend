import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  ActivityEntry,
  EarthlyTree,
  EarthlyUser,
  POINTS_PER_TREE,
  PackType,
  QRCodeRecord,
  TERMS_VERSION,
} from '../types/earthly';
import {
  INITIAL_QR_CODES,
  SEED_ACTIVITY,
  SEED_DEMO_TREES,
  SEED_DEMO_USER,
  SEED_PENDING_ADMIN_TREES,
  buildTreeAllocation,
  createBatchRecord,
  normalizeIndianPhone,
} from '../lib/earthlyData';

const STORAGE_KEY = 'earthly_mvp_state_v1';
const PENDING_QR_SESSION_KEY = 'earthly_pending_qr_token';

interface PersistedState {
  user: EarthlyUser | null;
  usersByPhone: Record<string, EarthlyUser>;
  qrCodes: QRCodeRecord[];
  trees: EarthlyTree[];
  activity: ActivityEntry[];
  otpRequests: Record<string, number[]>; // timestamps for rate limiting (3 / 15 min)
  demoOtpCode: string;
}

function getInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed && Array.isArray(parsed.qrCodes) && Array.isArray(parsed.trees)) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupted storage
  }
  return {
    user: null,
    usersByPhone: {
      [SEED_DEMO_USER.phone_number]: SEED_DEMO_USER,
    },
    qrCodes: INITIAL_QR_CODES,
    trees: [...SEED_DEMO_TREES, ...SEED_PENDING_ADMIN_TREES],
    activity: SEED_ACTIVITY,
    otpRequests: {},
    demoOtpCode: '4819',
  };
}

export interface RedeemResult {
  ok: boolean;
  status: 200 | 404 | 409 | 401;
  message: string;
  pointsAdded?: number;
  unlockedTrees?: EarthlyTree[];
  newCurrentPoints?: number;
}

interface RequestOtpResult {
  ok: boolean;
  message: string;
  otpPreview?: string;
  remainingAttempts: number;
}

interface VerifyOtpPayload {
  phoneRaw: string;
  otp: string;
  fullName?: string;
  instagramId?: string;
  consent?: boolean;
  mode: 'register' | 'login';
}

interface UpdateProfilePayload {
  fullName: string;
  instagramId: string;
  phoneRaw: string;
  phoneVerifiedOtp?: string;
}

interface UpdateProfileResult {
  ok: boolean;
  message: string;
  phoneChanged?: boolean;
}

interface EarthlyContextValue {
  user: EarthlyUser | null;
  userTrees: EarthlyTree[];
  allTrees: EarthlyTree[];
  qrCodes: QRCodeRecord[];
  activity: ActivityEntry[];
  pendingQrToken: string | null;
  newlyUnlockedTree: EarthlyTree | null;
  clearNewlyUnlockedTree: () => void;
  setPendingQrToken: (token: string | null) => void;
  requestOtp: (phoneRaw: string) => RequestOtpResult;
  verifyProfileOtp: (phoneRaw: string, otp: string) => { ok: boolean; message: string };
  updateProfile: (payload: UpdateProfilePayload) => UpdateProfileResult;
  verifyOtpAndSignIn: (payload: VerifyOtpPayload) => { ok: boolean; message: string; redeemedResult?: RedeemResult };
  signInDemoAccount: () => void;
  signOut: () => void;
  redeemQrToken: (rawInput: string) => RedeemResult;
  simulatePackPoints: (packType: PackType) => RedeemResult;
  simulateFullTreeUnlock: () => RedeemResult;
  resetCurrentCyclePreview: () => void;
  updateTreeDedication: (treeId: string, dedicationName: string, instagramId: string | null) => void;
  generateQrBatch: (packType: PackType, count: number, batchId: string) => QRCodeRecord[];
  markTreePlanted: (treeId: string, payload: { gps_lat: number; gps_lng: number; photo_url: string; assignedTreeId?: string }) => void;
}

const EarthlyContext = createContext<EarthlyContextValue | null>(null);

export function EarthlyProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(getInitialState);
  const [pendingQrToken, setPendingQrTokenState] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem(PENDING_QR_SESSION_KEY);
    } catch {
      return null;
    }
  });
  const [newlyUnlockedTree, setNewlyUnlockedTree] = useState<EarthlyTree | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const setPendingQrToken = useCallback((token: string | null) => {
    setPendingQrTokenState(token);
    try {
      if (token) {
        sessionStorage.setItem(PENDING_QR_SESSION_KEY, token);
      } else {
        sessionStorage.removeItem(PENDING_QR_SESSION_KEY);
      }
    } catch {
      // ignore sessionStorage errors
    }
  }, []);

  const clearNewlyUnlockedTree = useCallback(() => {
    setNewlyUnlockedTree(null);
  }, []);

  const requestOtp = useCallback(
    (phoneRaw: string): RequestOtpResult => {
      const phone = normalizeIndianPhone(phoneRaw);
      if (!/^\+91\d{10}$/.test(phone)) {
        return {
          ok: false,
          message: 'Please enter a valid 10-digit Indian WhatsApp mobile number.',
          remainingAttempts: 3,
        };
      }

      const now = Date.now();
      const fifteenMin = 15 * 60 * 1000;
      const recent = (state.otpRequests[phone] ?? []).filter((ts) => now - ts < fifteenMin);

      if (recent.length >= 3) {
        return {
          ok: false,
          message: 'Rate limit reached: 3 OTP requests per 15 minutes. Please wait before trying again.',
          remainingAttempts: 0,
        };
      }

      const nextOtp = '4819';
      setState((prev) => ({
        ...prev,
        demoOtpCode: nextOtp,
        otpRequests: {
          ...prev.otpRequests,
          [phone]: [...recent, now],
        },
      }));

      return {
        ok: true,
        message: `4-digit code dispatched to ${phone} via WhatsApp.`,
        otpPreview: nextOtp,
        remainingAttempts: Math.max(0, 2 - recent.length),
      };
    },
    [state.otpRequests]
  );

  const verifyProfileOtp = useCallback(
    (phoneRaw: string, otp: string) => {
      const phone = normalizeIndianPhone(phoneRaw);
      if (!/^\+91\d{10}$/.test(phone)) {
        return { ok: false, message: 'Please enter a valid 10-digit WhatsApp mobile number.' };
      }
      if (state.user && phone !== state.user.phone_number && state.usersByPhone[phone]) {
        return {
          ok: false,
          message: 'That WhatsApp mobile number is already linked to another Earthly account.',
        };
      }
      if (otp.trim() !== state.demoOtpCode) {
        return {
          ok: false,
          message: `Verification code did not match. In this frontend preview, enter ${state.demoOtpCode}.`,
        };
      }
      return {
        ok: true,
        message: `WhatsApp verified for ${phone}. You can now save your updated profile.`,
      };
    },
    [state.demoOtpCode, state.user, state.usersByPhone]
  );

  const updateProfile = useCallback(
    (payload: UpdateProfilePayload): UpdateProfileResult => {
      const active = state.user;
      if (!active) {
        return { ok: false, message: 'Sign in first to update your profile.' };
      }

      const cleanName = payload.fullName.trim();
      if (cleanName.length < 2) {
        return { ok: false, message: 'Please enter a valid full name (at least 2 characters).' };
      }

      const nextPhone = normalizeIndianPhone(payload.phoneRaw);
      if (!/^\+91\d{10}$/.test(nextPhone)) {
        return { ok: false, message: 'Please enter a valid 10-digit Indian WhatsApp mobile number.' };
      }

      const phoneChanged = nextPhone !== active.phone_number;
      if (phoneChanged) {
        if (state.usersByPhone[nextPhone]) {
          return {
            ok: false,
            message: 'That WhatsApp mobile number is already linked to another Earthly account.',
          };
        }
        if (!payload.phoneVerifiedOtp || payload.phoneVerifiedOtp.trim() !== state.demoOtpCode) {
          return {
            ok: false,
            message: 'Please verify your new mobile number with WhatsApp OTP before saving.',
          };
        }
      }

      const rawIg = payload.instagramId.trim();
      const normalizedIg = rawIg ? (rawIg.startsWith('@') ? rawIg : `@${rawIg}`) : null;
      const nowIso = new Date().toISOString();
      const oldPhone = active.phone_number;

      setState((prev) => {
        const current = prev.user ?? active;
        const updatedUser: EarthlyUser = {
          ...current,
          full_name: cleanName,
          phone_number: nextPhone,
          instagram_id: normalizedIg,
          consent_timestamp: phoneChanged ? nowIso : current.consent_timestamp,
        };

        const nextUsersByPhone = { ...prev.usersByPhone };
        if (phoneChanged) {
          delete nextUsersByPhone[oldPhone];
        }
        nextUsersByPhone[nextPhone] = updatedUser;

        // Migrate every tree and redeemed QR code so zero points or trees are ever lost
        const nextTrees = phoneChanged
          ? prev.trees.map((t) =>
              t.phone_number === oldPhone ? { ...t, phone_number: nextPhone } : t
            )
          : prev.trees;

        const nextQrCodes = phoneChanged
          ? prev.qrCodes.map((q) =>
              q.redeemed_by_phone === oldPhone ? { ...q, redeemed_by_phone: nextPhone } : q
            )
          : prev.qrCodes;

        const detailParts: string[] = [];
        if (cleanName !== current.full_name) detailParts.push(`Name: ${cleanName}`);
        if (phoneChanged) detailParts.push(`WhatsApp: ${oldPhone} -> ${nextPhone}`);
        if (normalizedIg !== current.instagram_id) {
          detailParts.push(`Instagram: ${normalizedIg ?? 'Removed'}`);
        }

        const nextActivity: ActivityEntry[] = [
          {
            id: `prof-${Date.now()}`,
            timestamp: nowIso,
            label: phoneChanged
              ? 'WhatsApp verified & profile updated'
              : 'Profile details updated',
            detail:
              detailParts.length > 0
                ? detailParts.join(' · ')
                : 'Confirmed profile details · Points & trees preserved',
            points_delta: 0,
            kind: 'account' as const,
          },
          ...prev.activity,
        ].slice(0, 30);

        return {
          ...prev,
          user: updatedUser,
          usersByPhone: nextUsersByPhone,
          trees: nextTrees,
          qrCodes: nextQrCodes,
          activity: nextActivity,
        };
      });

      return {
        ok: true,
        phoneChanged,
        message: phoneChanged
          ? `WhatsApp verified and profile edited. Your mobile number is now ${nextPhone}. All points and trees remain unchanged.`
          : 'Profile edited and saved. All points and trees remain unchanged.',
      };
    },
    [state.user, state.usersByPhone, state.demoOtpCode]
  );

  const applyPointAward = useCallback(
    (
      prev: PersistedState,
      targetUser: EarthlyUser,
      pointsToAdd: number,
      activityLabel: string,
      activityDetail: string,
      updatedQrCodes?: QRCodeRecord[]
    ): { nextState: PersistedState; unlocked: EarthlyTree[]; newCurrent: number } => {
      const nextLifetime = targetUser.lifetime_points + pointsToAdd;
      const prevMilestones = Math.floor(targetUser.lifetime_points / POINTS_PER_TREE);
      const nextMilestones = Math.floor(nextLifetime / POINTS_PER_TREE);
      const unlockedCount = Math.max(0, nextMilestones - prevMilestones);
      const newCurrent = nextLifetime % POINTS_PER_TREE;

      const unlocked: EarthlyTree[] = [];
      for (let i = 0; i < unlockedCount; i++) {
        const allocation = buildTreeAllocation(
          targetUser.phone_number,
          targetUser.full_name,
          targetUser.instagram_id,
          prev.trees.length + i
        );
        unlocked.push(allocation);
      }

      const updatedUser: EarthlyUser = {
        ...targetUser,
        current_points: newCurrent,
        lifetime_points: nextLifetime,
        trees_earned_count: targetUser.trees_earned_count + unlockedCount,
      };

      const nowIso = new Date().toISOString();
      const newEvents: ActivityEntry[] = [
        {
          id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: nowIso,
          label: activityLabel,
          detail: activityDetail,
          points_delta: pointsToAdd,
          kind: 'scan',
        },
      ];

      unlocked.forEach((tree) => {
        newEvents.unshift({
          id: `ms-${Date.now()}-${tree.tree_id}`,
          timestamp: nowIso,
          label: '1,000-point milestone reached',
          detail: `Allocated ${tree.tree_id} at Earthly Farmlands`,
          points_delta: 0,
          kind: 'milestone',
        });
      });

      const nextState: PersistedState = {
        ...prev,
        user: updatedUser,
        usersByPhone: {
          ...prev.usersByPhone,
          [updatedUser.phone_number]: updatedUser,
        },
        qrCodes: updatedQrCodes ?? prev.qrCodes,
        trees: unlocked.length > 0 ? [...unlocked, ...prev.trees] : prev.trees,
        activity: [...newEvents, ...prev.activity].slice(0, 30),
      };

      return { nextState, unlocked, newCurrent };
    },
    []
  );

  const redeemQrInternal = useCallback(
    (rawInput: string, activeUser: EarthlyUser | null): RedeemResult => {
      if (!activeUser) {
        return { ok: false, status: 401, message: 'Sign in first to redeem your pack code.' };
      }

      const normalized = rawInput.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (!normalized) {
        return { ok: false, status: 404, message: 'Enter a valid pack QR token or fallback code.' };
      }

      const match = state.qrCodes.find(
        (rec) =>
          rec.qr_token.toUpperCase() === normalized ||
          rec.fallback_code.replace(/-/g, '').toUpperCase() === normalized
      );

      if (!match) {
        return {
          ok: false,
          status: 404,
          message: 'Code not recognized. Check the characters inside your pack wrapper and try again.',
        };
      }

      // Simulates DynamoDB ConditionalCheckFailedException -> HTTP 409 Conflict
      if (match.status === 'REDEEMED') {
        return {
          ok: false,
          status: 409,
          message: "This pack's Green Points have already been claimed.",
        };
      }

      let unlockedResult: EarthlyTree[] = [];
      let currentResult = activeUser.current_points;

      const computeNext = (prev: PersistedState): PersistedState => {
        const currentUser = prev.user ?? activeUser;
        const nowIso = new Date().toISOString();
        const updatedCodes = prev.qrCodes.map((c) =>
          c.qr_token === match.qr_token
            ? {
                ...c,
                status: 'REDEEMED' as const,
                redeemed_by_phone: currentUser.phone_number,
                redeemed_at: nowIso,
              }
            : c
        );

        const packLabel = match.pack_type === 'COMPOSTABLE' ? 'Compostable pack redeemed' : 'Recycled LDPE roll redeemed';
        const applied = applyPointAward(
          prev,
          currentUser,
          match.points_value,
          packLabel,
          `Code ${match.fallback_code} · Batch ${match.batch_id}`,
          updatedCodes
        );
        unlockedResult = applied.unlocked;
        currentResult = applied.newCurrent;
        return applied.nextState;
      };
      setState(computeNext(state));

      if (unlockedResult.length > 0) {
        setNewlyUnlockedTree(unlockedResult[0]);
      }

      return {
        ok: true,
        status: 200,
        message:
          unlockedResult.length > 0
            ? `Added ${match.points_value} Green Points and unlocked Tree #${activeUser.trees_earned_count + unlockedResult.length}.`
            : `Added ${match.points_value} Green Points from ${match.fallback_code}.`,
        pointsAdded: match.points_value,
        unlockedTrees: unlockedResult,
        newCurrentPoints: currentResult,
      };
    },
    [state, applyPointAward]
  );

  const redeemQrToken = useCallback(
    (rawInput: string): RedeemResult => redeemQrInternal(rawInput, state.user),
    [redeemQrInternal, state.user]
  );

  const verifyOtpAndSignIn = useCallback(
    (payload: VerifyOtpPayload) => {
      const phone = normalizeIndianPhone(payload.phoneRaw);
      if (payload.otp.trim() !== state.demoOtpCode) {
        return {
          ok: false,
          message: `Verification code did not match. In this frontend preview, enter ${state.demoOtpCode}.`,
        };
      }

      if (payload.mode === 'register') {
        if (!payload.fullName || payload.fullName.trim().length < 2) {
          return { ok: false, message: 'Please enter your full name.' };
        }
        if (!payload.consent) {
          return {
            ok: false,
            message: 'Please accept the Terms & Conditions and transactional WhatsApp updates consent.',
          };
        }
      }

      const existing = state.usersByPhone[phone];
      const nowIso = new Date().toISOString();
      const normalizedIg = payload.instagramId?.trim()
        ? payload.instagramId.trim().startsWith('@')
          ? payload.instagramId.trim()
          : `@${payload.instagramId.trim()}`
        : null;

      const signedInUser: EarthlyUser =
        existing && payload.mode === 'login'
          ? existing
          : {
              phone_number: phone,
              full_name: payload.fullName?.trim() || existing?.full_name || 'Earthly Member',
              instagram_id: normalizedIg ?? existing?.instagram_id ?? null,
              current_points: existing?.current_points ?? 0,
              lifetime_points: existing?.lifetime_points ?? 0,
              trees_earned_count: existing?.trees_earned_count ?? 0,
              whatsapp_consent: true,
              consent_timestamp: nowIso,
              terms_version: TERMS_VERSION,
            };

      let redeemedResult: RedeemResult | undefined;

      const computeNext = (prev: PersistedState): PersistedState => {
        const baseState: PersistedState = {
          ...prev,
          user: signedInUser,
          usersByPhone: {
            ...prev.usersByPhone,
            [signedInUser.phone_number]: signedInUser,
          },
          activity: existing
            ? prev.activity
            : [
                {
                  id: `acct-${Date.now()}`,
                  timestamp: nowIso,
                  label: 'Account verified via WhatsApp',
                  detail: `DPDP consent recorded · ${TERMS_VERSION}`,
                  points_delta: 0,
                  kind: 'account',
                },
                ...prev.activity,
              ],
        };

        if (pendingQrToken) {
          const clean = pendingQrToken.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
          const match = baseState.qrCodes.find(
            (rec) =>
              rec.qr_token.toUpperCase() === clean ||
              rec.fallback_code.replace(/-/g, '').toUpperCase() === clean
          );
          if (match && match.status === 'UNCLAIMED') {
            const updatedCodes = baseState.qrCodes.map((c) =>
              c.qr_token === match.qr_token
                ? {
                    ...c,
                    status: 'REDEEMED' as const,
                    redeemed_by_phone: signedInUser.phone_number,
                    redeemed_at: nowIso,
                  }
                : c
            );
            const applied = applyPointAward(
              baseState,
              signedInUser,
              match.points_value,
              match.pack_type === 'COMPOSTABLE' ? 'Compostable pack redeemed' : 'Recycled LDPE roll redeemed',
              `Auto-claimed from QR · ${match.fallback_code}`,
              updatedCodes
            );
            if (applied.unlocked.length > 0) {
              setNewlyUnlockedTree(applied.unlocked[0]);
            }
            redeemedResult = {
              ok: true,
              status: 200,
              message: `Pack code ${match.fallback_code} redeemed for ${match.points_value} Green Points.`,
              pointsAdded: match.points_value,
              unlockedTrees: applied.unlocked,
              newCurrentPoints: applied.newCurrent,
            };
            return applied.nextState;
          }
          if (match && match.status === 'REDEEMED') {
            redeemedResult = {
              ok: false,
              status: 409,
              message: "This pack's Green Points have already been claimed.",
            };
          }
        }
        return baseState;
      };
      setState(computeNext(state));

      if (pendingQrToken) {
        setPendingQrToken(null);
      }

      return {
        ok: true,
        message: 'Verified and signed in.',
        redeemedResult,
      };
    },
    [state, pendingQrToken, setPendingQrToken, applyPointAward]
  );

  const signInDemoAccount = useCallback(() => {
    setState((prev) => {
      const demo = prev.usersByPhone[SEED_DEMO_USER.phone_number] ?? SEED_DEMO_USER;
      return {
        ...prev,
        user: demo,
      };
    });
  }, []);

  const signOut = useCallback(() => {
    setState((prev) => ({
      ...prev,
      user: null,
    }));
    setNewlyUnlockedTree(null);
  }, []);

  const simulatePackPoints = useCallback(
    (packType: PackType): RedeemResult => {
      const active = state.user;
      if (!active) {
        return { ok: false, status: 401, message: 'Sign in first.' };
      }
      const value = packType === 'COMPOSTABLE' ? 250 : 200;
      const sample = createBatchRecord(packType, packType === 'COMPOSTABLE' ? 'PREVIEW-C01' : 'PREVIEW-L01');
      let unlockedResult: EarthlyTree[] = [];
      let currentResult = active.current_points;

      const computeNext = (prev: PersistedState): PersistedState => {
        const curr = prev.user ?? active;
        const applied = applyPointAward(
          prev,
          curr,
          value,
          packType === 'COMPOSTABLE' ? 'Compostable box scanned' : 'Recycled LDPE roll scanned',
          `Preview code ${sample.fallback_code}`,
          [
            {
              ...sample,
              status: 'REDEEMED',
              redeemed_by_phone: curr.phone_number,
              redeemed_at: new Date().toISOString(),
            },
            ...prev.qrCodes,
          ]
        );
        unlockedResult = applied.unlocked;
        currentResult = applied.newCurrent;
        return applied.nextState;
      };
      setState(computeNext(state));

      if (unlockedResult.length > 0) {
        setNewlyUnlockedTree(unlockedResult[0]);
      }

      return {
        ok: true,
        status: 200,
        message:
          unlockedResult.length > 0
            ? `Added ${value} Green Points. Milestone reached — Tree #${active.trees_earned_count + unlockedResult.length} unlocked.`
            : `Added ${value} Green Points (${sample.fallback_code}).`,
        pointsAdded: value,
        unlockedTrees: unlockedResult,
        newCurrentPoints: currentResult,
      };
    },
    [state, applyPointAward]
  );

  const simulateFullTreeUnlock = useCallback((): RedeemResult => {
    const active = state.user;
    if (!active) {
      return { ok: false, status: 401, message: 'Sign in first.' };
    }
    const needed = POINTS_PER_TREE - (active.lifetime_points % POINTS_PER_TREE);
    const delta = needed === 0 ? POINTS_PER_TREE : needed;
    let unlockedResult: EarthlyTree[] = [];
    let currentResult = 0;

    const computeNext = (prev: PersistedState): PersistedState => {
      const curr = prev.user ?? active;
      const applied = applyPointAward(
        prev,
        curr,
        delta,
        'Full cycle reached (preview)',
        `Completed 1,000-point milestone (+${delta} pts)`
      );
      unlockedResult = applied.unlocked;
      currentResult = applied.newCurrent;
      return applied.nextState;
    };
    setState(computeNext(state));

    if (unlockedResult.length > 0) {
      setNewlyUnlockedTree(unlockedResult[0]);
    }

    return {
      ok: true,
      status: 200,
      message: `Milestone achieved. Your tree has been allocated at Earthly Farmlands.`,
      pointsAdded: delta,
      unlockedTrees: unlockedResult,
      newCurrentPoints: currentResult,
    };
  }, [state, applyPointAward]);

  const resetCurrentCyclePreview = useCallback(() => {
    setState((prev) => {
      if (!prev.user) return prev;
      const baseMilestones = Math.floor(prev.user.lifetime_points / POINTS_PER_TREE) * POINTS_PER_TREE;
      const updatedUser: EarthlyUser = {
        ...prev.user,
        current_points: 0,
        lifetime_points: baseMilestones,
      };
      return {
        ...prev,
        user: updatedUser,
        usersByPhone: {
          ...prev.usersByPhone,
          [updatedUser.phone_number]: updatedUser,
        },
      };
    });
  }, []);

  const updateTreeDedication = useCallback(
    (treeId: string, dedicationName: string, instagramId: string | null) => {
      const cleanIg = instagramId?.trim()
        ? instagramId.trim().startsWith('@')
          ? instagramId.trim()
          : `@${instagramId.trim()}`
        : null;

      setState((prev) => {
        const nextTrees = prev.trees.map((t) =>
          t.tree_id === treeId
            ? {
                ...t,
                dedication_name: dedicationName.trim() || t.dedication_name,
                instagram_id: cleanIg,
              }
            : t
        );
        const nextUser = prev.user
          ? {
              ...prev.user,
              instagram_id: cleanIg ?? prev.user.instagram_id,
            }
          : null;
        return {
          ...prev,
          trees: nextTrees,
          user: nextUser,
          usersByPhone: nextUser
            ? { ...prev.usersByPhone, [nextUser.phone_number]: nextUser }
            : prev.usersByPhone,
        };
      });
    },
    []
  );

  const generateQrBatch = useCallback((packType: PackType, count: number, batchId: string) => {
    const safeCount = Math.min(50, Math.max(1, count));
    const records: QRCodeRecord[] = [];
    for (let i = 0; i < safeCount; i++) {
      records.push(createBatchRecord(packType, batchId));
    }
    setState((prev) => ({
      ...prev,
      qrCodes: [...records, ...prev.qrCodes],
    }));
    return records;
  }, []);

  const markTreePlanted = useCallback(
    (
      treeId: string,
      payload: { gps_lat: number; gps_lng: number; photo_url: string; assignedTreeId?: string }
    ) => {
      const nowIso = new Date().toISOString();
      setState((prev) => {
        const target = prev.trees.find((t) => t.tree_id === treeId);
        const finalId = payload.assignedTreeId?.trim().toUpperCase() || treeId;
        const nextTrees = prev.trees.map((t) =>
          t.tree_id === treeId
            ? {
                ...t,
                tree_id: finalId,
                status: 'PLANTED' as const,
                gps_lat: payload.gps_lat,
                gps_lng: payload.gps_lng,
                photo_url: payload.photo_url || t.photo_url,
                planted_at: nowIso,
              }
            : t
        );

        const nextActivity: ActivityEntry[] = target
          ? [
              {
                id: `plt-${Date.now()}`,
                timestamp: nowIso,
                label: 'Tree verified as planted',
                detail: `${finalId} · ${payload.gps_lat.toFixed(4)}° N, ${payload.gps_lng.toFixed(4)}° E`,
                points_delta: 0,
                kind: 'planted',
              },
              ...prev.activity,
            ]
          : prev.activity;

        return {
          ...prev,
          trees: nextTrees,
          activity: nextActivity,
        };
      });
    },
    []
  );

  const userTrees = useMemo(() => {
    if (!state.user) return [];
    return state.trees.filter((t) => t.phone_number === state.user?.phone_number);
  }, [state.trees, state.user]);

  const value: EarthlyContextValue = useMemo(
    () => ({
      user: state.user,
      userTrees,
      allTrees: state.trees,
      qrCodes: state.qrCodes,
      activity: state.activity,
      pendingQrToken,
      newlyUnlockedTree,
      clearNewlyUnlockedTree,
      setPendingQrToken,
      requestOtp,
      verifyProfileOtp,
      updateProfile,
      verifyOtpAndSignIn,
      signInDemoAccount,
      signOut,
      redeemQrToken,
      simulatePackPoints,
      simulateFullTreeUnlock,
      resetCurrentCyclePreview,
      updateTreeDedication,
      generateQrBatch,
      markTreePlanted,
    }),
    [
      state.user,
      state.trees,
      state.qrCodes,
      state.activity,
      userTrees,
      pendingQrToken,
      newlyUnlockedTree,
      clearNewlyUnlockedTree,
      setPendingQrToken,
      requestOtp,
      verifyProfileOtp,
      updateProfile,
      verifyOtpAndSignIn,
      signInDemoAccount,
      signOut,
      redeemQrToken,
      simulatePackPoints,
      simulateFullTreeUnlock,
      resetCurrentCyclePreview,
      updateTreeDedication,
      generateQrBatch,
      markTreePlanted,
    ]
  );

  return <EarthlyContext.Provider value={value}>{children}</EarthlyContext.Provider>;
}

export function useEarthly() {
  const ctx = useContext(EarthlyContext);
  if (!ctx) throw new Error('useEarthly must be used inside EarthlyProvider');
  return ctx;
}
