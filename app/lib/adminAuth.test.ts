import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
    getAdminSecret,
    verifyAdminSecret,
    createSessionToken,
    verifySessionToken,
    SESSION_TTL_MS,
} from "./adminAuth";

describe("adminAuth", () => {
    const origSecret = process.env.ADMIN_SECRET;
    const origPassword = process.env.ADMIN_PASSWORD;

    beforeEach(() => {
        delete process.env.ADMIN_SECRET;
        delete process.env.ADMIN_PASSWORD;
    });

    afterEach(() => {
        if (origSecret !== undefined) process.env.ADMIN_SECRET = origSecret;
        else delete process.env.ADMIN_SECRET;
        if (origPassword !== undefined) process.env.ADMIN_PASSWORD = origPassword;
        else delete process.env.ADMIN_PASSWORD;
    });

    it("fails closed when neither ADMIN_SECRET nor ADMIN_PASSWORD is set", () => {
        expect(getAdminSecret()).toBeNull();
        expect(verifyAdminSecret("anything")).toBe(false);
        expect(createSessionToken()).toBeNull();
        expect(verifySessionToken("123456." + "a".repeat(64))).toBe(false);
    });

    it("verifies valid secret and rejects wrong or empty candidates", () => {
        process.env.ADMIN_SECRET = "super-secret-passkey";
        expect(verifyAdminSecret("super-secret-passkey")).toBe(true);
        expect(verifyAdminSecret("wrong-passkey")).toBe(false);
        expect(verifyAdminSecret("")).toBe(false);
    });

    it("falls back to ADMIN_PASSWORD when ADMIN_SECRET is unset", () => {
        process.env.ADMIN_PASSWORD = "legacy-password";
        expect(getAdminSecret()).toBe("legacy-password");
        expect(verifyAdminSecret("legacy-password")).toBe(true);
    });

    it("creates and validates HMAC-SHA256 signed session tokens", () => {
        process.env.ADMIN_SECRET = "token-secret";
        const now = 1_700_000_000_000;
        const token = createSessionToken(now);
        expect(token).toBeTruthy();
        expect(verifySessionToken(token, now + 1000)).toBe(true);
    });

    it("rejects tampered, malformed, and expired tokens", () => {
        process.env.ADMIN_SECRET = "token-secret";
        const now = 1_700_000_000_000;
        const token = createSessionToken(now)!;

        // Expired
        expect(verifySessionToken(token, now + SESSION_TTL_MS + 1)).toBe(false);

        // Tampered signature
        const tampered = token.slice(0, -1) + (token.endsWith("0") ? "1" : "0");
        expect(verifySessionToken(tampered, now + 1000)).toBe(false);

        // Wrong secret
        process.env.ADMIN_SECRET = "different-secret";
        expect(verifySessionToken(token, now + 1000)).toBe(false);

        // Malformed
        expect(verifySessionToken("not-a-token", now)).toBe(false);
        expect(verifySessionToken("", now)).toBe(false);
        expect(verifySessionToken(null, now)).toBe(false);
    });

    it("invalidates existing tokens when ADMIN_SESSION_VERSION changes", () => {
        process.env.ADMIN_SECRET = "token-secret";
        const origVersion = process.env.ADMIN_SESSION_VERSION;
        process.env.ADMIN_SESSION_VERSION = "1";
        const now = 1_700_000_000_000;
        const token = createSessionToken(now)!;

        expect(verifySessionToken(token, now + 1000)).toBe(true);

        process.env.ADMIN_SESSION_VERSION = "2";
        expect(verifySessionToken(token, now + 1000)).toBe(false);

        if (origVersion !== undefined) process.env.ADMIN_SESSION_VERSION = origVersion;
        else delete process.env.ADMIN_SESSION_VERSION;
    });
});
