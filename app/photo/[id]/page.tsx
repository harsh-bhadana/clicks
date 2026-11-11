import { getImages } from "@/app/lib/images";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PhotoPageClient from "./PhotoPageClient";

interface PhotoPageProps {
    params: Promise<{ id: string }>;
}

/**
 * Generate dynamic OG metadata per photo so every share link
 * gets a rich preview with the actual image.
 */
export async function generateMetadata({ params }: PhotoPageProps): Promise<Metadata> {
    const { id } = await params;
    const images = await getImages();
    const numericId = parseInt(id, 10);
    const image = images.find((img) => img.id === numericId);

    if (!image) {
        return { title: "Photo Not Found | Clicks" };
    }

    const meta = image.metadata || {};
    const title = meta.title || `Photo ${id}`;

    return {
        title: `${title} | Clicks`,
        description: meta.story || `View "${title}" in the Clicks photography gallery.`,
        alternates: {
            canonical: `/photo/${image.id}`,
        },
        openGraph: {
            title: `${title} | Clicks`,
            description: meta.story || `View "${title}" in the Clicks photography gallery.`,
            type: "article",
            images: [{ url: image.src, width: 1200, height: 630 }],
        },
        twitter: {
            card: "summary_large_image",
            title: `${title} | Clicks`,
            description: meta.story || `View "${title}" in the Clicks photography gallery.`,
            images: [image.src],
        },
    };
}

export const revalidate = 60;

export default async function PhotoPage({ params }: PhotoPageProps) {
    const { id } = await params;
    const images = await getImages();
    const numericId = parseInt(id, 10);
    const image = images.find((img) => img.id === numericId);

    if (!image) {
        notFound();
    }

    const meta = image.metadata || {};
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "Photograph",
        name: meta.title || `Photo ${image.id}`,
        description: meta.story || undefined,
        contentUrl: image.src,
        url: `https://clicks-nine.vercel.app/photo/${image.id}`,
        contentLocation: meta.location
            ? {
                  "@type": "Place",
                  name: meta.location,
              }
            : undefined,
    };

    return (
        <>
            <script
                type="application/ld+json"
                // Escape '<' to prevent closing the script tag prematurely
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
                }}
            />
            <PhotoPageClient image={image} allImages={images} />
        </>
    );
}
