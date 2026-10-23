import { createHash, createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "clicks_admin_session";
export const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
export const SESSION_MAX_AGE_SECONDS = Math.floor(SESSION_TTL_MS / 1000);

function getSessionVersion(): string {
    return process.env.ADMIN_SESSION_VERSION || "1";
}

/**
 * Returns the configured admin secret from env, or null when unset.
 * Callers must fail closed when this returns null.
 */
export function getAdminSecret(): string | null {
    const secret = process.env.ADMIN_SECRET ?? process.env.ADMIN_PASSWORD;
    if (!secret || secret.trim().length === 0) return null;
    return secret;
}

/**
 * Compares a candidate secret against the configured admin secret in constant time.
 * Hashing both inputs first guarantees identical byte lengths for timingSafeEqual.
 */
export function verifyAdminSecret(candidate: string): boolean {
    const expected = getAdminSecret();
    if (!expected || typeof candidate !== "string" || candidate.length === 0) return false;

    const a = createHash("sha256").update(candidate).digest();
    const b = createHash("sha256").update(expected).digest();
    return timingSafeEqual(a, b);
}

function signPayload(payload: string, secret: string): string {
    const version = getSessionVersion();
    return createHmac("sha256", secret).update(`clicks-admin:v${version}:${payload}`).digest("hex");
}

/**
 * Creates an HMAC-SHA256 signed session token with an expiration timestamp.
 * Format: `<expiresAtMs>.<signatureHex>`.
 */
export function createSessionToken(nowMs: number = Date.now()): string | null {
    const secret = getAdminSecret();
    if (!secret) return null;

    const expiresAt = String(nowMs + SESSION_TTL_MS);
    const sig = signPayload(expiresAt, secret);
    return `${expiresAt}.${sig}`;
}

/**
 * Validates an HMAC-SHA256 signed session token and ensures it has not expired.
 */
export function verifySessionToken(
    token: string | undefined | null,
    nowMs: number = Date.now()
): boolean {
    const secret = getAdminSecret();
    if (!secret || !token) return false;

    const dotIndex = token.indexOf(".");
    if (dotIndex <= 0 || dotIndex !== token.lastIndexOf(".")) return false;

    const expiresAt = token.slice(0, dotIndex);
    const providedSig = token.slice(dotIndex + 1);
    if (!/^\d+$/.test(expiresAt) || !/^[a-f0-9]{64}$/i.test(providedSig)) return false;

    const expiresAtNum = Number(expiresAt);
    if (!Number.isFinite(expiresAtNum) || nowMs >= expiresAtNum) return false;

    const expectedSig = signPayload(expiresAt, secret);
    const a = Buffer.from(providedSig, "hex");
    const b = Buffer.from(expectedSig, "hex");
    if (a.length !== b.length) return false;

    return timingSafeEqual(a, b);
}

export function getSessionCookieOptions() {
    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict" as const,
        maxAge: SESSION_MAX_AGE_SECONDS,
        path: "/",
    };
}

/**
 * Checks whether the current request carries a valid, unexpired admin session cookie.
 */
export async function isAdminAuthorized(): Promise<boolean> {
    const cookieStore = await cookies();
    const session = cookieStore.get(SESSION_COOKIE_NAME);
    return verifySessionToken(session?.value);
}
