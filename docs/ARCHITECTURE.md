# Architecture Overview — Clicks

"Clicks" is designed with a **content-first philosophy**, prioritizing GPU-friendly animations, seamless interactive shifts, hardened serverless security, and a clean, cinematic dark aesthetic to showcase photography.

## 🏗️ High-Level Tech Stack

- **Framework**: Next.js 16.5 (App Router, Turbopack) + React 19
- **Data Storage**: Vercel Blob (photos and `gallery/metadata.json`)
- **Styling**: Tailwind CSS v4 (dark theme, global `Chelsea Market` display typography)
- **Animations**: Framer Motion wrapped in `<MotionConfig reducedMotion="user">`
- **Rate Limiting (Optional)**: Upstash Redis REST pipeline with automatic in-memory fallback
- **Testing & CI**: Vitest (`vitest.config.mts`), Testing Library, Playwright E2E, GitHub Actions, Dependabot

## 📡 Data Flow

1. **Server-Side Retrieval (`app/page.tsx` & `app/lib/images.ts`)**:
    - Uses the `@vercel/blob` SDK to list all uploaded images under the `gallery/` prefix (`BLOB_READ_WRITE_TOKEN`).
    - Fetches `gallery/metadata.json` if present to merge custom metadata (titles, EXIF overrides, city-level GPS coordinates, and narratives).
    - Caches results with `unstable_cache` (`["gallery-images"]`, 1-hour revalidation, `gallery` tag for on-demand revalidation via `revalidateTag("gallery", "max")`).
    - Filters to valid image extensions (`.jpg`, `.jpeg`, `.png`, `.webp`, `.heic`, `.avif`) and sorts sequentially by numeric filename order.
    - Passes `GalleryImage[]` to `HomeClient` (or `PhotoPageClient` on `/photo/[id]`).

2. **Client-Side Orchestration (`app/HomeClient.tsx` & `app/hooks/useGridEngine.ts`)**:
    - Adapts viewport dimensions between desktop (`4×3` grid) and mobile (`3×4` grid).
    - Runs random row, column, or diagonal shifts every 4 seconds using a ref-decoupled interval (pauses cleanly when Lightbox is open, paused by user, intro is visible, or shuffling).
    - Uses stable slot keys (`key="slot-{idx}"`) and a 13th wrapping cell (`WrappingCell`) to animate toroidal wrap transitions without unmount flashes.
    - Pools off-screen images with deduplicated swapping and preloading.

3. **Typography & Styling (`app/layout.tsx` & `app/globals.css`)**:
    - Self-hosts only `Chelsea Market` via `next/font/google` (unused `Geist`, `Geist_Mono`, and `Inter` loads removed).
    - Maps `--font-chelsea-market` globally across display, sans, and mono tokens.
    - Includes a global `@media (prefers-reduced-motion: reduce)` CSS fallback alongside Framer Motion's `MotionProvider`.

## 🎨 Key Design Decisions

### Seamless Intro & Shuffle Transitions

- **`IntroLoader`**: Renders a full-screen `CLICKS` wordmark with a subtle center-expanding glow bar that smoothly blurs and dissolves into the staggered grid tiles once initial photos are ready (with `role="status"` and `aria-live="polite"`).
- **Blur-to-Black Shuffle**: Clicking `Shuffle` smoothly blurs images to black, swaps the grid pool atomically, and deblurs the new set.

### Toroidal Rubik's Shifting

- **Row & Column Shifts**: Flat 2D translations (`x`, `y`) shift cells by 1 slot width/height, wrapping seamlessly.
- **Diagonal Shifts**: Cells in the top-left `3×3` region morph into circles scaled to `0.707` for collision-free diagonal sliding. Anti-diagonal displaced/wrapped index math is verified by unit tests in `app/HomeClient.test.tsx`.

### Symmetric Ambient Glows (`app/components/AmbientGlow.tsx`)

- Uses multi-stop radial gradients instead of heavy `blur-[140px]` CSS filters to eliminate frame drops and uneven gradient seams.
- Alternates between Purple/Blue, Emerald/Teal, and Rose/Amber palettes and locks active colors during shift pulses.

## ♿ Accessibility, SEO & Reliability

