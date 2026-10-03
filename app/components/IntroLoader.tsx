"use client";

import { motion } from "framer-motion";

interface IntroLoaderProps {
    /** Loading progress from 0 to 1 based on initial grid image readiness. */
    progress: number;
}

/**
 * Full-screen introductory CLICKS overlay.
 *
 * Holds a pure black stage with the editorial CLICKS wordmark and a subtle
 * center-expanding glow bar while initial grid photos load, then smoothly blurs
 * and drifts away to reveal the staggered gallery tiles underneath.
 */
export default function IntroLoader({ progress }: IntroLoaderProps) {
    const clamped = Math.max(0.08, Math.min(1, progress));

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
                    y: -26,
                    scale: 1.05,
                    filter: "blur(14px)",
                    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
                }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-center gap-5 will-change-[transform,opacity]"
            >
                <span className="font-display text-5xl sm:text-7xl md:text-8xl font-light uppercase tracking-[0.38em] text-white/95 pl-[0.38em] leading-none">
                    Clicks
                </span>

                {/* Subtle center-expanding ambient glow bar */}
                <div className="relative w-44 sm:w-64 h-4 flex items-center justify-center">
                    <motion.div
                        initial={{ scaleX: 0, opacity: 0 }}
                        animate={{ scaleX: clamped, opacity: 0.55 }}
                        exit={{ scaleX: 1.35, opacity: 0 }}
                        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                        style={{
                            transformOrigin: "center",
                            background:
                                "radial-gradient(ellipse closest-side, rgba(255,255,255,0.45) 0%, rgba(168,85,247,0.18) 55%, transparent 100%)",
                        }}
                        className="absolute inset-0 will-change-[transform,opacity]"
                    />
                    <motion.div
                        initial={{ scaleX: 0, opacity: 0 }}
                        animate={{ scaleX: clamped, opacity: 0.7 }}
                        exit={{ scaleX: 1.25, opacity: 0 }}
                        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                        style={{
                            transformOrigin: "center",
                            background:
                                "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.65) 50%, transparent 100%)",
                        }}
                        className="relative h-px w-full will-change-[transform,opacity]"
                    />
                </div>
            </motion.div>
        </motion.div>
    );
}
