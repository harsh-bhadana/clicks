# Clicks — Photography Showcase

[![CI](https://github.com/harsh-bhadana/clicks/actions/workflows/ci.yml/badge.svg)](https://github.com/harsh-bhadana/clicks/actions/workflows/ci.yml)
[![Live Demo](https://img.shields.io/badge/demo-clicks--nine.vercel.app-000000?style=flat&logo=vercel)](https://clicks-nine.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?style=flat&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

![Lighthouse Performance](https://img.shields.io/badge/Performance-99-00C853?style=flat&logo=lighthouse&logoColor=white)
![Lighthouse Accessibility](https://img.shields.io/badge/Accessibility-100-00C853?style=flat&logo=lighthouse&logoColor=white)
![Lighthouse Best Practices](https://img.shields.io/badge/Best%20Practices-100-00C853?style=flat&logo=lighthouse&logoColor=white)
![Lighthouse SEO](https://img.shields.io/badge/SEO-100-00C853?style=flat&logo=lighthouse&logoColor=white)

**Clicks** is a minimal, immersive photography showcase built around a toroidal interactive grid slider. It pairs a content-first dark aesthetic (`Chelsea Market` display typography, smooth intro dissolve, directional lightbox transitions) with hardened serverless architecture and zero-jank GPU animations.

**[Live Site → clicks-nine.vercel.app](https://clicks-nine.vercel.app)**

## Key Features

- **Dynamic Toroidal Slide Grid:** Responsive `4×3` desktop and `3×4` mobile grid that shifts rows, columns, or diagonals every 4 seconds using a seamless 13th wrapping cell.
- **Diagonal Circle Morphing:** Diagonal shifts morph cells into circles scaled to `0.707` for collision-free sliding.
- **Blur-to-Black Shuffle & Seamless Intro:** Full-screen `CLICKS` intro with a center-expanding glow bar that dissolves into staggered tiles, plus a blur-to-black shuffle transition and Pause/Play control.
- **Symmetric Ambient Glows:** Multi-stop radial gradients centered behind the grid that pulse during shifts without expensive CSS blur filters.
- **Immersive Lightbox:** Directional prev/next slide transitions, swipe gestures on mobile, unified floating pill toolbar, native Web Share / copy link, and slide-up mobile EXIF sheet with city-level GPS link.
- **Custom Interactive Cursor:** Fine-pointer-only cursor with `data-cursor-ignore` opt-out for compact toolbars.
- **Hardened Stealth Admin Console:** Hash-fragment authentication (`/admin#<SECRET>`) with zero visible login forms and an indistinguishable `404` gate for regular visitors.

## Engineering Highlights

- **Animation Performance:** Replaced `blur-[140px]` divs and `backdrop-blur-md` overlays with multi-stop radial gradients, dropped animated cell blur filters, switched cursor hover to `scale`, and preloaded pooled images off-screen.
- **Correctness & State Integrity:** Ref-decoupled shift interval, atomic cell transform resets, deduplicated pool swapping, and fixed anti-diagonal displaced/wrapped index math covered by unit tests.
- **Security Hardening:** SHA-256 `timingSafeEqual` secret checks, 7-day HMAC-SHA256 expiring `HttpOnly; Secure; SameSite=Strict` cookies with `ADMIN_SESSION_VERSION` revocation, server-side RSC gating, `Origin` verification, optional **Upstash Redis REST** distributed login rate limiting (with in-memory fallback), baseline security headers (`nosniff`, `DENY`, `Referrer-Policy`, `Permissions-Policy`), malformed JSON rejection, raster MIME allowlist + magic-byte signature checks, Blob delete URL allowlisting, metadata sanitization, and city-level GPS rounding.
- **Accessibility, SEO & Reliability:** Global `<MotionConfig reducedMotion="user">` + CSS reduced-motion fallback, keyboard-focusable tiles, dialog/live-region semantics in `Lightbox`, `status` semantics on `IntroLoader`, dynamic `opengraph-image.tsx`, `robots.ts`, `manifest.ts`, `sitemap.ts`, `Photograph` JSON-LD on `/photo/[id]`, `global-error.tsx`, and `/api/health` uptime endpoint.
- **CI/CD & Dependency Hygiene:** Automated GitHub Actions workflow (`format:check`, `eslint`, `tsc --noEmit`, `vitest run`, `npm audit --omit=dev`), Playwright E2E smoke workflow, and weekly grouped Dependabot updates.

## Architecture Flow

```mermaid
flowchart LR
    U[Visitor / Admin] -->|GET /| P[Next.js Server Component]
    P -->|unstable_cache tag: gallery| B[(Vercel Blob)]
    P --> H[HomeClient + useGridEngine]
    U -->|GET /admin#SECRET| G[AdminAuthGate]
    G -->|strip hash + POST /api/admin| A[HMAC Cookie + timingSafeEqual]
    A -->|HttpOnly 7d Cookie| AD[Admin / Upload Console]
    AD -->|MIME + magic bytes| UP[/api/admin/upload/]
    UP -->|put + revalidateTag| B
```

## Stealth Admin Access

No login form or admin link is exposed to regular visitors. Anyone opening `/admin` or `/admin/upload` without a valid session cookie receives a standard `404 Not Found` (and zero admin RSC payload is sent).

To sign in from a phone or desktop, bookmark:

```text
https://clicks-nine.vercel.app/admin#<ADMIN_SECRET>
```

The `#<ADMIN_SECRET>` fragment is never sent in HTTP requests, server logs, or `Referer` headers. The client strips it immediately via `history.replaceState` and exchanges it for a 7-day signed `HttpOnly` cookie.

## Tech Stack

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router, Turbopack) + [React 19](https://react.dev/)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **Animations:** [Framer Motion](https://www.framer.com/motion/)
- **Storage & Hosting:** [Vercel Blob](https://vercel.com/docs/storage/vercel-blob) & [Vercel](https://vercel.com/)
- **Testing & Tooling:** [Vitest](https://vitest.dev/), [Playwright](https://playwright.dev/), Testing Library, ESLint, Prettier, Husky

## Documentation

- [**Architecture Overview**](docs/ARCHITECTURE.md): Data flow, animation engine, and security model.
- [**Component Guide**](docs/COMPONENTS.md): Props and responsibilities for core UI components.

## Getting Started

1. **Install dependencies:**

```bash
npm install
```

2. **Configure environment variables:**

Copy `.env.example` to `.env.local` and set:

```env
BLOB_READ_WRITE_TOKEN="your_vercel_blob_token"
ADMIN_SECRET="your_random_32_byte_hex_secret"
# Optional: bump to revoke all active admin sessions immediately
ADMIN_SESSION_VERSION="1"
# Optional: Upstash Redis REST credentials for distributed serverless rate limiting
# UPSTASH_REDIS_REST_URL="https://xxxx.upstash.io"
# UPSTASH_REDIS_REST_TOKEN="your_upstash_token"
```

3. **Run locally:**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Verification Commands

```bash
npm run format:check
npm run lint
npx tsc --noEmit
npm test
npm run test:e2e # runs Playwright smoke tests against BASE_URL (default: live site)
```

## Deployment

Deploy on [Vercel](https://vercel.com/) and configure `BLOB_READ_WRITE_TOKEN` and `ADMIN_SECRET` in project environment variables. Optionally set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` for distributed rate limiting across serverless cold starts, add a Vercel WAF rate-limit rule on `/api/admin`, and point uptime monitoring at `/api/health`.

---

_Built for photography and high-craft web engineering._
