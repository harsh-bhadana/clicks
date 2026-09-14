"use client";

import { motion } from "framer-motion";

/**
 * Skeleton loading state for the gallery.
 *
 * Displays a pulsing 4×3 grid of placeholder slots that matches
 * the real grid layout, giving instant perceived load.
 */
export default function Loading() {
    return (
        <main className="w-screen h-[100dvh] bg-black flex items-center justify-center">
            <div className="relative grid grid-cols-3 grid-rows-4 md:grid-cols-4 md:grid-rows-3 gap-2 md:gap-4 p-1 md:p-2 w-[96vw] max-w-[96vw] aspect-[3/4] max-h-[75vh] md:aspect-[4/3] md:w-[100vh] md:max-w-[90vw] overflow-hidden rounded-3xl border border-white/5 bg-zinc-950/60">
                {Array.from({ length: 12 }).map((_, idx) => (
                    <motion.div
                        key={idx}
                        animate={{ opacity: [0.15, 0.3, 0.15] }}
                        transition={{
                            duration: 1.8,
                            repeat: Infinity,
                            delay: idx * 0.08,
                            ease: "easeInOut",
                        }}
                        className="w-full h-full rounded-xl md:rounded-[20px] bg-zinc-800/60"
                    />
                ))}
            </div>
        </main>
    );
}
