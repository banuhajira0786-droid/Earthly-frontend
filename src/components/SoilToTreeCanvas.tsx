import { useEffect, useRef } from 'react';
import type { MotionValue } from 'framer-motion';

interface SoilToTreeCanvasProps {
  /** Progress points in [0, 1000]. Can also pass 1000 to hold the mature celebration state. */
  points: number;
  /** Increment to trigger a gentle moisture ripple and golden pollen pulse when points arrive */
  pulseKey?: number;
  /** Live points source (e.g. scroll position). Overrides `points` without re-rendering React. */
  pointsMotion?: MotionValue<number>;
  /** Live camera zoom on the tree, 1 = normal */
  zoomMotion?: MotionValue<number>;
  /** Freeze the picture, e.g. while something full-screen covers it */
  paused?: boolean;
  /** Fuller leaf shower once the tree is mature */
  celebrate?: boolean;
  /** Points to start from on mount, so the tree visibly grows up to `points` */
  initialPoints?: number;
  /** How quickly the tree catches up with its target. Lower is slower and more ceremonial. */
  growSpeed?: number;
  /** Horizontal position of the trunk, 0..1 */
  originX?: number;
  /** Height of the ground line, 0..1 */
  groundLine?: number;
  /** Multiplier over the automatic tree size */
  scale?: number;
  /** Optional className for sizing container */
  className?: string;
}

interface LeafDef {
  angle: number;
  dist: number;
  sizeX: number;
  sizeY: number;
  layer: 0 | 1 | 2 | 3; // 0 dark back -> 3 sunlit rim
  phase: number;
  appearAt: number;
}

interface BranchDef {
  /** Limb this one grows out of, and where along it (1 = tip) */
  parent: BranchDef | null;
  attach: number;
  /** Live geometry in canvas px, refreshed every frame */
  live: { prog: number; x0: number; y0: number; cx: number; cy: number; x1: number; y1: number };
  x0: number;
  y0: number;
  cx: number;
  cy: number;
  x1: number;
  y1: number;
  width0: number;
  width1: number;
  depth: number;
  startAt: number;
  endAt: number;
  leaves: LeafDef[];
}

interface RootDef {
  pts: Array<{ x: number; y: number }>;
  width: number;
  startAt: number;
  endAt: number;
}

interface SoilClod {
  x: number;
  y: number;
  r: number;
  rot: number;
  tone: number;
}

/** A golden drop of Green Points falling toward the root */
interface PointDrop {
  fromX: number;
  fromY: number;
  bend: number;
  t: number;
  dur: number;
  size: number;
}

