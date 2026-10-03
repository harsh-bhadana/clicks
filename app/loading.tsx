"use client";

import { motion } from "framer-motion";

/**
 * Minimal loading screen shown during route streaming.
 *
 * Replaces the pulsing tile skeleton with a centered CLICKS wordmark
 * that transitions cleanly into the client-side IntroLoader reveal.
 */
export default function Loading() {
    return (
        <main className="w-screen h-[100dvh] bg-black flex items-center justify-center overflow-hidden">
            <motion.span
                initial={{ opacity: 0.35 }}
                animate={{ opacity: [0.35, 0.85, 0.35] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                className="font-display text-4xl sm:text-6xl md:text-7xl font-light uppercase tracking-[0.38em] text-white/90 pl-[0.38em] leading-none select-none"
            >
                Clicks
            </motion.span>
        </main>
    );
}
