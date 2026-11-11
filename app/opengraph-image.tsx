import { ImageResponse } from "next/og";

export const alt = "Clicks — Immersive Photography Gallery";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Generates a branded 1200x630 OpenGraph preview image for social link sharing.
 */
export default function OpenGraphImage() {
    return new ImageResponse(
        <div
            style={{
                width: "100%",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#050505",
                backgroundImage:
                    "radial-gradient(circle at 25% 25%, rgba(168,85,247,0.22), transparent 55%), radial-gradient(circle at 75% 75%, rgba(56,189,248,0.16), transparent 55%)",
                color: "#ffffff",
                fontFamily: "sans-serif",
            }}
        >
            <div
                style={{
                    fontSize: 128,
                    fontWeight: 700,
                    letterSpacing: "0.24em",
                    textTransform: "uppercase",
                    paddingLeft: "0.24em",
                }}
            >
                Clicks
            </div>
            <div
                style={{
                    width: 280,
                    height: 2,
                    marginTop: 28,
                    marginBottom: 28,
                    background:
                        "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.75) 50%, transparent 100%)",
                }}
            />
            <div
                style={{
                    fontSize: 28,
                    letterSpacing: "0.18em",
                    textTransform: "uppercase",
                    color: "rgba(255,255,255,0.68)",
                }}
            >
                Immersive Photography Gallery
            </div>
        </div>,
        { ...size }
    );
}
