import type { Metadata } from "next";
import { Chelsea_Market } from "next/font/google";
import MotionProvider from "./components/MotionProvider";
import "./globals.css";

const displayFont = Chelsea_Market({
    variable: "--font-chelsea-market",
    subsets: ["latin"],
    weight: "400",
    display: "swap",
});

export const metadata: Metadata = {
    title: "Clicks | Immersive Photography Gallery",
    description:
        "A minimal, immersive photography gallery experience showcasing moments captured through the lens.",
    metadataBase: new URL("https://clicks-nine.vercel.app"),
    openGraph: {
        title: "Clicks | Immersive Photography Gallery",
        description:
            "A minimal, immersive photography gallery experience showcasing moments captured through the lens.",
        type: "website",
        siteName: "Clicks",
        locale: "en_US",
    },
    twitter: {
        card: "summary_large_image",
        title: "Clicks | Immersive Photography Gallery",
        description:
            "A minimal, immersive photography gallery experience showcasing moments captured through the lens.",
    },
    icons: {
        icon: "/favicon.svg",
    },
};

/**
 * Root layout — wires up fonts and global styles.
 *
 * @param children - Main page content (gallery).
 */
export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className={`${displayFont.variable} antialiased`}>
                <MotionProvider>{children}</MotionProvider>
            </body>
        </html>
    );
}
