"use client";

import { motion } from "framer-motion";

interface IntroLoaderProps {
    /** Loading progress from 0 to 1 based on initial grid image readiness. */
    progress: number;
}

/**
 * Full-screen introductory CLICKS overlay.
 *
 * Matches loading.tsx on mount (no black flash), subtly breathes a center-
 * expanding glow bar as initial photos load, then smoothly blurs and dissolves
 * outward so the staggered gallery tiles emerge directly underneath.
 */
export default function IntroLoader({ progress }: IntroLoaderProps) {
    const clamped = Math.max(0.22, Math.min(1, progress));

    return (
        <motion.div
            key="intro-loader"
            initial={{ opacity: 1 }}
            exit={{
                opacity: 0,
                transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
            }}
            className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center pointer-events-none select-none overflow-hidden"
            role="status"
            aria-live="polite"
            aria-label="Loading photography gallery"
        >
            <motion.div
                initial={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{
                    opacity: 0,
                    scale: 1.08,
                    filter: "blur(16px)",
                    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
                }}
                className="flex flex-col items-center gap-6 will-change-[transform,opacity]"
            >
                <span className="font-display text-5xl sm:text-7xl md:text-[9rem] font-normal uppercase tracking-[0.22em] text-white/95 pl-[0.22em] leading-none">
                    Clicks
                </span>

                {/* Subtle center-expanding glow bar with gentle breathing bloom */}
                <div className="relative w-56 sm:w-72 md:w-[28rem] h-5 flex items-center justify-center">
                    <motion.div
                        initial={{ scaleX: 0.18, opacity: 0.25 }}
                        animate={{
                            scaleX: clamped,
                            opacity: [0.3, 0.55, 0.3],
                        }}
                        exit={{
                            scaleX: 1.4,
                            opacity: 0,
                            transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
                        }}
                        transition={{
                            scaleX: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
                            opacity: { duration: 2.0, repeat: Infinity, ease: "easeInOut" },
                        }}
                        style={{
                            transformOrigin: "center",
                            background:
                                "radial-gradient(ellipse closest-side, rgba(255,255,255,0.4) 0%, rgba(168,85,247,0.16) 55%, transparent 100%)",
                        }}
                        className="absolute inset-0 will-change-[transform,opacity]"
                    />
                    <motion.div
                        initial={{ scaleX: 0.22, opacity: 0.6 }}
                        animate={{ scaleX: clamped, opacity: 0.78 }}
                        exit={{
                            scaleX: 1.3,
                            opacity: 0,
                            transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
                        }}
                        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                        style={{
                            transformOrigin: "center",
                            background:
                                "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.72) 50%, transparent 100%)",
                        }}
                        className="relative h-px w-full will-change-[transform,opacity]"
                    />
                </div>
            </motion.div>
        </motion.div>
    );
}
