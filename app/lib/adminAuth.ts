export const SESSION_COOKIE_NAME = "clicks_admin_session";
export const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days
export const SESSION_MAX_AGE_SECONDS = Math.floor(SESSION_TTL_MS / 1000);

/**
 * Returns the configured admin secret from env, or null when unset.
 * Callers must fail closed when this returns null.
 */
export function getAdminSecret(): string | null {
    const secret = process.env.ADMIN_SECRET ?? process.env.ADMIN_PASSWORD;
    if (!secret || secret.trim().length === 0) return null;
    return secret;
}
