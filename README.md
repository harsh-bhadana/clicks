# Clicks

[![CI](https://github.com/harsh-bhadana/clicks/actions/workflows/ci.yml/badge.svg)](https://github.com/harsh-bhadana/clicks/actions/workflows/ci.yml)
[![Live Demo](https://img.shields.io/badge/demo-clicks--nine.vercel.app-000000?style=flat&logo=vercel)](https://clicks-nine.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?style=flat&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

![Lighthouse Performance](https://img.shields.io/badge/Performance-99-00C853?style=flat&logo=lighthouse&logoColor=white)
![Lighthouse Accessibility](https://img.shields.io/badge/Accessibility-100-00C853?style=flat&logo=lighthouse&logoColor=white)
![Lighthouse Best Practices](https://img.shields.io/badge/Best%20Practices-100-00C853?style=flat&logo=lighthouse&logoColor=white)
![Lighthouse SEO](https://img.shields.io/badge/SEO-100-00C853?style=flat&logo=lighthouse&logoColor=white)

**Clicks** is an animated photo-showcasing gallery built with all the essentials of a production-grade web application — smooth interactive transitions, responsive desktop and mobile experiences, hardened serverless security, accessibility, SEO, automated testing, and CI/CD.

**[Live Site → clicks-nine.vercel.app](https://clicks-nine.vercel.app)**

## What It Offers

- **Animated Photo Gallery:** Continuously shifts rows, columns, and diagonals seamlessly across the viewport, with pause/resume and shuffle controls so visitors can explore at their own pace.
- **Full-Screen Photo Viewer:** Open any photograph into a lightbox with directional navigation, touch swipe gestures on mobile, keyboard shortcuts, photo metadata/EXIF details, city-level location links, and native sharing or copy-link support.
- **Dedicated Photo Pages:** Every photograph has its own shareable URL (`/photo/[id]`) with rich social previews and structured metadata.
- **Private Admin & Upload Console:** Hidden behind a stealth hash-fragment authentication flow with zero public login forms, batch image management, metadata editing, client-side image compression, and automatic EXIF extraction.

## Production-Grade Essentials

- **Performance:** Next.js image optimization (AVIF/WebP), off-screen preloading, async decoding, GPU-friendly animations, and cached server-side gallery fetching with on-demand tag revalidation.
- **Security:** Constant-time secret verification (`timingSafeEqual` over SHA-256 digests), expiring HMAC-SHA256 `HttpOnly; Secure; SameSite=Strict` session cookies with version-based revocation, server-side route gating returning `404` to unauthenticated visitors, `Origin` checks, optional distributed **Upstash Redis** rate limiting (with in-memory fallback), strict security headers, malformed JSON rejection, MIME + magic-byte upload validation, Blob URL allowlisting, metadata sanitization, and city-level GPS rounding.
- **Accessibility:** Honors OS `prefers-reduced-motion`, keyboard-focusable gallery tiles, modal dialog semantics, keyboard navigation (`Escape`, arrow keys, `I`), and live-region announcements.
- **SEO & PWA:** Dynamic OpenGraph preview image, per-photo canonical URLs and `schema.org/Photograph` JSON-LD, `robots.txt`, dynamic `sitemap.xml`, and standalone web app manifest.
- **Reliability & Monitoring:** Global and route-level error boundaries plus a secret-free `/api/health` endpoint ready for uptime monitors.
- **Testing & CI/CD:** GitHub Actions CI (`format:check`, `eslint`, `tsc --noEmit`, `vitest run`, `npm audit --omit=dev`), Playwright desktop/mobile E2E smoke tests, and weekly grouped Dependabot updates.

## Architecture Overview

```mermaid
flowchart LR
    U[Visitor / Admin] -->|GET /| P[Next.js Server Component]
    P -->|cached + tagged| B[(Vercel Blob)]
    P --> H[Interactive Gallery]
    U -->|GET /admin#SECRET| G[AdminAuthGate]
    G -->|strip hash + POST /api/admin| A[HMAC Cookie + Rate Limit]
    A -->|HttpOnly Session| AD[Admin / Upload Console]
    AD -->|MIME + magic bytes| UP[/api/admin/upload/]
    UP -->|save + revalidate| B
```

## Stealth Admin Access

No login form or admin link is exposed to regular visitors. Opening `/admin` or `/admin/upload` without a valid session cookie returns `404 Not Found` without leaking any admin payload.

To sign in from desktop or mobile, open or bookmark:

```text
https://clicks-nine.vercel.app/admin#<ADMIN_SECRET>
```

The `#<ADMIN_SECRET>` fragment is never sent in HTTP requests, server logs, or `Referer` headers. The client strips it immediately and exchanges it for a 7-day signed `HttpOnly` cookie.

## Tech Stack

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router, Turbopack) + [React 19](https://react.dev/)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Styling & Animation:** [Tailwind CSS v4](https://tailwindcss.com/) & [Framer Motion](https://www.framer.com/motion/)
- **Storage & Hosting:** [Vercel Blob](https://vercel.com/docs/storage/vercel-blob) & [Vercel](https://vercel.com/)
- **Rate Limiting (Optional):** [Upstash Redis](https://upstash.com/) (REST API)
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

Copy `.env.example` to `.env.local` and fill in:

```env
BLOB_READ_WRITE_TOKEN="your_vercel_blob_token"
ADMIN_SECRET="your_random_32_byte_hex_secret"
# Optional: bump to revoke all active admin sessions immediately
ADMIN_SESSION_VERSION="1"
# Optional: Upstash Redis REST credentials for distributed rate limiting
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

Deploy on [Vercel](https://vercel.com/) with `BLOB_READ_WRITE_TOKEN` and `ADMIN_SECRET` configured. Optionally add `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` for distributed rate limiting, a Vercel WAF rate-limit rule on `/api/admin`, and an uptime monitor targeting `/api/health`.
