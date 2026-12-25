# Earthly — Frontend (`goearthlygreen.com`)

Frontend-first MVP build of the **Earthly Green Points & QR Tree Tracker** described in the project specification.

## Stack

- React 19 + TypeScript + Vite 6
- Tailwind CSS v4
- Framer Motion (editorial transitions & reveal timing)
- Lenis (smooth vertical scrolling)
- Custom high-DPI procedural HTML5 Canvas botanical growth engine (no Lottie files)
- React Router v7

## Routes

- `/` — Scroll-driven opening scene (`GrowthScene.tsx`): the headline stands over bare soil, the planting reel drops into the ground as a seed, and scrolling grows it from 0 to 1,000 points through all five stages. Then About, how it works along a drawn root, Earthly Farmlands, sample tree registry, and DPDP privacy summary.
- `/register` — WhatsApp-active mobile number onboarding, Full Name, optional Instagram handle, explicit unbundled DPDP consent checkbox (`v1.0_2027`), and 4-digit WhatsApp OTP verification.
- `/login` — WhatsApp-active mobile sign-in with 4-digit OTP.
- `/q/:token` — Single-use QR entry point that extracts and preserves `qr_token` in `sessionStorage`, redirects unauthenticated users through onboarding, and redeems atomically on verification.
- `/dashboard` — Customer Growth Dashboard featuring the procedural soil-to-tree Canvas animation, rollover math engine (`lifetime_points mod 1000`), fallback code redemption with 409 double-claim guard, interactive stage simulation controls, a full-screen replay of the whole growth when a tree is earned (`TreeUnlockCinematic.tsx`), Tree Dedication capture modal, and **My Trees** field records.
- `/admin` — Internal operations preview for generating unambiguous QR token CSV batches (excluding `0, O, I, 1`) and confirming field plantings with GPS coordinates and photography.

## Dropping in MP4 Video Clips for the Hero Reel

The hero cycles 4 planting photographs inside a leaf-shaped frame. To swap any chapter to a real `.mp4` clip:

1. Place your compressed looping clips in `public/media/` (for example `hero-soil.mp4`, `hero-sprout.mp4`, `hero-sapling.mp4`, `hero-canopy.mp4`).
2. Add `videoSrc: '/media/hero-soil.mp4'` to the matching entry in `HERO_CHAPTERS` inside `src/lib/earthlyData.ts`. The existing photographs automatically remain as instant `poster` frames.

## Running Locally

```bash
npm install
npm run dev
```

Frontend preview mode uses mock WhatsApp OTP code `4819` and includes sample unclaimed pack codes (`E8K2-M9X4`, `R7N3-W5Q8`, `V4H9-T2K6`) plus a one-click preview member account (`Arjun Patel · 450 pts`).

## Compliance Notes

- Strict Amazon Marketplace compliance: no storefront links, buy buttons, coupons, or review solicitation prompts.
- DPDP Act alignment: minimal personal data fields, explicit consent state, UTC timestamp, and terms version (`v1.0_2027`) persisted in browser state ready to wire straight into FastAPI + DynamoDB.
