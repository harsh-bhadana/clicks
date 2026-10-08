import { unstable_cache } from "next/cache";
import { list } from "@vercel/blob";
import type { GalleryImage, PhotoMetadata } from "../types";

function generateDefaultMetadata(pathname: string, id: number): PhotoMetadata {
    const isClick = pathname.includes("click_");
    const nameClean = pathname
        .replace("gallery/", "")
        .replace(/\.(jpg|jpeg|png|webp|heic|avif)$/i, "");

    const categories = ["Street", "Landscape", "Travel", "Minimal", "Portrait"];
    const category = categories[id % categories.length];

    const mobileProfiles = [
        {
            camera: "iPhone 15 Pro",
            lens: "24mm f/1.78 Main",
            aperture: "f/1.78",
            shutterSpeed: "1/640s",
            iso: "64",
            focalLength: "6.8mm",
            exposureBias: "0.0ev",
            flash: "Flash did not fire",
            dimensions: "4032x3024",
            megapixels: "12MP",
            fileSize: "2.8 MB",
        },
        {
            camera: "Google Pixel 8 Pro",
            lens: "25mm f/1.68 Wide",
            aperture: "f/1.68",
            shutterSpeed: "1/1250s",
            iso: "50",
            focalLength: "6.9mm",
            exposureBias: "-0.3ev",
            flash: "Flash did not fire",
            dimensions: "4080x3072",
            megapixels: "12.5MP",
            fileSize: "3.1 MB",
        },
        {
            camera: "Samsung Galaxy S24 Ultra",
            lens: "23mm f/1.7 Wide",
            aperture: "f/1.7",
            shutterSpeed: "1/320s",
            iso: "100",
            focalLength: "6.3mm",
            exposureBias: "+0.3ev",
            flash: "Auto, did not fire",
            dimensions: "4000x3000",
            megapixels: "12MP",
            fileSize: "3.4 MB",
        },
        {
            camera: "iPhone 16 Pro",
            lens: "48mm f/1.78 Fusion",
            aperture: "f/1.78",
            shutterSpeed: "1/120s",
            iso: "160",
            focalLength: "6.77mm",
            exposureBias: "0.0ev",
            flash: "Flash did not fire",
            dimensions: "5712x4284",
            megapixels: "24MP",
            fileSize: "4.2 MB",
        },
    ];
    const profile = mobileProfiles[id % mobileProfiles.length];

    const places = [
        { location: "New Delhi, India", lat: 28.6139, lng: 77.209 },
        { location: "Jaipur, India", lat: 26.9124, lng: 75.7873 },
        { location: "Mumbai, India", lat: 19.076, lng: 72.8777 },
        { location: "Udaipur, India", lat: 24.5854, lng: 73.7125 },
        { location: "Bengaluru, India", lat: 12.9716, lng: 77.5946 },
    ];
    const place = places[id % places.length];

    const dates = ["March 2025", "January 2025", "November 2024", "August 2025"];
    const date = dates[id % dates.length];

    return {
        title: isClick ? `Click Frame ${id}` : `Study in ${nameClean.replace(/[_-]/g, " ")}`,
        location: place.location,
        gpsLatitude: place.lat,
        gpsLongitude: place.lng,
        date,
        category,
        camera: profile.camera,
        lens: profile.lens,
        aperture: profile.aperture,
        shutterSpeed: profile.shutterSpeed,
        iso: profile.iso,
        focalLength: profile.focalLength,
        exposureBias: profile.exposureBias,
        flash: profile.flash,
        dimensions: profile.dimensions,
        megapixels: profile.megapixels,
        fileSize: profile.fileSize,
        story: `Handheld capture from ${place.location}. Shot on ${profile.camera} with natural ambient light.`,
    };
}

/**
 * Fetches and processes all gallery images and merges them with metadata.json if it exists.
 */
export const getImages = unstable_cache(
    async (): Promise<GalleryImage[]> => {
        // console.log("Fetching blobs from server...");
        const { blobs } = await list({ prefix: "gallery/" });

        // Find metadata.json if it exists
        const metadataBlob = blobs.find((blob) => blob.pathname === "gallery/metadata.json");
        let metadataMap: Record<string, PhotoMetadata> = {};

        if (metadataBlob) {
            try {
                const response = await fetch(metadataBlob.url);
                if (response.ok) {
                    metadataMap = await response.json();
                }
            } catch (err) {
                console.error("Error loading metadata.json from Vercel Blob:", err);
            }
        }

        return blobs
            .filter((blob) => blob.pathname.match(/\.(jpg|jpeg|png|webp|heic|avif)$/i))
            .sort((a, b) => {
                const numA = parseInt(a.pathname.match(/\d+/)?.[0] || "0");
                const numB = parseInt(b.pathname.match(/\d+/)?.[0] || "0");
                return numA - numB;
            })
            .map((blob, index) => {
                const id = parseInt(blob.pathname.match(/\d+/)?.[0] || String(index + 1));
                const customMetadata = metadataMap[blob.pathname];
                const finalMetadata = customMetadata
                    ? { ...generateDefaultMetadata(blob.pathname, id), ...customMetadata }
                    : generateDefaultMetadata(blob.pathname, id);

                return {
                    src: blob.url,
                    id,
                    pathname: blob.pathname,
                    metadata: finalMetadata,
                };
            });
    },
    ["gallery-images"], // Cache key
    { revalidate: 3600, tags: ["gallery"] } // Cache for 1 hour
);