- **Accessibility**:
    - `MotionProvider` (`<MotionConfig reducedMotion="user">`) wraps the entire app.
    - `GridSlot` tiles act as keyboard-focusable buttons (`role="button"`, `tabIndex={0}`, `Enter`/`Space` activation, visible focus ring).
    - `Lightbox` exposes `role="dialog"`, `aria-modal="true"`, `aria-label`, keyboard shortcuts (`Escape`, `ArrowLeft`, `ArrowRight`, `I`), and an `aria-live="polite"` photo counter.
- **SEO & PWA**:
    - `app/robots.ts` allows `/` and disallows `/admin` and `/api/`, linking to `sitemap.xml`.
    - `app/sitemap.ts` generates dynamic photo URLs with graceful build-time fallback.
    - `app/manifest.ts` serves a standalone PWA manifest.
    - `app/opengraph-image.tsx` renders a dynamic 1200×630 branded OpenGraph image via `next/og`.
    - `app/photo/[id]/page.tsx` emits canonical URLs and XSS-safe `schema.org/Photograph` JSON-LD.
- **Reliability & Monitoring**:
    - `app/global-error.tsx` handles root layout errors; `app/error.tsx` uses a lightweight radial gradient glow instead of `blur-[120px]`.
    - `app/api/health/route.ts` provides a secret-free `GET /api/health` endpoint (`Cache-Control: no-store`) for uptime monitoring (e.g., UptimeRobot, Better Stack).

## 🛡️ Security & Stealth Admin Flow

1. **Stealth Hash-Fragment Authentication**:
    - No login form or admin link is exposed to regular visitors.
    - Opening `/admin#<ADMIN_SECRET>` (or `/admin/upload#<ADMIN_SECRET>`) causes `AdminAuthGate` to strip the fragment immediately via `history.replaceState` and exchange it via `POST /api/admin`.
    - URL fragments (`#...`) are never sent in HTTP requests, server logs, or `Referer` headers.
    - Secrets are verified in constant time (`crypto.timingSafeEqual` over SHA-256 digests) and exchanged for a 7-day HMAC-SHA256 signed `HttpOnly; Secure; SameSite=Strict` cookie (`app/lib/adminAuth.ts`). Bump `ADMIN_SESSION_VERSION` to revoke all active sessions immediately.
    - Unauthenticated requests to `/admin` or `/admin/upload` receive a standard `404` with zero admin RSC payload leaked.

2. **API Hardening & Rate Limiting**:
    - Global security headers (`next.config.ts`): `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
    - Admin routes add `Referrer-Policy: no-referrer`, `X-Robots-Tag: noindex, nofollow`, and `Cache-Control: no-store`.
    - `POST /api/admin` enforces `Origin` matching, returns HTTP `400` on malformed/non-object JSON bodies, sanitizes metadata maps (`app/lib/adminValidation.ts`), and allowlists Blob deletion URLs (protecting `gallery/metadata.json`).
    - Distributed login rate limiting via **Upstash Redis REST** (`checkLoginRateLimitAsync`, configured by `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`), gracefully falling back to an in-memory limiter if unset or unreachable.
    - Upload endpoint (`app/lib/uploadValidation.ts`) validates raster MIME types and magic-byte signatures (blocking SVG/HTML spoofing).
    - Extracted GPS coordinates are rounded to 2 decimal places (`~1.1 km` city-level accuracy) before storage.

3. **Client-Side Compression & EXIF Extraction**:
    - Off-screen HTML Canvas scales uploads down to max `1600px` and compresses to WebP/JPEG before upload.
    - `exifr` extracts camera make/model, lens, aperture, shutter speed, ISO, focal length, exposure bias, dimensions, and GPS tags.

## 🚀 Performance & Verification

- **Image Optimization**: `next.config.ts` enables `["image/avif", "image/webp"]`; `Lightbox.tsx` uses Next.js image optimization (removed `unoptimized`). Grid images preload off-screen and use `decoding="async"`.
- **Automated Checks**:
    - GitHub Actions CI (`ci.yml`): Prettier `format:check`, ESLint, `tsc --noEmit`, `vitest run` (11 test files, 44 tests), and `npm audit --omit=dev`.
    - Playwright E2E (`e2e.yml` + `e2e/smoke.spec.ts`): desktop/mobile smoke tests covering the gallery, Lightbox, stealth admin `404` gate, `/api/health`, `/robots.txt`, and `/manifest.webmanifest`.
    - Dependabot weekly grouped updates.
