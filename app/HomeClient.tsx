"use client";

import React, { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Pause, Play, Shuffle } from "lucide-react";
import CustomCursor from "./components/CustomCursor";
import Lightbox from "./components/Lightbox";
import GridSlot from "./components/GridSlot";
import WrappingCell from "./components/WrappingCell";
import AmbientGlow from "./components/AmbientGlow";
import { useGridEngine } from "@/app/hooks/useGridEngine";
import { useGlowColors } from "@/app/hooks/useGlowColors";
import type { GalleryImage } from "./types";

interface HomeClientProps {
    initialImages: GalleryImage[];
}

export default function HomeClient({ initialImages }: HomeClientProps) {
    const [selectedProject, setSelectedProject] = useState<GalleryImage | null>(null);
    const [isPaused, setIsPaused] = useState(false);
    const [gridDimensions, setGridDimensions] = useState({ cols: 4, rows: 3 });

    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth < 768) {
                setGridDimensions({ cols: 3, rows: 4 });
            } else {
                setGridDimensions({ cols: 4, rows: 3 });
            }
        };

        handleResize(); // Run once on mount
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    const { cols, rows } = gridDimensions;

    const {
        gridImages,
        shiftInfo,
        morphInfo,
        shiftCount,
        getCellAnimation,
        getCellBorderRadius,
        getWrappingCellAnimation,
        getWrappingCell,
        shuffleGrid,
    } = useGridEngine(initialImages, !!selectedProject || isPaused, cols, rows);

    const { glowColor1, glowColor2 } = useGlowColors(shiftCount);

    // Lightbox Prev / Next Handlers (cycle through the full list of images)
    const handlePrevPhoto = () => {
        if (!selectedProject || initialImages.length === 0) return;
        const currentIndex = initialImages.findIndex(
            (img) => img.pathname === selectedProject.pathname
        );
        const prevIndex = (currentIndex - 1 + initialImages.length) % initialImages.length;
        setSelectedProject(initialImages[prevIndex]);
    };

    const handleNextPhoto = () => {
        if (!selectedProject || initialImages.length === 0) return;
        const currentIndex = initialImages.findIndex(
            (img) => img.pathname === selectedProject.pathname
        );
        const nextIndex = (currentIndex + 1) % initialImages.length;
        setSelectedProject(initialImages[nextIndex]);
    };

    const wrappingCell = getWrappingCell();

    return (
        <main className="w-screen h-[100dvh] bg-black text-white selection:bg-purple-500/30 overflow-hidden md:cursor-none relative font-sans flex flex-col items-center justify-center">
            <CustomCursor />

            {/* Minimal brand wordmark */}
            <header className="absolute top-[max(1.25rem,env(safe-area-inset-top))] left-1/2 -translate-x-1/2 md:left-6 md:translate-x-0 z-20 pointer-events-none select-none">
                <span className="text-[11px] font-mono uppercase tracking-[0.4em] text-white/40">
                    Clicks
                </span>
            </header>

            {/* Ambient background glows */}
            <AmbientGlow glowColor1={glowColor1} glowColor2={glowColor2} isShifting={!!morphInfo} />

            {/* ── Grid Content (Rubik's Absolute Layout) ─────────────────────── */}
            <section className="relative z-10 flex items-center justify-center">
                <motion.div
                    animate={{
                        rotateX: 0,
                        rotateY: 0,
                        x: 0,
                        y: 0,
                        scale: 1,
                    }}
                    transition={{
                        type: "spring",
                        stiffness: 90,
                        damping: 12,
                        mass: 1.2,
                    }}
                    className="relative w-[96vw] max-w-[96vw] aspect-[3/4] h-auto max-h-[75vh] md:aspect-[4/3] md:w-[100vh] md:max-w-[90vw] md:h-auto md:max-h-[75vh] overflow-hidden rounded-3xl border border-white/5 bg-zinc-950/60 shadow-2xl select-none"
                >
                    {/* Render the 12 standard cells */}
                    {gridImages.map((img, idx) => {
                        const col = idx % cols;
                        const row = Math.floor(idx / cols);
                        const left = `${col * (100 / cols)}%`;
                        const top = `${row * (100 / rows)}%`;
                        const anim = getCellAnimation(col, row);

                        return (
                            <motion.div
                                key={`slot-${idx}-${img.pathname || img.id}`}
                                style={{
                                    position: "absolute",
                                    left,
                                    top,
                                    width: `${100 / cols}%`,
                                    height: `${100 / rows}%`,
                                }}
                                initial={{
                                    x: 0,
                                    y: 0,
                                    scale: morphInfo?.type === "diag" ? 0.707 : anim.scale,
                                    opacity: anim.opacity,
                                }}
                                animate={anim}
                                transition={
                                    shiftInfo
                                        ? {
                                              x: {
                                                  duration: 1.2,
                                                  ease: [0.16, 1, 0.3, 1],
                                              },
                                              y: {
                                                  duration: 1.2,
                                                  ease: [0.16, 1, 0.3, 1],
                                              },
                                              default: {
                                                  duration: 0.35,
                                                  ease: "easeOut",
                                              },
                                          }
                                        : {
                                              x: { duration: 0 },
                                              y: { duration: 0 },
                                              default: {
                                                  duration: 0.35,
                                                  ease: "easeOut",
                                              },
                                          }
                                }
                                className="p-1 md:p-2 will-change-transform"
                            >
                                <GridSlot
                                    image={img}
                                    borderRadius={getCellBorderRadius()}
                                    isMorphing={!!morphInfo}
                                    index={idx}
                                    onClick={() => setSelectedProject(img)}
                                />
                            </motion.div>
                        );
                    })}

                    {/* Render the 13th wrapping cell if shifting */}
                    {wrappingCell && (
                        <WrappingCell
                            data={wrappingCell}
                            isDiag={shiftInfo?.type === "diag"}
                            animate={getWrappingCellAnimation()}
                            cols={cols}
                            rows={rows}
                        />
                    )}
                </motion.div>
            </section>

            {/* Minimal Grid Controls Pill (Pause / Play + Shuffle) */}
            <div
                data-cursor-ignore
                className="relative z-20 mt-5 inline-flex items-center gap-1 rounded-full border border-white/10 bg-zinc-950/75 px-1.5 py-1 shadow-lg"
            >
                <button
                    type="button"
                    onClick={() => setIsPaused((prev) => !prev)}
                    aria-label={isPaused ? "Resume grid animation" : "Pause grid animation"}
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-mono uppercase tracking-widest text-zinc-300 hover:text-white hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
                >
                    {isPaused ? (
                        <>
                            <Play className="w-3 h-3" /> Play
                        </>
                    ) : (
                        <>
                            <Pause className="w-3 h-3" /> Pause
                        </>
                    )}
                </button>
                <div className="h-3.5 w-px bg-white/10" aria-hidden="true" />
                <button
                    type="button"
                    onClick={shuffleGrid}
                    aria-label="Shuffle grid photos"
                    title="Shuffle grid"
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-mono uppercase tracking-widest text-zinc-400 hover:text-white hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
                >
                    <Shuffle className="w-3 h-3" /> Shuffle
                </button>
            </div>

            {/* Lightbox details popup */}
            <AnimatePresence>
                {selectedProject &&
                    (() => {
                        const selectedIdx = initialImages.findIndex(
                            (img) => img.pathname === selectedProject.pathname
                        );
                        const len = initialImages.length;
                        const preloadUrls =
                            len > 1 && selectedIdx >= 0
                                ? {
                                      prev: initialImages[(selectedIdx - 1 + len) % len]?.src,
                                      next: initialImages[(selectedIdx + 1) % len]?.src,
                                  }
                                : undefined;
                        return (
                            <Lightbox
                                image={selectedProject}
                                onClose={() => setSelectedProject(null)}
                                onPrev={handlePrevPhoto}
                                onNext={handleNextPhoto}
                                totalImages={len}
                                currentIndex={selectedIdx + 1}
                                preloadUrls={preloadUrls}
                            />
                        );
                    })()}
            </AnimatePresence>
        </main>
    );
}
