"use client";

import { motion } from "framer-motion";

interface IntroLoaderProps {
    /** Loading progress from 0 to 1 based on initial grid image readiness. */
    progress: number;
}

/**
 * Full-screen introductory CLICKS overlay.
 *
 * Holds a pure black stage with the centered CLICKS wordmark and a hairline
 * progress bar while initial grid photos load, then smoothly blurs and drifts
 * away to reveal the staggered gallery tiles underneath.
 */
export default function IntroLoader({ progress }: IntroLoaderProps) {
    const clamped = Math.max(0, Math.min(1, progress));

    return (
        <motion.div
            key="intro-loader"
            initial={{ opacity: 1 }}
            exit={{
                opacity: 0,
                transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1], delay: 0.1 },
            }}
            className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center pointer-events-none select-none overflow-hidden"
            aria-hidden="true"
        >
            <motion.div
                initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{
                    opacity: 0,
                    y: -28,
                    scale: 1.06,
                    filter: "blur(14px)",
                    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
                }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-center gap-6 will-change-[transform,opacity]"
            >
                <span className="text-4xl sm:text-6xl md:text-7xl font-light uppercase tracking-[0.42em] text-white/95 pl-[0.42em]">
                    Clicks
                </span>

                {/* Hairline load progress rule */}
                <div className="w-28 sm:w-36 h-px bg-white/10 overflow-hidden rounded-full">
                    <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: clamped }}
                        transition={{ duration: 0.35, ease: "easeOut" }}
                        style={{ transformOrigin: "left center" }}
                        className="h-full w-full bg-white/70"
                    />
                </div>
            </motion.div>
        </motion.div>
    );
}
