import { describe, it, expect, vi, beforeEach } from "vitest";
import robots from "./robots";
import manifest from "./manifest";

const getImagesMock = vi.fn();

vi.mock("./lib/images", () => ({
    getImages: () => getImagesMock(),
}));

import sitemap from "./sitemap";

describe("SEO & PWA metadata routes", () => {
    beforeEach(() => {
        getImagesMock.mockReset();
    });

    it("robots.ts disallows admin and api paths and links sitemap", () => {
        const config = robots();
        expect(config.sitemap).toBe("https://clicks-nine.vercel.app/sitemap.xml");
        expect(config.rules).toEqual([
            {
                userAgent: "*",
                allow: "/",
                disallow: ["/admin", "/api/"],
            },
        ]);
    });

    it("manifest.ts returns valid standalone PWA metadata", () => {
        const config = manifest();
        expect(config.short_name).toBe("Clicks");
        expect(config.display).toBe("standalone");
        expect(config.start_url).toBe("/");
    });

    it("sitemap.ts includes dynamic photo URLs and falls back cleanly on error", async () => {
        getImagesMock.mockResolvedValueOnce([{ id: 1 }, { id: 7 }]);
        const entries = await sitemap();
        expect(entries.map((e) => e.url)).toEqual([
            "https://clicks-nine.vercel.app",
            "https://clicks-nine.vercel.app/photo/1",
            "https://clicks-nine.vercel.app/photo/7",
        ]);

        getImagesMock.mockRejectedValueOnce(new Error("Missing token"));
        const fallback = await sitemap();
        expect(fallback.map((e) => e.url)).toEqual(["https://clicks-nine.vercel.app"]);
    });
});
