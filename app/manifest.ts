import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: "Clicks | Immersive Photography Gallery",
        short_name: "Clicks",
        description:
            "A minimal, immersive photography gallery experience showcasing moments captured through the lens.",
        start_url: "/",
        display: "standalone",
        background_color: "#050505",
        theme_color: "#050505",
        icons: [
            {
                src: "/favicon.svg",
                sizes: "any",
                type: "image/svg+xml",
            },
        ],
    };
}
