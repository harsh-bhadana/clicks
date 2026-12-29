import type { PhotoMetadata } from "@/app/types";

const ALLOWED_BLOB_HOST = "p5ib0cq7107yv1fz.public.blob.vercel-storage.com";
const MAX_METADATA_BYTES = 512 * 1024; // 512 KB
const BLOCKED_KEYS = new Set(["__proto__", "constructor", "prototype"]);

const STRING_METADATA_KEYS: (keyof PhotoMetadata)[] = [
    "title",
    "location",
    "date",
    "category",
    "camera",
    "lens",
    "aperture",
    "shutterSpeed",
    "iso",
    "story",
    "focalLength",
    "exposureBias",
    "flash",
    "dimensions",
    "megapixels",
    "fileSize",
];

/**
 * Verifies the Origin header (when present) matches the request Host header.
 * Adds defense-in-depth CSRF protection alongside SameSite=Strict cookies.
 */
export function isValidOrigin(request: Request): boolean {
    const origin = request.headers.get("origin");
    if (!origin) return true; // Non-browser / same-origin requests may omit Origin

    const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
    if (!host) return false;

    try {
        const originUrl = new URL(origin);
        return originUrl.host === host;
    } catch {
        return false;
    }
}

/**
 * Ensures a blob deletion URL is HTTPS, on the configured Vercel Blob host,
 * under /gallery/, and never targets /gallery/metadata.json.
 */
export function isValidGalleryBlobUrl(rawUrl: string): boolean {
    try {
        const parsed = new URL(rawUrl);
        if (parsed.protocol !== "https:") return false;
        if (parsed.hostname !== ALLOWED_BLOB_HOST) return false;
        if (!parsed.pathname.startsWith("/gallery/")) return false;
        if (parsed.pathname === "/gallery/metadata.json") return false;
        return true;
    } catch {
        return false;
    }
}

/**
 * Validates and sanitizes an incoming metadata map before persisting to metadata.json.
 * Rejects prototype-pollution keys, non-objects, and oversized payloads.
 */
export function sanitizeMetadataMap(input: unknown): Record<string, PhotoMetadata> | null {
    if (!input || typeof input !== "object" || Array.isArray(input)) return null;

    let serializedSize = 0;
    try {
        serializedSize = JSON.stringify(input).length;
    } catch {
        return null;
    }
    if (serializedSize > MAX_METADATA_BYTES) return null;

    const clean: Record<string, PhotoMetadata> = Object.create(null);

    for (const [pathname, rawEntry] of Object.entries(input)) {
        if (BLOCKED_KEYS.has(pathname)) continue;
        if (!pathname.startsWith("gallery/") || pathname === "gallery/metadata.json") continue;
        if (!rawEntry || typeof rawEntry !== "object" || Array.isArray(rawEntry)) continue;

        const entry = rawEntry as Record<string, unknown>;
        const sanitizedEntry: PhotoMetadata = {};

        for (const key of STRING_METADATA_KEYS) {
            const val = entry[key];
            if (typeof val === "string") {
                sanitizedEntry[key] = val.slice(0, 2000) as never;
            }
        }

        if (typeof entry.gpsLatitude === "number" && Number.isFinite(entry.gpsLatitude)) {
            sanitizedEntry.gpsLatitude = entry.gpsLatitude;
        }
        if (typeof entry.gpsLongitude === "number" && Number.isFinite(entry.gpsLongitude)) {
            sanitizedEntry.gpsLongitude = entry.gpsLongitude;
        }

        clean[pathname] = sanitizedEntry;
    }

    return clean;
}

const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_MAX = 10;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

/**
 * Lightweight in-memory login rate limiter keyed by client IP.
 * Complements edge WAF rules and high-entropy ADMIN_SECRET tokens.
 */
export function checkLoginRateLimit(key: string, nowMs: number = Date.now()): boolean {
    const entry = loginAttempts.get(key);
    if (!entry || nowMs >= entry.resetAt) {
        loginAttempts.set(key, { count: 1, resetAt: nowMs + RATE_LIMIT_WINDOW_MS });
        return true;
    }

    if (entry.count >= RATE_LIMIT_MAX) {
        return false;
    }

    entry.count += 1;
    return true;
}

export function resetLoginRateLimit() {
    loginAttempts.clear();
}

const RATE_LIMIT_WINDOW_SEC = Math.floor(RATE_LIMIT_WINDOW_MS / 1000);

/**
 * Distributed login rate limiter backed by Upstash Redis REST API when
 * UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are configured.
 * Gracefully falls back to the in-memory limiter if unset or unreachable.
 */
export async function checkLoginRateLimitAsync(
    key: string,
    fetchImpl: typeof fetch = fetch
): Promise<boolean> {
    const restUrl = process.env.UPSTASH_REDIS_REST_URL?.replace(/\/+$/, "");
    const restToken = process.env.UPSTASH_REDIS_REST_TOKEN;

    if (!restUrl || !restToken) {
        return checkLoginRateLimit(key);
    }

    const redisKey = `ratelimit:admin-login:${key}`;

    try {
        const response = await fetchImpl(`${restUrl}/pipeline`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${restToken}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify([
                ["INCR", redisKey],
                ["EXPIRE", redisKey, RATE_LIMIT_WINDOW_SEC, "NX"],
            ]),
            cache: "no-store",
        });

        if (!response.ok) {
            return checkLoginRateLimit(key);
        }

        const results = (await response.json()) as Array<{ result?: unknown; error?: string }>;
        const count = Number(results?.[0]?.result);
        if (!Number.isFinite(count)) {
            return checkLoginRateLimit(key);
        }

        return count <= RATE_LIMIT_MAX;
    } catch {
        return checkLoginRateLimit(key);
    }
}
