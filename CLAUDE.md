# CLAUDE.md

## Purpose
Personal portfolio of Adrián de Jesús García Cornejo (Frontend developer). Static site with home sections (Hero, About, Skills, Projects, Contact) and a privacy notice page.

## Tech stack
- Astro 5 + React 19 islands
- Tailwind CSS 4 (via `@tailwindcss/vite`)
- GSAP and Framer Motion for animations
- `lucide-astro` icons (Astro) and `lucide-react` (React islands) — use icons, not emojis, in the UI
- Three.js + `@react-three/fiber` + `@react-three/drei` + `@react-three/postprocessing` (bloom) for the 3D Christmas tree

## Commands
- `npm install` — install dependencies
- `npm run dev` — dev server at `localhost:4321`
- `npm run build` — production build to `dist/`
- `npm run preview` — preview the build

## Architecture
- `src/pages/` — routes (`index`, `about`, `projects`, `contact`, `aviso-de-privacidad`, `navidad`)
- `src/components/` — page sections; `src/components/ui/` — reusable Badge/Button/Card. Button styles live in `ui/buttonStyles.ts` (`buttonClasses(variant, size)`, `INPUT_CLASSES`), shared by `Button.astro` and React islands — use it for every button so the look stays consistent (square corners, theme tokens, no gradients).
- `src/layouts/Layout.astro` — base HTML layout
- `src/styles/global.css` — theme tokens (`text-ink`, `text-ink-dim`, `text-accent`, …). Add `.theme-dark` to a subtree to force the dark palette there (used by the always-night `/navidad` scene).
- `src/scripts/` — client scripts (e.g. tilt effect)
- `src/components/christmas/` — procedural 3D Christmas tree (React island). All sizes, colors, counts and light/bloom settings live in `treeConfig.ts`. Bulbs are one `instancedMesh` (keep it that way for mobile performance); the sky is drawn in-scene (`SceneAtmosphere.tsx`) because bloom needs an opaque frame. The countdown (`ChristmasCountdown.tsx`, pure date logic in `countdown.ts`) uses the visitor's local time: counts to Dec 25, shows "¡Hoy es Navidad!" that day (and triggers the tree celebration if it ticks over live), then counts to New Year from Dec 26. It renders only after mount to avoid SSR/hydration mismatches.
- Shareable dedications on `/navidad`: `?de=<from>&para=<to>&msg=<message>` (logic in `dedication.ts`: sanitizing, 30/200 char limits to keep QR codes scannable, URL building). Nothing is stored server-side; the message lives only in the URL. A link with a dedication shows `GiftIntro` → `DedicationCard`; opening the gift is the user gesture that starts the music. `DedicationCreator` (imported statically on purpose: a lazy chunk that fails to load, e.g. after a redeploy, blanked the whole page) builds the link and a downloadable 1080×1350 QR card (`qrCard.ts`).
- Music: `musicBox.ts` synthesizes a music box with Web Audio and loops public-domain carols from `carols.ts` (no audio files). Browsers require a click before audio; use `useMusicBox().play()` only from user events. Rendered only on `/navidad` (full-screen page meant for the Instagram bio link).

## Conventions
- UI copy is in Spanish.
- Contact data (email `contacto@adriangarciacornejo.com`, phone `+52 771 120 4655`) is hardcoded in Header, Hero, Contact, Footer and `aviso-de-privacidad.astro` — update all of them together.
- The privacy notice holds the full fiscal address; the Footer shows only the city.
- The Footer credits ArriendaFacil (https://arriendafacilmx.com) as a product of the author.
- Christmas season theme for the Hero only (snow `HeroSnow.astro`, garland frame `HeroChristmasFrame.astro`, warm glow, and `ChristmasBadge.astro` with days left that opens `/navidad` in a new tab). It switches on automatically: an inline script in `Layout.astro` sets `<html data-season="christmas">` before first paint when the date is inside `CHRISTMAS_SEASON` (`src/config/season.ts`, Dec 1 – Jan 6). Use `.season-only` / `.season-hide` (in `global.css`) to show or hide elements by season. Preview out of season with `?season=christmas`.
