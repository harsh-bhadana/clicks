# Component Documentation — Clicks

Detailed overview of the React components and helpers powering the Clicks experience.

## 🏠 `HomeClient.tsx` (Container)

The main client-side orchestrator for the photography showcase grid.

### Key Features

- **Toroidal Shifting Engine**: Coordinates row, column, and diagonal shifts via `useGridEngine`, pausing automatically when paused by the user, during the intro, while shuffling, or while the Lightbox is open.
- **Dynamic Grid Sizing**: Switches between desktop `4×3` and mobile `3×4` layouts with square slots.
- **Playback & Shuffle Controls**: Provides `Pause`/`Play` and a blur-to-black `Shuffle` transition in a thumb-friendly mobile dock and minimal desktop controls.
- **Intro & Ambient Glow Integration**: Coordinates `IntroLoader` dismissal on initial image readiness and feeds shift state into `AmbientGlow`.

---

## ✨ `IntroLoader.tsx`

Full-screen introductory overlay matching `app/loading.tsx` to avoid black flashes on mount.

### Props

- `progress`: `number` (0–1 readiness of initial grid images)

### Features

- Displays the `CLICKS` wordmark with a subtle center-expanding glow bar that breathes and dissolves into the staggered grid tiles.
- Exposes `role="status"`, `aria-live="polite"`, and `aria-label="Loading photography gallery"` for assistive technology.

---

## ♿ `MotionProvider.tsx`

Global Framer Motion configuration wrapper mounted in `app/layout.tsx`.

### Features

- Wraps children in `<MotionConfig reducedMotion="user">` so animations automatically honor OS/browser `prefers-reduced-motion` preferences.

---

## 🧩 `GridSlot.tsx`

Individual interactive photo tile inside the gallery grid.

### Props

- `image`: `GalleryImage`
- `borderRadius`: `string`
- `isMorphing`: `boolean`
- `index`: `number` (first 6 tiles receive `priority`)
- `onClick`: `() => void`
- `onImageReady?`: `() => void`

### Features

- Keyboard-focusable button semantics (`role="button"`, `tabIndex={0}`, `aria-label`, `Enter`/`Space` activation, visible `focus-visible` ring).
- Touch press feedback (`whileTap`) and `decoding="async"` for smooth scrolling/shifting.

---

## 🔍 `Lightbox.tsx`

Full-screen immersive viewer for individual photographs.

### Props

- `image`: `GalleryImage | null`
- `onClose`: `() => void`
- `onPrev`: `() => void`
- `onNext`: `() => void`
- `totalImages?`: `number`
- `currentIndex?`: `number`
- `preloadUrls?`: `{ prev?: string; next?: string }`

### Features

- **Accessible Modal Dialog**: Uses `role="dialog"`, `aria-modal="true"`, `aria-label`, and an `aria-live="polite"` / `aria-atomic="true"` photo counter.
- **Unified Floating Pill Toolbar**: Provides Prev, counter, Next, Info toggle (`I`), and native Web Share / copy-link action with visual confirmation.
- **Swipe & Keyboard Navigation**: Supports horizontal swipe (prev/next), swipe-down-to-close on mobile, and `ArrowLeft`/`ArrowRight`/`Escape`/`I` on desktop.
- **Optimized Images**: Uses Next.js `Image` optimization (AVIF/WebP via `next.config.ts`; `unoptimized` removed) and preloads adjacent images.
- **EXIF Drawer**: Toggles the `PhotoInfo` metadata overlay.

---

## 🖱️ `CustomCursor.tsx`

Fine-pointer-only interactive cursor overlay (suppressed on touch devices).

### Features

- **Smooth GPU Tracking**: Uses Framer Motion spring coordinates and `scale` transforms for zero-jank hovering.
- **Context-Aware Labels**: Displays uppercase labels from `data-cursor` attributes (`VIEW`, `PREVIOUS`, `NEXT`, `BACK`).
- **Toolbar Opt-Out**: Respects `data-cursor-ignore` so compact pill toolbars remain uncluttered.

---

## 🌟 `AmbientGlow.tsx`

Symmetric ambient lighting layer behind the main gallery grid.

### Props

- `glowColor1`: `string`
- `glowColor2`: `string`
- `isShifting`: `boolean`

### Features

- **Multi-Stop Radial Gradients**: Replaced heavy `blur-[120px]`/`blur-[140px]` filters with lightweight radial gradients for smooth frame pacing and even lighting.
- **Color-Locked Pulses**: Locks active colors during shift transitions to prevent jarring mid-animation hue snaps.

---

## 🔀 `WrappingCell.tsx`

Helper component rendering the temporary 13th cell during toroidal row, column, and diagonal wraps.

### Props

- `data`: `WrappingCellData`
- `isDiag`: `boolean`
- `animate`: `TargetAndTransition`
- `cols`: `number`
- `rows`: `number`

---

## 📊 `PhotoInfo.tsx`

Displays technical EXIF specifications, narrative notes, and city-level GPS Google Maps links inside `Lightbox` and `PhotoPageClient`.

---

## 🖼️ `PhotoPageClient.tsx`

Standalone photo detail page (`/photo/[id]`) paired with server-rendered canonical metadata and `schema.org/Photograph` JSON-LD from `app/photo/[id]/page.tsx`.

### Features

- Large framed image with keyboard navigation (`ArrowLeft`/`ArrowRight`/`Escape`), mobile-friendly footer, camera spec cards, and null-guarded GPS link.

---

## 🔒 `AdminAuthGate.tsx`, `AdminClient.tsx` & `UploadClient.tsx`

Protected admin suite gated server-side behind `isAdminAuthorized()` (returning `404` when unauthenticated).

- **`AdminAuthGate.tsx`**: Reads `/admin#<ADMIN_SECRET>`, immediately strips the URL fragment with `history.replaceState`, and exchanges it via `POST /api/admin` for a 7-day signed `HttpOnly` cookie.
- **`AdminClient.tsx`**: Multi-select photo table, batch delete (with Blob URL allowlisting), and tabbed metadata editor (General, Specs, Location).
- **`UploadClient.tsx`**: Drag-and-drop uploader with client-side Canvas compression (max `1600px`), `exifr` metadata extraction, city-level GPS rounding, and server-side MIME + magic-byte validation.