interface FallingLeaf {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  size: number;
  swayPhase: number;
  color: string;
  alpha: number;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp01((x - edge0) / Math.max(0.0001, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/** Tree size in px for a given stage size. Shared with overlays that line up with the seed. */
export function treeScaleFor(width: number, height: number, scale = 1) {
  return Math.min(width * 0.54, height * 0.53) * scale;
}

/** Seed depth below the ground line, as a fraction of the tree scale */
export const SEED_DEPTH = 0.062;

function buildBotanicalModel() {
  const rng = mulberry32(20270412);
  // Separate stream so the young foliage never changes the shape of the tree itself
  const youngRng = mulberry32(811);
  const branches: BranchDef[] = [];
  const roots: RootDef[] = [];
  const clods: SoilClod[] = [];

  // Normalized tree coordinates: origin (0, 0) = ground line center, up is -y (max canopy ~ -1.0)
  function addBranch(
    x0: number,
    y0: number,
    angle: number,
    length: number,
    width0: number,
    depth: number,
    maxDepth: number,
    startAt: number,
    parent: BranchDef | null = null,
    attach = 1
  ) {
    const bend = (rng() - 0.5) * 0.24;
    const midAngle = angle + bend * 0.7;
    const endAngle = angle + bend;
    const cx = x0 + Math.cos(midAngle) * length * 0.52;
    const cy = y0 + Math.sin(midAngle) * length * 0.52;
    const x1 = x0 + Math.cos(endAngle) * length;
    const y1 = y0 + Math.sin(endAngle) * length;
    const width1 = width0 * (depth === 0 ? 0.64 : 0.62);
    const endAt = Math.min(0.92, startAt + (depth === 0 ? 0.24 : 0.16));

    const leaves: LeafDef[] = [];
    if (depth >= 2) {
      const count = depth === maxDepth ? 22 : 12;
      for (let i = 0; i < count; i++) {
        const layerRoll = rng();
        const layer: 0 | 1 | 2 | 3 =
          layerRoll < 0.24 ? 0 : layerRoll < 0.55 ? 1 : layerRoll < 0.84 ? 2 : 3;
        leaves.push({
          angle: rng() * Math.PI * 2,
          dist: (0.02 + rng() * 0.115) * (depth === maxDepth ? 1.1 : 0.82),
          sizeX: 0.024 + rng() * 0.022,
          sizeY: 0.011 + rng() * 0.011,
          layer,
          phase: rng() * Math.PI * 2,
          appearAt: clamp01(endAt - 0.08 + rng() * 0.18),
        });
      }
    }

    // First tufts on the young limbs, so a sapling is never a bare stick
    if (depth < 2) {
      const count = depth === 0 ? 9 : 11;
      for (let i = 0; i < count; i++) {
        leaves.push({
          angle: youngRng() * Math.PI * 2,
          dist: 0.012 + youngRng() * 0.07,
          sizeX: 0.022 + youngRng() * 0.018,
          sizeY: 0.01 + youngRng() * 0.008,
          layer: (1 + Math.floor(youngRng() * 3)) as 1 | 2 | 3,
          phase: youngRng() * Math.PI * 2,
          appearAt: clamp01(startAt + 0.06 + youngRng() * 0.1),
        });
      }
    }

    const self: BranchDef = {
      parent,
      attach,
      live: { prog: 0, x0: 0, y0: 0, cx: 0, cy: 0, x1: 0, y1: 0 },
      x0,
      y0,
      cx,
      cy,
      x1,
      y1,
      width0,
      width1,
      depth,
      startAt,
      endAt,
      leaves,
    };
    branches.push(self);

    if (depth >= maxDepth) return;

    const children = depth === 0 ? 2 : depth === 1 ? 3 : 2;
    for (let i = 0; i < children; i++) {
      const spread =
        children === 2
          ? i === 0
            ? -(0.42 + rng() * 0.22)
            : 0.36 + rng() * 0.26
          : (i - 1) * (0.48 + rng() * 0.22) + (rng() - 0.5) * 0.14;
      const childLen = length * (0.68 + rng() * 0.16);
      const childStart = Math.min(0.76, startAt + 0.09 + i * 0.025);
      addBranch(x1, y1, endAngle + spread, childLen, width1 * 0.94, depth + 1, maxDepth, childStart, self);
    }

    // Add side shoot lower on trunk and main limbs for natural Neem/Guava fullness
    if (depth === 0) {
      addBranch(
        lerp(x0, x1, 0.72),
        lerp(y0, y1, 0.72),
        -Math.PI / 2 - (0.58 + rng() * 0.18),
        length * 0.58,
        width0 * 0.48,
        1,
        maxDepth,
        0.48,
        self,
        0.72
      );
      addBranch(
        lerp(x0, x1, 0.8),
        lerp(y0, y1, 0.8),
        -Math.PI / 2 + (0.62 + rng() * 0.16),
        length * 0.54,
        width0 * 0.45,
        1,
        maxDepth,
        0.51,
        self,
        0.8
      );
    }
  }

  // Primary crooked trunk
  addBranch(0, 0.015, -Math.PI / 2 + 0.02, 0.34, 0.058, 0, 4, 0.35);

  // Underground roots (origin at seed depth)
  function addRoot(
    x0: number,
    y0: number,
    angle: number,
    segments: number,
    stepLen: number,
    width: number,
    startAt: number
  ) {
    const pts: Array<{ x: number; y: number }> = [{ x: x0, y: y0 }];
    let curX = x0;
    let curY = y0;
    let curA = angle;
    for (let i = 0; i < segments; i++) {
      curA += (rng() - 0.5) * 0.45;
      curA = lerp(curA, Math.PI / 2, 0.06);
      curX += Math.cos(curA) * stepLen;
      curY += Math.sin(curA) * stepLen;
      pts.push({ x: curX, y: curY });
    }
    roots.push({
      pts,
      width,
      startAt,
      endAt: Math.min(0.95, startAt + 0.38),
    });
  }

  // Primary taproot + lateral anchor roots
  addRoot(0, 0.06, Math.PI / 2 + 0.04, 5, 0.042, 0.016, 0.08);
  addRoot(0, 0.075, Math.PI * 0.78, 5, 0.052, 0.012, 0.22);
  addRoot(0, 0.075, Math.PI * 0.22, 5, 0.052, 0.012, 0.24);
  addRoot(-0.04, 0.11, Math.PI * 0.88, 4, 0.056, 0.0085, 0.42);
  addRoot(0.04, 0.11, Math.PI * 0.12, 4, 0.056, 0.0085, 0.44);
  addRoot(-0.1, 0.14, Math.PI * 0.68, 4, 0.044, 0.006, 0.55);
  addRoot(0.11, 0.15, Math.PI * 0.32, 4, 0.044, 0.006, 0.57);
  addRoot(0.01, 0.17, Math.PI * 0.62, 3, 0.038, 0.005, 0.63);
  addRoot(-0.01, 0.17, Math.PI * 0.38, 3, 0.038, 0.005, 0.65);

  // Soil clods and small mineral pebbles
  for (let i = 0; i < 65; i++) {
    clods.push({
      x: (rng() - 0.5) * 2.1,
      y: 0.01 + rng() * 0.34,
      r: 0.005 + rng() * 0.016,
      rot: rng() * Math.PI,
      tone: rng(),
    });
  }

  // Sort branches so thicker back limbs paint underneath
  branches.sort((a, b) => a.depth - b.depth);

  return { branches, roots, clods };
}

const LEAF_PALETTE = [
  '#193723', // deep shadowed interior
  '#285535', // mid canopy green
  '#3A7648', // sunlit living foliage
  '#6E9D57', // golden morning rim leaf
];

function hexLerp(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (shift: number) => Math.round(lerp((pa >> shift) & 255, (pb >> shift) & 255, t));
  return `rgb(${ch(16)}, ${ch(8)}, ${ch(0)})`;
}

/** Palmyra palms on the far bund: x position, height, crown size */
const PALMS = [
  [0.425, 0.06, 0.8],
  [0.445, 0.082, 1],
  [0.468, 0.068, 0.85],
  [0.535, 0.045, 0.65],
  [0.93, 0.08, 1],
  [0.96, 0.062, 0.85],
];

const CELEBRATION_COLORS = ['#6E9D57', '#4B8250', '#C9A86A', '#D9B97E', '#8FBC6E'];

export function SoilToTreeCanvas({
  points,
  pulseKey = 0,
  pointsMotion,
  zoomMotion,
  paused = false,
  celebrate = false,
  initialPoints,
  growSpeed = 2.6,
  originX: originXFrac = 0.5,
  groundLine = 0.74,
  scale = 1,
  className = '',
}: SoilToTreeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const targetProgressRef = useRef(clamp01(points / 1000));
  const currentProgressRef = useRef(clamp01((initialPoints ?? points) / 1000));
  const dropsRef = useRef<PointDrop[]>([]);
  const layoutRef = useRef({ originXFrac, groundLine, scale, growSpeed, paused, celebrate });
  layoutRef.current = { originXFrac, groundLine, scale, growSpeed, paused, celebrate };
  const pulseRef = useRef(0);
  const modelRef = useRef<ReturnType<typeof buildBotanicalModel> | null>(null);
  const fallingLeavesRef = useRef<FallingLeaf[]>([]);
  const reducedMotionRef = useRef(false);

  if (!modelRef.current) {
    modelRef.current = buildBotanicalModel();
  }

  useEffect(() => {
    targetProgressRef.current = clamp01(points / 1000);
  }, [points]);

  useEffect(() => {
    if (pulseKey > 0) {
      pulseRef.current = 1.0;
      if (!reducedMotionRef.current) {
        for (let i = 0; i < 22; i++) {
          dropsRef.current.push({
            fromX: (Math.random() - 0.5) * 0.9,
            fromY: 0.55 + Math.random() * 0.45,
            bend: (Math.random() - 0.5) * 0.3,
            t: -i * 0.045 - Math.random() * 0.1,
            dur: 0.8 + Math.random() * 0.5,
            size: 2.4 + Math.random() * 3,
          });
        }
      }
    }
  }, [pulseKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    reducedMotionRef.current =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let onScreen = true;
    let lastTime = performance.now();

    function resizeCanvas() {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(100, Math.round(rect.width * dpr));
      const h = Math.max(100, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    }

    const ro = new ResizeObserver(resizeCanvas);
    ro.observe(canvas);
    resizeCanvas();

    function drawFrame(now: number) {
      if (!canvas || !ctx || !modelRef.current) return;
      if (layoutRef.current.paused) {
        lastTime = now;
        rafId = requestAnimationFrame(drawFrame);
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const tSec = now * 0.001;
      const layout = layoutRef.current;
      if (pointsMotion) targetProgressRef.current = clamp01(pointsMotion.get() / 1000);
      const speed = reducedMotionRef.current ? 60 : layout.growSpeed;
      const diff = targetProgressRef.current - currentProgressRef.current;
      currentProgressRef.current += diff * Math.min(1, dt * speed);
      if (Math.abs(diff) < 0.0005) currentProgressRef.current = targetProgressRef.current;

      const g = currentProgressRef.current;
      if (pulseRef.current > 0) {
        pulseRef.current = Math.max(0, pulseRef.current - dt * 0.72);
      }
      const pulse = pulseRef.current;

      const W = canvas.width;
      const H = canvas.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const groundY = H * layout.groundLine;
      const originX = W * layout.originXFrac;
      const treeScale = treeScaleFor(W, H, layout.scale) * (zoomMotion?.get() ?? 1);

      // 2. Subtle wind value for organic sway
      const wind = reducedMotionRef.current
        ? 0
        : Math.sin(tSec * 1.15) * 0.012 + Math.sin(tSec * 2.1 + 1.3) * 0.0045;

      // 1. Morning Sky Gradient — subtly warmer and richer as tree matures
      const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY + 10);
      // Dawn over bare soil, clear mid-morning by the time the canopy closes
      const day = smoothstep(0.1, 0.95, g);
      skyGrad.addColorStop(0, hexLerp('#C3D9DC', '#A9D3DB', day));
      skyGrad.addColorStop(0.55, hexLerp('#E6E6DC', '#D2E8DD', day));
      skyGrad.addColorStop(1, hexLerp('#F7D5B0', '#F1F0CF', day));
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, groundY + 12);

      // Soft morning sun glow upper-right
      const sunX = W * 0.78;
      const sunY = H * 0.22;
      const sunRadius = Math.max(W, H) * (0.34 + g * 0.14);
      const sunGrad = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, sunRadius);
      sunGrad.addColorStop(0, `rgba(255, 245, 214, ${0.72 + g * 0.16})`);
      sunGrad.addColorStop(0.42, `rgba(247, 224, 174, ${0.28 + g * 0.1})`);
      sunGrad.addColorStop(1, 'rgba(245, 232, 200, 0)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, W, groundY + 20);

      // Subtle sun disc
      ctx.beginPath();
      ctx.arc(sunX, sunY, Math.min(W, H) * 0.055, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 249, 232, 0.78)';
      ctx.fill();

      // Volumetric golden light shafts descending softly when tree grows
      if (!reducedMotionRef.current) {
        const rayAlpha = 0.035 + g * 0.055 + pulse * 0.06;
        ctx.save();
        for (let i = 0; i < 4; i++) {
          const sway = Math.sin(tSec * 0.3 + i * 1.4) * W * 0.015;
          const xTop = sunX - i * W * 0.06 + sway;
          const xBot = originX + (i - 1.5) * W * 0.18 + sway * 1.4;
          const spread = W * (0.045 + i * 0.014);
          const rayGrad = ctx.createLinearGradient(xTop, sunY, xBot, groundY);
          rayGrad.addColorStop(0, `rgba(255, 244, 212, ${rayAlpha})`);
          rayGrad.addColorStop(1, 'rgba(255, 244, 212, 0)');
          ctx.fillStyle = rayGrad;
          ctx.beginPath();
          ctx.moveTo(xTop - spread * 0.4, sunY);
          ctx.lineTo(xTop + spread * 0.4, sunY);
          ctx.lineTo(xBot + spread * 1.6, groundY + 4);
          ctx.lineTo(xBot - spread * 1.3, groundY + 4);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Distant muted Tamil Nadu ridge & farmland haze
      ctx.fillStyle = '#B7CBB8';
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.bezierCurveTo(
        W * 0.18,
        groundY - H * 0.11,
        W * 0.38,
        groundY - H * 0.06,
        W * 0.56,
        groundY - H * 0.095
      );
      ctx.bezierCurveTo(
        W * 0.74,
        groundY - H * 0.13,
        W * 0.88,
        groundY - H * 0.075,
        W,
        groundY - H * 0.09
      );
      ctx.lineTo(W, groundY + 4);
      ctx.lineTo(0, groundY + 4);
      ctx.closePath();
      ctx.fill();

      // Palmyra palms standing on the bund
      ctx.strokeStyle = '#8FA58C';
      ctx.lineCap = 'round';
      const palmUnit = Math.min(H, W * 0.9);
      for (let i = 0; i < PALMS.length; i++) {
        const [pxFrac, pH, crown] = PALMS[i];
        const px = pxFrac * W;
        const base = groundY - H * 0.02;
        const top = base - palmUnit * (pH + 0.05);
        ctx.lineWidth = Math.max(1, palmUnit * 0.0045);
        ctx.beginPath();
        ctx.moveTo(px, base);
        ctx.lineTo(px + wind * palmUnit * 0.1, top);
        ctx.stroke();
        ctx.lineWidth = Math.max(1, palmUnit * 0.0032);
        ctx.beginPath();
        for (let k = 0; k < 15; k++) {
          const a = -Math.PI * 1.22 + (k / 14) * Math.PI * 1.44;
          const r = palmUnit * 0.026 * crown * (0.85 + ((k * 7) % 4) * 0.08);
          ctx.moveTo(px + wind * palmUnit * 0.1, top);
          ctx.lineTo(px + wind * palmUnit * 0.14 + Math.cos(a) * r, top + Math.sin(a) * r);
        }
        ctx.stroke();
      }

      // Closer warm-sage midground field line
      ctx.fillStyle = '#86A56F';
      ctx.beginPath();
      ctx.moveTo(0, groundY + 2);
      ctx.bezierCurveTo(
        W * 0.25,
        groundY - H * 0.038,
        W * 0.62,
        groundY - H * 0.024,
        W,
        groundY - H * 0.042
      );
      ctx.lineTo(W, groundY + 4);
      ctx.closePath();
      ctx.fill();

      // Gentle ground shadow under growing sprout/tree
      const shadowReach = lerp(0.05, 0.34, smoothstep(0.18, 0.98, g)) * treeScale;
      const shadowGrad = ctx.createRadialGradient(
        originX - shadowReach * 0.18,
        groundY + 2,
        2,
        originX - shadowReach * 0.18,
        groundY + 2,
        shadowReach
      );
      shadowGrad.addColorStop(0, `rgba(28, 19, 12, ${0.14 + g * 0.22})`);
      shadowGrad.addColorStop(1, 'rgba(28, 19, 12, 0)');
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.ellipse(originX - shadowReach * 0.18, groundY + 2, shadowReach, shadowReach * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();

      // 3. Draw Sprout / Sapling / Full Tree behind topsoil lip
      // 3a. Young Emerging Sprout (phases in from g=0.20, gracefully merges into sapling trunk by g=0.58)
      const sproutGrow = smoothstep(0.2, 0.44, g);
      const sproutFade = 1 - smoothstep(0.48, 0.66, g);
      if (sproutGrow > 0.005 && sproutFade > 0.01) {
        ctx.save();
        ctx.translate(originX, groundY + 3 * dpr);
        ctx.globalAlpha = sproutFade;

        const sH = lerp(0.02, 0.22, sproutGrow) * treeScale;
        const swayX = wind * sH * 3.8;

        // Tender arched hypocotyl / stem
        ctx.strokeStyle = '#53864B';
        ctx.lineCap = 'round';
        ctx.lineWidth = lerp(2.5, 6.2, sproutGrow) * dpr;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(
          -swayX * 0.4 + sH * 0.05,
          -sH * 0.42,
          swayX * 0.8 - sH * 0.04,
          -sH * 0.78,
          swayX,
          -sH
        );
        ctx.stroke();

        // Highlight along stem edge
        ctx.strokeStyle = 'rgba(195, 224, 148, 0.55)';
        ctx.lineWidth = Math.max(1, 1.4 * dpr);
        ctx.stroke();

        // Cotyledon leaf pair
        const leafOpen = smoothstep(0.28, 0.46, g);
        if (leafOpen > 0.02) {
          const tipX = swayX;
          const tipY = -sH;
          const leafL = sH * 0.48 * leafOpen;
          const leafW = sH * 0.2 * leafOpen;

          const drawCotyledon = (dir: number, tilt: number, tint: string) => {
            ctx.save();
            ctx.translate(tipX, tipY);
            ctx.rotate(dir * tilt + wind * 2.2);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(
              dir * leafL * 0.45,
              -leafW * 1.4,
              dir * leafL * 0.95,
              -leafW * 0.65,
              dir * leafL,
              leafW * 0.25
            );
            ctx.bezierCurveTo(
              dir * leafL * 0.55,
              leafW * 0.85,
              dir * leafL * 0.12,
              leafW * 0.35,
              0,
              0
            );
            ctx.fillStyle = tint;
            ctx.fill();
            // central midrib
            ctx.strokeStyle = 'rgba(220, 238, 178, 0.6)';
            ctx.lineWidth = Math.max(0.8, 1 * dpr);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(dir * leafL * 0.5, -leafW * 0.15, dir * leafL * 0.85, leafW * 0.1);
            ctx.stroke();
            ctx.restore();
          };

          drawCotyledon(-1, lerp(0.9, 0.18, leafOpen), '#477E43');
          drawCotyledon(1, lerp(0.9, 0.24, leafOpen), '#5F9A52');

          // First pair of true young leaves emerging upward
          const trueLeaf = smoothstep(0.37, 0.52, g);
          if (trueLeaf > 0.04) {
            drawCotyledon(-1, 0.72, '#35683A');
            drawCotyledon(1, 0.78, '#4E8C4D');
          }
        }
        ctx.restore();
      }

      // 3b. Woody Sapling -> Full Mature Neem/Guava Tree
      const { branches, roots, clods } = modelRef.current;
      const treeVisible = smoothstep(0.34, 0.42, g);
      if (treeVisible > 0.005) {
        ctx.save();
        ctx.translate(originX, groundY + 6 * dpr);

        // Buttress flare grounding trunk in soil
        const buttressT = smoothstep(0.42, 0.92, g);
        if (buttressT > 0.05) {
          const flareW = lerp(0.025, 0.095, buttressT) * treeScale;
          const flareH = lerp(0.02, 0.09, buttressT) * treeScale;
          const trunkGrad = ctx.createLinearGradient(-flareW, 0, flareW, 0);
          trunkGrad.addColorStop(0, '#302016');
          trunkGrad.addColorStop(0.55, '#59402C');
          trunkGrad.addColorStop(1, '#75563B');
          ctx.fillStyle = trunkGrad;
          ctx.beginPath();
          ctx.moveTo(-flareW, 4 * dpr);
          ctx.quadraticCurveTo(-flareW * 0.42, -flareH * 0.4, -flareW * 0.3, -flareH);
          ctx.lineTo(flareW * 0.3, -flareH);
          ctx.quadraticCurveTo(flareW * 0.44, -flareH * 0.38, flareW, 4 * dpr);
          ctx.closePath();
          ctx.fill();
        }

        // Render wooden branches (tapered organic segments with sunlight rim)
        for (let i = 0; i < branches.length; i++) {
          const b = branches[i];
          // A limb only extends once the limb it grows from is mostly formed,
          // and it always starts from that limb's current position.
          const par = b.parent;
          const prog =
            smoothstep(b.startAt, b.endAt, g) * (par ? smoothstep(0.5, 1, par.live.prog) : 1);
          b.live.prog = prog;
          if (prog <= 0.005) continue;

          // Mature thickness continues filling gently as g reaches 1
          const girthFactor =
            lerp(0.48, 1.08, smoothstep(b.startAt, 1.0, g)) * lerp(0.35, 1, prog);
          const sway = wind * (b.depth === 0 ? 0.4 : 0.8) * treeScale * prog;

          let x0 = b.x0 * treeScale;
          let y0 = b.y0 * treeScale;
          if (par) {
            const u = b.attach;
            const k = 1 - u;
            const pl = par.live;
            x0 = k * k * pl.x0 + 2 * k * u * pl.cx + u * u * pl.x1;
            y0 = k * k * pl.y0 + 2 * k * u * pl.cy + u * u * pl.y1;
          }
          const cx = x0 + (b.cx - b.x0) * prog * treeScale + sway * 0.4;
          const cy = y0 + (b.cy - b.y0) * prog * treeScale;
          const x1 = x0 + (b.x1 - b.x0) * prog * treeScale + sway;
          const y1 = y0 + (b.y1 - b.y0) * prog * treeScale;
          b.live.x0 = x0;
          b.live.y0 = y0;
          b.live.cx = cx;
          b.live.cy = cy;
          b.live.x1 = x1;
          b.live.y1 = y1;

          const w0 = Math.max(1.2 * dpr, b.width0 * treeScale * girthFactor);
          const w1 = Math.max(0.8 * dpr, lerp(b.width0, b.width1, prog) * treeScale * girthFactor);

          // Sample quadratic normal to paint smooth tapered branch polygon
          const steps = 6;
          const leftPts: Array<{ x: number; y: number }> = [];
          const rightPts: Array<{ x: number; y: number }> = [];
          for (let s = 0; s <= steps; s++) {
            const u = s / steps;
            const omt = 1 - u;
            const px = omt * omt * x0 + 2 * omt * u * cx + u * u * x1;
            const py = omt * omt * y0 + 2 * omt * u * cy + u * u * y1;
            const tx = 2 * omt * (cx - x0) + 2 * u * (x1 - cx);
            const ty = 2 * omt * (cy - y0) + 2 * u * (y1 - cy);
            const len = Math.hypot(tx, ty) || 1;
            const nx = -ty / len;
            const ny = tx / len;
            const halfW = lerp(w0, w1, u) * 0.5;
            leftPts.push({ x: px + nx * halfW, y: py + ny * halfW });
            rightPts.push({ x: px - nx * halfW, y: py - ny * halfW });
          }

          ctx.beginPath();
          ctx.moveTo(leftPts[0].x, leftPts[0].y);
          for (let s = 1; s <= steps; s++) ctx.lineTo(leftPts[s].x, leftPts[s].y);
          for (let s = steps; s >= 0; s--) ctx.lineTo(rightPts[s].x, rightPts[s].y);
          ctx.closePath();

          const bGrad = ctx.createLinearGradient(x0 - w0 * 0.5, y0, x0 + w0 * 0.5, y0);
          bGrad.addColorStop(0, '#332216');
          bGrad.addColorStop(0.62, '#573F2B');
          bGrad.addColorStop(1, '#795B40');
          ctx.fillStyle = bGrad;
          ctx.fill();

          // Subtle vertical bark texture striation on main trunk
          if (b.depth === 0 && prog > 0.25) {
            ctx.strokeStyle = 'rgba(28, 17, 10, 0.28)';
            ctx.lineWidth = Math.max(0.8, 1.1 * dpr);
            ctx.beginPath();
            ctx.moveTo(x0 - w0 * 0.16, y0 - 2 * dpr);
            ctx.quadraticCurveTo(cx - w0 * 0.12, cy, lerp(cx, x1, 0.4) - w1 * 0.08, lerp(cy, y1, 0.4));
            ctx.stroke();
            ctx.strokeStyle = 'rgba(182, 146, 104, 0.26)';
            ctx.beginPath();
            ctx.moveTo(x0 + w0 * 0.22, y0 - 2 * dpr);
            ctx.quadraticCurveTo(cx + w0 * 0.2, cy, lerp(cx, x1, 0.6) + w1 * 0.16, lerp(cy, y1, 0.6));
            ctx.stroke();
          }
        }

        // Layered botanical leaf canopy painted back-to-front by light layer
        for (let layer = 0; layer <= 3; layer++) {
          ctx.fillStyle = LEAF_PALETTE[layer];
          for (let i = 0; i < branches.length; i++) {
            const b = branches[i];
            if (b.leaves.length === 0) continue;
            const prog = b.live.prog;
            if (prog < 0.2) continue;

            const tipX = b.live.x1;
            const tipY = b.live.y1;

            for (let j = 0; j < b.leaves.length; j++) {
              const lf = b.leaves[j];
              if (lf.layer !== layer) continue;
              const lp =
                smoothstep(lf.appearAt - 0.06, Math.min(1, lf.appearAt + 0.14), g) *
                smoothstep(0.2, 0.7, prog);
              if (lp <= 0.02) continue;

              const flutter = reducedMotionRef.current
                ? 0
                : Math.sin(tSec * 2.1 + lf.phase) * 0.09 + wind * 3.0;
              const dist = lf.dist * treeScale * lerp(0.5, 1.0, lp);
              const lx = tipX + Math.cos(lf.angle) * dist;
              const ly = tipY + Math.sin(lf.angle) * dist * 0.78;
              const rx = lf.sizeX * treeScale * lerp(0.35, 1.06, lp);
              const ry = lf.sizeY * treeScale * lerp(0.35, 1.06, lp);

              ctx.save();
              ctx.translate(lx, ly);
              ctx.rotate(lf.angle + flutter);
              ctx.beginPath();
              // Pointed neem leaflet
              ctx.moveTo(-rx, 0);
              ctx.quadraticCurveTo(-rx * 0.1, -ry * 2.1, rx * 1.15, 0);
              ctx.quadraticCurveTo(-rx * 0.1, ry * 2.1, -rx, 0);
              ctx.fill();
              ctx.restore();
            }
          }
        }

        ctx.restore();
      }

      // 4. Stratified Living Soil Cross-Section
      const soilTopY = groundY;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, soilTopY + 3 * dpr);
      ctx.bezierCurveTo(
        W * 0.18,
        soilTopY - 3 * dpr,
        W * 0.36,
        soilTopY - 8 * dpr,
        W * 0.5,
        soilTopY - 9 * dpr
      );
      ctx.bezierCurveTo(
        W * 0.64,
        soilTopY - 8 * dpr,
        W * 0.82,
        soilTopY - 2 * dpr,
        W,
        soilTopY + 4 * dpr
      );
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();

      const soilGrad = ctx.createLinearGradient(0, soilTopY - 10 * dpr, 0, H);
      soilGrad.addColorStop(0, '#5E3E29'); // dry warm red-brown top crust
      soilGrad.addColorStop(0.18, '#462D1D'); // aerated fertile topsoil
      soilGrad.addColorStop(0.55, '#311E13'); // damp humus loam
      soilGrad.addColorStop(1, '#1D130C'); // deep subsoil
      ctx.fillStyle = soilGrad;
      ctx.fill();

      // Clip interior for strata, clods, moisture glow, seed, and roots
      ctx.clip();

      // Subtle terracotta soil horizon wave band
      const bandGrad = ctx.createLinearGradient(0, soilTopY + H * 0.08, 0, H);
      bandGrad.addColorStop(0, 'rgba(130, 74, 46, 0.26)');
      bandGrad.addColorStop(1, 'rgba(130, 74, 46, 0)');
      ctx.fillStyle = bandGrad;
      ctx.beginPath();
      ctx.moveTo(0, soilTopY + H * 0.1);
      ctx.bezierCurveTo(
        W * 0.3,
        soilTopY + H * 0.06,
        W * 0.7,
        soilTopY + H * 0.13,
        W,
        soilTopY + H * 0.08
      );
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // Moisture & nourishment halo radiating from seed/root bed
      const moistureStrength = smoothstep(0.05, 0.32, g) * 0.26 + pulse * 0.28;
      if (moistureStrength > 0.01) {
        const mRad = treeScale * (0.16 + g * 0.16 + (1 - pulse) * 0.05);
        const mGrad = ctx.createRadialGradient(
          originX,
          soilTopY + treeScale * 0.06,
          4,
          originX,
          soilTopY + treeScale * 0.06,
          mRad
        );
        mGrad.addColorStop(0, `rgba(118, 178, 128, ${moistureStrength * 0.55})`);
        mGrad.addColorStop(0.6, `rgba(60, 120, 82, ${moistureStrength * 0.2})`);
        mGrad.addColorStop(1, 'rgba(30, 20, 14, 0)');
        ctx.fillStyle = mGrad;
        ctx.fillRect(0, soilTopY - 12 * dpr, W, H - soilTopY + 12 * dpr);
      }

      // Soil furrow pocket (Stage 0-1 texture)
      for (let i = 0; i < clods.length; i++) {
        const cl = clods[i];
        const cx = W * 0.5 + cl.x * W * 0.5;
        const cy = soilTopY + cl.y * H * 0.85;
        const cr = cl.r * treeScale * 0.85;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(cl.rot);
        ctx.fillStyle =
          cl.tone < 0.35
            ? 'rgba(138, 92, 62, 0.32)'
            : cl.tone < 0.7
              ? 'rgba(42, 26, 17, 0.45)'
              : 'rgba(176, 144, 114, 0.22)';
        ctx.beginPath();
        ctx.ellipse(0, 0, cr, cr * 0.65, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Underground root network
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 0; i < roots.length; i++) {
        const rt = roots[i];
        const rp = smoothstep(rt.startAt, rt.endAt, g);
        if (rp <= 0.01) continue;

        const totalSegs = rt.pts.length - 1;
        const exact = rp * totalSegs;
        const fullSegs = Math.floor(exact);
        const frac = exact - fullSegs;

        ctx.strokeStyle = i === 0 ? '#D4BA95' : '#BEA17B';
        ctx.globalAlpha = 0.78;
        ctx.lineWidth = Math.max(0.8 * dpr, rt.width * treeScale * lerp(0.55, 1.05, rp));
        ctx.beginPath();
        ctx.moveTo(originX + rt.pts[0].x * treeScale, soilTopY + rt.pts[0].y * treeScale);
        for (let s = 1; s <= fullSegs; s++) {
          ctx.lineTo(originX + rt.pts[s].x * treeScale, soilTopY + rt.pts[s].y * treeScale);
        }
        if (fullSegs < totalSegs) {
          const a = rt.pts[fullSegs];
          const b = rt.pts[fullSegs + 1];
          ctx.lineTo(
            originX + lerp(a.x, b.x, frac) * treeScale,
            soilTopY + lerp(a.y, b.y, frac) * treeScale
          );
        }
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Seed resting in moist soil furrow (visible clearly in Stage 1, fades as trunk forms)
      const seedIn = smoothstep(0.03, 0.14, g);
      const seedOut = 1 - smoothstep(0.46, 0.65, g);
      if (seedIn > 0.02 && seedOut > 0.02) {
        const sx = originX;
        const sy = soilTopY + treeScale * SEED_DEPTH;
        const sr = treeScale * 0.032 * lerp(0.6, 1.05, seedIn);
        ctx.save();
        ctx.translate(sx, sy);
        ctx.globalAlpha = seedIn * seedOut;
        ctx.rotate(-0.35);

        // Warm subtle aura
        const sGlow = ctx.createRadialGradient(0, 0, 1, 0, 0, sr * 2.2);
        sGlow.addColorStop(0, `rgba(229, 200, 140, ${0.26 + pulse * 0.35})`);
        sGlow.addColorStop(1, 'rgba(229, 200, 140, 0)');
        ctx.fillStyle = sGlow;
        ctx.beginPath();
        ctx.arc(0, 0, sr * 2.2, 0, Math.PI * 2);
        ctx.fill();

        // Organic seed hull
        ctx.beginPath();
        ctx.moveTo(0, -sr * 1.15);
        ctx.bezierCurveTo(sr * 1.05, -sr * 0.6, sr * 1.0, sr * 0.85, 0, sr * 1.05);
        ctx.bezierCurveTo(-sr * 0.95, sr * 0.85, -sr * 0.98, -sr * 0.5, 0, -sr * 1.15);
        ctx.fillStyle = '#C99B62';
        ctx.fill();
        ctx.strokeStyle = '#734E29';
        ctx.lineWidth = Math.max(1, 1.4 * dpr);
        ctx.stroke();

        // Seed seam highlight
        ctx.strokeStyle = '#E8CB9B';
        ctx.lineWidth = Math.max(0.8, 1 * dpr);
        ctx.beginPath();
        ctx.moveTo(-sr * 0.12, -sr * 0.72);
        ctx.quadraticCurveTo(sr * 0.2, 0, -sr * 0.08, sr * 0.72);
        ctx.stroke();

        ctx.restore();
      }

      // Fresh top-edge crust highlight
      ctx.strokeStyle = 'rgba(182, 134, 92, 0.36)';
      ctx.lineWidth = 2.2 * dpr;
      ctx.beginPath();
      ctx.moveTo(0, soilTopY + 3 * dpr);
      ctx.bezierCurveTo(
        W * 0.18,
        soilTopY - 3 * dpr,
        W * 0.36,
        soilTopY - 8 * dpr,
        W * 0.5,
        soilTopY - 9 * dpr
      );
      ctx.bezierCurveTo(
        W * 0.64,
        soilTopY - 8 * dpr,
        W * 0.82,
        soilTopY - 2 * dpr,
        W,
        soilTopY + 4 * dpr
      );
      ctx.stroke();

      ctx.restore();

      // Subtle grass blades along the farm soil ridge (adds documentary grounding)
      ctx.strokeStyle = '#536D47';
      ctx.lineCap = 'round';
      for (let i = 0; i < 24; i++) {
        const frac = (i + 0.5) / 24;
        const gx = frac * W;
        if (Math.abs(gx - originX) < W * 0.055) continue;
        const ridgeLift = Math.sin(frac * Math.PI) * 8 * dpr;
        const gy = soilTopY + 2 * dpr - ridgeLift;
        const gh = (6 + (i % 3) * 4 + g * 5) * dpr;
        ctx.lineWidth = 1.3 * dpr;
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.quadraticCurveTo(
          gx + wind * 80 * dpr + (i % 2 === 0 ? 3 : -3) * dpr,
          gy - gh * 0.6,
          gx + wind * 140 * dpr + (i % 2 === 0 ? 5 : -5) * dpr,
          gy - gh
        );
        ctx.stroke();
      }

      // 5. Point-addition ripple ring above soil
      if (pulse > 0.02) {
        ctx.save();
        const r = (1 - pulse) * treeScale * 0.36 + 10 * dpr;
        ctx.strokeStyle = `rgba(118, 174, 108, ${pulse * 0.52})`;
        ctx.lineWidth = 1.6 * dpr;
        ctx.beginPath();
        ctx.ellipse(originX, soilTopY - 4 * dpr, r, r * 0.22, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 5b. Green Points falling as golden drops and soaking into the root bed
      if (dropsRef.current.length > 0) {
        const alive: PointDrop[] = [];
        for (const d of dropsRef.current) {
          d.t += dt / d.dur;
          if (d.t >= 1) continue;
          alive.push(d);
          if (d.t <= 0) continue;
          const e = d.t * d.t;
          const dx =
            originX + d.fromX * treeScale * (1 - e) + Math.sin(d.t * Math.PI) * d.bend * treeScale;
          const dy = lerp(groundY - d.fromY * treeScale, soilTopY + treeScale * SEED_DEPTH, e);
          const r = d.size * dpr * (1 - e * 0.45);
          const glow = ctx.createRadialGradient(dx, dy, 0, dx, dy, r * 3.4);
          glow.addColorStop(0, 'rgba(255, 226, 120, 0.55)');
          glow.addColorStop(1, 'rgba(255, 226, 120, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(dx, dy, r * 3.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#E9A92B';
          ctx.beginPath();
          ctx.moveTo(dx, dy - r * 2.1);
          ctx.quadraticCurveTo(dx + r * 1.3, dy, dx, dy + r);
          ctx.quadraticCurveTo(dx - r * 1.3, dy, dx, dy - r * 2.1);
          ctx.fill();
        }
        dropsRef.current = alive;
      }

      // 6. Celebration drifting botanical leaves & golden pollen when mature tree reached (g >= 0.96)
      if (!reducedMotionRef.current && (g >= 0.96 || pulse > 0.45)) {
        const targetCount = g >= 0.96 ? (layout.celebrate ? 70 : 18) : 8;
        if (fallingLeavesRef.current.length < targetCount && Math.random() < (layout.celebrate ? 0.8 : 0.24)) {
          fallingLeavesRef.current.push({
            x: originX + (Math.random() - 0.5) * treeScale * 0.72,
            y: groundY - treeScale * (0.48 + Math.random() * 0.36),
            vx: -10 + Math.random() * 26,
            vy: 16 + Math.random() * 20,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 2.2,
            size: (4.5 + Math.random() * 4.5) * dpr,
            swayPhase: Math.random() * Math.PI * 2,
            color: CELEBRATION_COLORS[Math.floor(Math.random() * CELEBRATION_COLORS.length)],
            alpha: 0.9,
          });
        }
      }

      const nextLeaves: FallingLeaf[] = [];
      for (let i = 0; i < fallingLeavesRef.current.length; i++) {
        const fl = fallingLeavesRef.current[i];
        fl.x += (fl.vx + Math.sin(tSec * 2 + fl.swayPhase) * 20) * dt * dpr;
        fl.y += fl.vy * dt * dpr;
        fl.rot += fl.vrot * dt;
        if (fl.y > groundY + 12 * dpr) {
          fl.alpha -= dt * 1.4;
        }
        if (fl.alpha > 0.02) {
          ctx.save();
          ctx.translate(fl.x, fl.y);
          ctx.rotate(fl.rot);
          ctx.globalAlpha = Math.max(0, fl.alpha);
          ctx.fillStyle = fl.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, fl.size, fl.size * 0.42, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          nextLeaves.push(fl);
        }
      }
      fallingLeavesRef.current = nextLeaves;

      if (onScreen) rafId = requestAnimationFrame(drawFrame);
    }

    rafId = requestAnimationFrame(drawFrame);

    // Rest while scrolled out of view
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === onScreen) return;
      onScreen = entry.isIntersecting;
      cancelAnimationFrame(rafId);
      if (onScreen) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(drawFrame);
      }
    });
    io.observe(canvas);

    return () => {
      io.disconnect();
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [pointsMotion, zoomMotion]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Animated botanical growth view showing ${Math.round(points)} of 1,000 Green Points`}
      className={`block w-full h-full ${className}`}
    />
  );
}
