import type { MetadataRoute } from "next";
import { getImages } from "./lib/images";

const BASE_URL = "https://clicks-nine.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseEntries: MetadataRoute.Sitemap = [
        {
            url: BASE_URL,
            changeFrequency: "weekly",
            priority: 1,
        },
    ];

    try {
        const images = await getImages();
        const photoEntries: MetadataRoute.Sitemap = images.map((img) => ({
            url: `${BASE_URL}/photo/${img.id}`,
            changeFrequency: "monthly",
            priority: 0.7,
        }));
        return [...baseEntries, ...photoEntries];
    } catch {
        // Fallback cleanly when BLOB_READ_WRITE_TOKEN is unavailable at build time.
        return baseEntries;
    }
}
