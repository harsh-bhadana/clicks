import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
    isValidOrigin,
    isValidGalleryBlobUrl,
    sanitizeMetadataMap,
    checkLoginRateLimit,
    checkLoginRateLimitAsync,
    resetLoginRateLimit,
} from "./adminValidation";

describe("adminValidation", () => {
    const originalUrl = process.env.UPSTASH_REDIS_REST_URL;
    const originalToken = process.env.UPSTASH_REDIS_REST_TOKEN;

    beforeEach(() => {
        resetLoginRateLimit();
        delete process.env.UPSTASH_REDIS_REST_URL;
        delete process.env.UPSTASH_REDIS_REST_TOKEN;
    });

    afterEach(() => {
        if (originalUrl !== undefined) process.env.UPSTASH_REDIS_REST_URL = originalUrl;
        else delete process.env.UPSTASH_REDIS_REST_URL;
        if (originalToken !== undefined) process.env.UPSTASH_REDIS_REST_TOKEN = originalToken;
        else delete process.env.UPSTASH_REDIS_REST_TOKEN;
    });

    it("validates Origin against request Host", () => {
        const valid = new Request("https://clicks-nine.vercel.app/api/admin", {
            headers: {
                origin: "https://clicks-nine.vercel.app",
                host: "clicks-nine.vercel.app",
            },
        });
        expect(isValidOrigin(valid)).toBe(true);

        const crossOrigin = new Request("https://clicks-nine.vercel.app/api/admin", {
            headers: {
                origin: "https://evil.example.com",
                host: "clicks-nine.vercel.app",
            },
        });
        expect(isValidOrigin(crossOrigin)).toBe(false);
    });

    it("restricts blob deletion URLs to gallery images on the configured host", () => {
        expect(
            isValidGalleryBlobUrl(
                "https://p5ib0cq7107yv1fz.public.blob.vercel-storage.com/gallery/click_1.jpg"
            )
        ).toBe(true);

        expect(
            isValidGalleryBlobUrl(
                "https://p5ib0cq7107yv1fz.public.blob.vercel-storage.com/gallery/metadata.json"
            )
        ).toBe(false);

        expect(isValidGalleryBlobUrl("https://evil.example.com/gallery/click_1.jpg")).toBe(false);
        expect(
            isValidGalleryBlobUrl(
                "http://p5ib0cq7107yv1fz.public.blob.vercel-storage.com/gallery/click_1.jpg"
            )
        ).toBe(false);
    });

    it("sanitizes metadata maps and strips unknown or dangerous keys", () => {
        const input = {
            "gallery/click_1.jpg": {
                title: "Sunset",
                gpsLatitude: 28.61,
                gpsLongitude: 77.2,
                extraField: "ignored",
            },
            "other/bad.jpg": { title: "Should drop" },
            "gallery/metadata.json": { title: "Should drop" },
        };

        const result = sanitizeMetadataMap(input);
        expect(result).toBeTruthy();
        expect(result!["gallery/click_1.jpg"]).toEqual({
            title: "Sunset",
            gpsLatitude: 28.61,
            gpsLongitude: 77.2,
        });
        expect(result!["other/bad.jpg"]).toBeUndefined();
        expect(result!["gallery/metadata.json"]).toBeUndefined();
        expect(sanitizeMetadataMap(["not-an-object"])).toBeNull();
    });

    it("rate limits excessive login attempts per client key", () => {
        const now = 1_700_000_000_000;
        for (let i = 0; i < 10; i++) {
            expect(checkLoginRateLimit("1.2.3.4", now)).toBe(true);
        }
        expect(checkLoginRateLimit("1.2.3.4", now)).toBe(false);
        expect(checkLoginRateLimit("5.6.7.8", now)).toBe(true);
    });

    it("uses Upstash Redis REST pipeline when configured and falls back cleanly", async () => {
        // Fallback when env vars are unset
        expect(await checkLoginRateLimitAsync("9.9.9.9")).toBe(true);

        process.env.UPSTASH_REDIS_REST_URL = "https://mock.upstash.io";
        process.env.UPSTASH_REDIS_REST_TOKEN = "test-token";

        const allowFetch = vi
            .fn()
            .mockResolvedValue(
                new Response(JSON.stringify([{ result: 3 }, { result: 1 }]), { status: 200 })
            );
        expect(await checkLoginRateLimitAsync("10.0.0.1", allowFetch)).toBe(true);
        expect(allowFetch).toHaveBeenCalledWith(
            "https://mock.upstash.io/pipeline",
            expect.objectContaining({ method: "POST" })
        );

        const denyFetch = vi
            .fn()
            .mockResolvedValue(
                new Response(JSON.stringify([{ result: 11 }, { result: 1 }]), { status: 200 })
            );
        expect(await checkLoginRateLimitAsync("10.0.0.1", denyFetch)).toBe(false);

        const errorFetch = vi.fn().mockRejectedValue(new Error("network down"));
        expect(await checkLoginRateLimitAsync("10.0.0.2", errorFetch)).toBe(true);
    });
});
