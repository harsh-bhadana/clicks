"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Pause, Play, Shuffle } from "lucide-react";
import CustomCursor from "./components/CustomCursor";
import Lightbox from "./components/Lightbox";
import GridSlot from "./components/GridSlot";
import WrappingCell from "./components/WrappingCell";
import AmbientGlow from "./components/AmbientGlow";
import IntroLoader from "./components/IntroLoader";
import { useGridEngine } from "@/app/hooks/useGridEngine";
import { useGlowColors } from "@/app/hooks/useGlowColors";
import type { GalleryImage } from "./types";

interface HomeClientProps {
    initialImages: GalleryImage[];
}

export default function HomeClient({ initialImages }: HomeClientProps) {
    const [selectedProject, setSelectedProject] = useState<GalleryImage | null>(null);
    const [isPaused, setIsPaused] = useState(false);
    const [isShuffling, setIsShuffling] = useState(false);
    const [gridDimensions, setGridDimensions] = useState({ cols: 4, rows: 3 });
    const [showIntro, setShowIntro] = useState(initialImages.length > 0);
    const [minElapsed, setMinElapsed] = useState(false);
    const [loadedCount, setLoadedCount] = useState(0);
    const loadedKeysRef = useRef<Set<string>>(new Set());
    const shuffleTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

    useEffect(() => {
        return () => {
            shuffleTimersRef.current.forEach(clearTimeout);
            shuffleTimersRef.current = [];
        };
    }, []);

    const expectedInitialCount = Math.min(12, initialImages.length);

    useEffect(() => {
        if (!showIntro) return;
        const minTimer = setTimeout(() => setMinElapsed(true), 900);
        const maxTimer = setTimeout(() => setShowIntro(false), 2400);
        return () => {
            clearTimeout(minTimer);
            clearTimeout(maxTimer);
        };
    }, [showIntro]);

    useEffect(() => {
        if (
            showIntro &&
            minElapsed &&
            (expectedInitialCount === 0 || loadedCount >= expectedInitialCount)
        ) {
            const settleTimer = setTimeout(() => setShowIntro(false), 120);
            return () => clearTimeout(settleTimer);
        }
    }, [showIntro, minElapsed, loadedCount, expectedInitialCount]);

    const handleImageReady = useCallback((key: string) => {
        if (loadedKeysRef.current.has(key)) return;
        loadedKeysRef.current.add(key);
        setLoadedCount(loadedKeysRef.current.size);
    }, []);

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
    } = useGridEngine(
        initialImages,
        !!selectedProject || isPaused || showIntro || isShuffling,
        cols,
        rows
    );

    const handleShuffle = useCallback(() => {
        if (isShuffling || showIntro) return;
        setIsShuffling(true);

        const swapTimer = setTimeout(() => {
            shuffleGrid();
        }, 520);

        const revealTimer = setTimeout(() => {
            setIsShuffling(false);
        }, 620);

        shuffleTimersRef.current = [swapTimer, revealTimer];
    }, [isShuffling, showIntro, shuffleGrid]);

    const loadProgress =
        expectedInitialCount > 0 ? Math.min(1, loadedCount / expectedInitialCount) : 1;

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

            {/* Smooth intro overlay that blurs out into the grid tiles */}
            <AnimatePresence>
                {showIntro && <IntroLoader progress={loadProgress} />}
            </AnimatePresence>

            {/* Minimal brand wordmark */}
            <motion.header
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: showIntro ? 0 : 1, y: showIntro ? -6 : 0 }}
                transition={{
                    duration: 0.6,
                    ease: [0.22, 1, 0.36, 1],
                    delay: showIntro ? 0 : 0.25,
                }}
                className="absolute top-[max(1rem,env(safe-area-inset-top))] left-1/2 -translate-x-1/2 md:top-5 md:left-6 md:translate-x-0 z-20 pointer-events-none select-none"
            >
                <span className="font-display text-xl md:text-[2rem] font-normal uppercase tracking-[0.22em] text-white/60 leading-none">
                    Clicks
                </span>
            </motion.header>

            {/* Ambient background glows */}
            <AmbientGlow glowColor1={glowColor1} glowColor2={glowColor2} isShifting={!!morphInfo} />

            {/* ── Grid Content (Rubik's Absolute Layout) ─────────────────────── */}
            <section className="relative z-10 flex items-center justify-center">
                <motion.div
                    initial={{ scale: 0.97, opacity: 0, filter: "blur(0px)" }}
                    animate={{
                        rotateX: 0,
                        rotateY: 0,
                        x: 0,
                        y: 0,
                        scale: showIntro ? 0.97 : isShuffling ? 0.96 : 1,
                        opacity: showIntro || isShuffling ? 0 : 1,
                        filter: isShuffling ? "blur(20px)" : "blur(0px)",
                    }}
                    transition={
                        isShuffling
                            ? { duration: 0.48, ease: [0.4, 0, 1, 1] }
                            : { duration: 0.65, ease: [0.22, 1, 0.36, 1] }
                    }
                    className="relative w-[96vw] max-w-[96vw] aspect-[3/4] h-auto max-h-[75vh] md:aspect-[4/3] md:w-[100vh] md:max-w-[90vw] md:h-auto md:max-h-[75vh] overflow-hidden rounded-3xl border border-white/5 bg-zinc-950/60 shadow-2xl select-none will-change-[transform,opacity,filter]"
                >
                    {/* Render the 12 standard cells */}
                    {gridImages.map((img, idx) => {
                        const col = idx % cols;
                        const row = Math.floor(idx / cols);
                        const left = `${col * (100 / cols)}%`;
                        const top = `${row * (100 / rows)}%`;
                        const anim = getCellAnimation(col, row);
                        const waveDelay = (col + row) * 0.045;
                        const imgKey = img.pathname || String(img.id);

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
                                    scale: showIntro
                                        ? 0.93
                                        : morphInfo?.type === "diag"
                                          ? 0.707
                                          : anim.scale,
                                    opacity: showIntro ? 0 : anim.opacity,
                                }}
                                animate={showIntro ? { x: 0, y: 0, scale: 0.93, opacity: 0 } : anim}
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
                                              opacity: {
                                                  duration: 0.55,
                                                  delay: shiftCount === 0 ? waveDelay : 0,
                                                  ease: [0.22, 1, 0.36, 1],
                                              },
                                              scale: {
                                                  duration: 0.55,
                                                  delay: shiftCount === 0 ? waveDelay : 0,
                                                  ease: [0.22, 1, 0.36, 1],
                                              },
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
                                    onImageReady={() => handleImageReady(imgKey)}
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

            {/* Grid Controls Footer (thumb-zone dock on mobile, inline pill below grid on desktop) */}
            <motion.footer
                data-cursor-ignore
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: showIntro ? 0 : 1, y: showIntro ? 8 : 0 }}
                transition={{
                    duration: 0.6,
                    ease: [0.22, 1, 0.36, 1],
                    delay: showIntro ? 0 : 0.35,
                }}
                className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 w-[calc(100vw-2rem)] max-w-xs md:static md:translate-x-0 md:w-auto md:max-w-none md:mt-5 z-20 flex items-center justify-center rounded-full border border-white/12 bg-zinc-950/85 p-1 shadow-2xl"
            >
                <button
                    type="button"
                    onClick={() => setIsPaused((prev) => !prev)}
                    aria-label={isPaused ? "Resume grid animation" : "Pause grid animation"}
                    className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 rounded-full h-11 md:h-8 px-4 text-[11px] md:text-[10px] uppercase tracking-widest text-zinc-200 hover:text-white hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
                >
                    {isPaused ? (
                        <>
                            <Play className="w-3.5 h-3.5 md:w-3 md:h-3" /> Play
                        </>
                    ) : (
                        <>
                            <Pause className="w-3.5 h-3.5 md:w-3 md:h-3" /> Pause
                        </>
                    )}
                </button>
                <div className="h-5 md:h-3.5 w-px bg-white/12 mx-0.5" aria-hidden="true" />
                <button
                    type="button"
                    onClick={handleShuffle}
                    disabled={isShuffling}
                    aria-label="Shuffle grid photos"
                    title="Shuffle grid"
                    className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 rounded-full h-11 md:h-8 px-4 text-[11px] md:text-[10px] uppercase tracking-widest text-zinc-300 hover:text-white hover:bg-white/10 active:scale-95 disabled:opacity-50 disabled:pointer-events-none transition-all cursor-pointer"
                >
                    <Shuffle
                        className={`w-3.5 h-3.5 md:w-3 md:h-3 transition-transform duration-500 ${
                            isShuffling ? "rotate-180" : ""
                        }`}
                    />
                    Shuffle
                </button>
            </motion.footer>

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
