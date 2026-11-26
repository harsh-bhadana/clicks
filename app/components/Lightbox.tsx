"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import {
    Check,
    ChevronLeft,
    ChevronRight,
    Info,
    Maximize2,
    Minimize2,
    Share2,
    X,
} from "lucide-react";
import PhotoInfo from "./PhotoInfo";
import type { GalleryImage } from "../types";

interface LightboxProps {
    image: GalleryImage | null;
    onClose: () => void;
    onPrev: () => void;
    onNext: () => void;
    /** Total number of images in the pool (for the counter). */
    totalImages?: number;
    /** Current 1-based index in the pool (for the counter). */
    currentIndex?: number;
    /** URLs of the previous and next images to preload. */
    preloadUrls?: { prev?: string; next?: string };
}

const slideVariants = {
    enter: (dir: number) => ({
        x: dir === 0 ? 0 : dir > 0 ? 48 : -48,
        opacity: 0,
        scale: dir === 0 ? 0.92 : 0.97,
    }),
    center: {
        x: 0,
        opacity: 1,
        scale: 1,
    },
    exit: (dir: number) => ({
        x: dir === 0 ? 0 : dir > 0 ? -48 : 48,
        opacity: 0,
        scale: dir === 0 ? 0.94 : 0.97,
    }),
};

export default function Lightbox({
    image,
    onClose,
    onPrev,
    onNext,
    totalImages,
    currentIndex,
    preloadUrls,
}: LightboxProps) {
    const [showInfo, setShowInfo] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [copied, setCopied] = useState(false);
    const [direction, setDirection] = useState(0);
    const [prevImageKey, setPrevImageKey] = useState(image?.pathname ?? image?.id);
    const touchStartRef = useRef<{ x: number; y: number } | null>(null);
    const dialogRef = useRef<HTMLDivElement | null>(null);

    const imageKey = image?.pathname ?? image?.id;
    if (imageKey !== prevImageKey) {
        setPrevImageKey(imageKey);
        if (showInfo) setShowInfo(false);
        if (copied) setCopied(false);
        if (!image && isFullscreen) setIsFullscreen(false);
    }

    const toggleFullscreen = useCallback(() => {
        setIsFullscreen((prev) => {
            const next = !prev;
            if (next) {
                setShowInfo(false);
                if (typeof dialogRef.current?.requestFullscreen === "function") {
                    dialogRef.current.requestFullscreen().catch(() => {
                        // CSS fullscreen mode remains active if native API is unsupported (e.g. iOS Safari).
                    });
                }
            } else if (
                typeof document !== "undefined" &&
                document.fullscreenElement &&
                typeof document.exitFullscreen === "function"
            ) {
                document.exitFullscreen().catch(() => {
                    // Ignore exit errors
                });
            }
            return next;
        });
    }, []);

    const handleShare = useCallback(async () => {
        if (!image || typeof window === "undefined") return;
        const shareUrl = `${window.location.origin}/photo/${image.id}`;
        const shareTitle = image.metadata?.title || "Clicks Photo";

        if (navigator.share) {
            try {
                await navigator.share({ title: shareTitle, url: shareUrl });
                return;
            } catch {
                // User cancelled or share unavailable — fall through to clipboard
            }
        }

        try {
            await navigator.clipboard.writeText(shareUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch {
            // Ignore clipboard errors in restricted contexts
        }
    }, [image]);

    const handlePrev = useCallback(() => {
        setDirection(-1);
        onPrev();
    }, [onPrev]);

    const handleNext = useCallback(() => {
        setDirection(1);
        onNext();
    }, [onNext]);

    const handleTouchStart = (e: React.TouchEvent) => {
        const touch = e.touches[0];
        if (!touch) return;
        touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    };

    const handleTouchEnd = (e: React.TouchEvent) => {
        const start = touchStartRef.current;
        const touch = e.changedTouches[0];
        touchStartRef.current = null;
        if (!start || !touch) return;

        const dx = touch.clientX - start.x;
        const dy = touch.clientY - start.y;

        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            if (dx < 0) handleNext();
            else handlePrev();
        } else if (dy > 80 && Math.abs(dy) > Math.abs(dx) * 1.2) {
            onClose();
        }
    };

    // Body scroll lock
    useEffect(() => {
        if (image) {
            document.body.classList.add("no-scroll");
        } else {
            document.body.classList.remove("no-scroll");
        }
        return () => {
            document.body.classList.remove("no-scroll");
        };
    }, [image]);

    // Sync state if the user exits native browser fullscreen via OS/browser gesture
    useEffect(() => {
        if (!image) return;
        const onFsChange = () => {
            if (!document.fullscreenElement) {
                setIsFullscreen(false);
            }
        };
        document.addEventListener("fullscreenchange", onFsChange);
        return () => document.removeEventListener("fullscreenchange", onFsChange);
    }, [image]);

    // Keyboard navigation
    useEffect(() => {
        if (!image) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                if (isFullscreen) toggleFullscreen();
                else onClose();
            }
            if (e.key === "ArrowLeft") handlePrev();
            if (e.key === "ArrowRight") handleNext();
            if (e.key === "i" || e.key === "I") setShowInfo((prev) => !prev);
            if (e.key === "f" || e.key === "F") toggleFullscreen();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [image, isFullscreen, onClose, handlePrev, handleNext, toggleFullscreen]);

    if (!image) return null;

    const metadata = image.metadata || {};

    return (
        <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={metadata.title ? `Photo viewer: ${metadata.title}` : "Photo viewer"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className={`fixed inset-0 z-[100] flex items-center justify-center select-none md:cursor-none ${
                isFullscreen ? "bg-black" : "bg-black/95"
            }`}
        >
            {/* Preload adjacent images */}
            {preloadUrls?.prev && <link rel="preload" as="image" href={preloadUrls.prev} />}
            {preloadUrls?.next && <link rel="preload" as="image" href={preloadUrls.next} />}

            {/* 3-column Interactive Navigation Overlay (decoupled from image stage so mobile width isn't squeezed) */}
            <div className="absolute inset-0 flex items-center z-10">
                {/* Left Area -> Previous */}
                <div
                    onClick={(e) => {
                        e.stopPropagation();
                        handlePrev();
                    }}
                    data-cursor="previous"
                    className="h-full w-[18vw] md:w-[22vw] min-w-[44px] cursor-pointer pointer-events-auto"
                />

                {/* Center Area -> Exit fullscreen or Back */}
                <div
                    onClick={(e) => {
                        e.stopPropagation();
                        if (isFullscreen) toggleFullscreen();
                        else onClose();
                    }}
                    data-cursor="back"
                    className="h-full flex-1 cursor-pointer pointer-events-auto"
                />

                {/* Right Area -> Next */}
                <div
                    onClick={(e) => {
                        e.stopPropagation();
                        handleNext();
                    }}
                    data-cursor="next"
                    className="h-full w-[18vw] md:w-[22vw] min-w-[44px] cursor-pointer pointer-events-auto"
                />
            </div>

            {/* Centered Animated Image Stage (full viewport width on mobile, full screen in fullscreen mode) */}
            <div
                className={`relative z-20 flex items-center justify-center pointer-events-none transition-all duration-300 ${
                    isFullscreen
                        ? "w-screen h-[100dvh] p-0"
                        : "w-full h-full px-2 pt-[max(4rem,calc(env(safe-area-inset-top)+3.25rem))] pb-[max(5.5rem,calc(env(safe-area-inset-bottom)+4.75rem))] md:px-10 md:py-20"
                }`}
            >
                <motion.div
                    initial={{ scale: 0.92, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.94, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 280, damping: 28 }}
                    className={`relative flex items-center justify-center ${
                        isFullscreen
                            ? "w-full h-full"
                            : "w-full h-full max-w-[96vw] md:max-w-[86vw] max-h-[82dvh]"
                    }`}
                >
                    <AnimatePresence mode="popLayout" custom={direction} initial={false}>
                        <motion.div
                            key={image.pathname || image.id}
                            custom={direction}
                            variants={slideVariants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{
                                duration: 0.32,
                                ease: [0.22, 1, 0.36, 1],
                            }}
                            className="relative w-full h-full flex items-center justify-center will-change-transform"
                        >
                            <Image
                                src={image.src}
                                alt={metadata.title || "Photo"}
                                fill
                                sizes={isFullscreen ? "100vw" : "(max-width: 768px) 96vw, 86vw"}
                                className={`object-contain ${
                                    isFullscreen
                                        ? "rounded-none"
                                        : "rounded-lg md:rounded-xl drop-shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
                                }`}
                                priority
                            />
                        </motion.div>
                    </AnimatePresence>
                </motion.div>
            </div>

            {/* Top Bar: Title, Quick Camera Summary & Close / Exit Fullscreen Button */}
            <div className="absolute top-0 left-0 right-0 z-40 flex items-start justify-between gap-4 px-4 md:px-6 pt-[max(1rem,env(safe-area-inset-top))] pointer-events-none">
                <div
                    className={`min-w-0 flex flex-col gap-0.5 transition-opacity duration-200 ${
                        isFullscreen ? "opacity-0 pointer-events-none" : "opacity-100"
                    }`}
                >
                    <div className="truncate text-xs md:text-sm tracking-wide text-zinc-200/95">
                        {metadata.title || ""}
                    </div>
                    {(metadata.camera ||
                        metadata.aperture ||
                        metadata.shutterSpeed ||
                        metadata.iso) && (
                        <div className="truncate text-[10px] md:text-[11px] tracking-wider text-zinc-400/90">
                            {[
                                metadata.camera,
                                metadata.aperture
                                    ? `ƒ${metadata.aperture.replace(/^[fƒ]\s*\/?\s*/i, "/")}`
                                    : null,
                                metadata.shutterSpeed,
                                metadata.iso ? `ISO ${metadata.iso}` : null,
                            ]
                                .filter(Boolean)
                                .join(" · ")}
                        </div>
                    )}
                </div>
                {isFullscreen ? (
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            toggleFullscreen();
                        }}
                        data-cursor-ignore
                        aria-label="Exit fullscreen"
                        className="h-10 w-10 shrink-0 rounded-full border border-white/20 bg-black/60 text-zinc-200 hover:text-white hover:border-white/40 active:scale-95 transition-all flex items-center justify-center shadow-lg cursor-pointer pointer-events-auto"
                        title="Exit fullscreen (F / Esc)"
                    >
                        <Minimize2 className="h-4 w-4 md:h-5 md:w-5" />
                    </button>
                ) : (
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onClose();
                        }}
                        data-cursor-ignore
                        aria-label="Close lightbox"
                        className="h-9 w-9 md:h-10 md:w-10 shrink-0 rounded-full border border-white/15 bg-zinc-950/75 text-zinc-300 hover:text-white hover:border-white/30 active:scale-95 transition-all flex items-center justify-center shadow-lg cursor-pointer pointer-events-auto"
                        title="Close (Esc)"
                    >
                        <X className="h-4 w-4 md:h-5 md:w-5" />
                    </button>
                )}
            </div>

            {/* Unified Bottom Floating Pill Toolbar */}
            {!isFullscreen && (
                <div
                    data-cursor-ignore
                    className="absolute bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-40 flex items-center gap-0.5 rounded-full border border-white/12 bg-zinc-950/90 px-2 py-1.5 shadow-2xl pointer-events-auto"
                >
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            handlePrev();
                        }}
                        aria-label="Previous photo"
                        className="h-11 w-11 md:h-9 md:w-9 rounded-full text-zinc-300 hover:text-white hover:bg-white/10 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
                        title="Previous (Left Arrow)"
                    >
                        <ChevronLeft className="h-5 w-5 md:h-4 md:w-4" />
                    </button>

                    {totalImages != null &&
                        totalImages > 0 &&
                        currentIndex != null &&
                        currentIndex > 0 && (
                            <div
                                aria-live="polite"
                                aria-atomic="true"
                                className="min-w-[3.75rem] text-center px-1 text-xs md:text-[11px] tracking-widest text-zinc-300 select-none whitespace-nowrap tabular-nums"
                            >
                                {currentIndex} / {totalImages}
                            </div>
                        )}

                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            handleNext();
                        }}
                        aria-label="Next photo"
                        className="h-11 w-11 md:h-9 md:w-9 rounded-full text-zinc-300 hover:text-white hover:bg-white/10 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
                        title="Next (Right Arrow)"
                    >
                        <ChevronRight className="h-5 w-5 md:h-4 md:w-4" />
                    </button>

                    <div className="h-5 md:h-4 w-px bg-white/15 mx-1" aria-hidden="true" />

                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            setShowInfo((prev) => !prev);
                        }}
                        aria-label="Toggle photo info"
                        aria-pressed={showInfo}
                        className={`h-11 w-11 md:h-9 md:w-9 rounded-full active:scale-95 transition-all flex items-center justify-center cursor-pointer ${
                            showInfo
                                ? "bg-white/15 text-white"
                                : "text-zinc-300 hover:text-white hover:bg-white/10"
                        }`}
                        title="Toggle Info (I)"
                    >
                        <Info className="h-4 w-4" />
                    </button>

                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            toggleFullscreen();
                        }}
                        aria-label="Enter fullscreen"
                        aria-pressed={isFullscreen}
                        className="h-11 w-11 md:h-9 md:w-9 rounded-full text-zinc-300 hover:text-white hover:bg-white/10 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
                        title="Fullscreen (F)"
                    >
                        <Maximize2 className="h-4 w-4" />
                    </button>

                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            void handleShare();
                        }}
                        aria-label={copied ? "Link copied" : "Share photo"}
                        className="h-11 w-11 md:h-9 md:w-9 rounded-full text-zinc-300 hover:text-white hover:bg-white/10 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
                        title={copied ? "Link copied!" : "Share / Copy link"}
                    >
                        {copied ? (
                            <Check className="h-4 w-4 text-emerald-400" />
                        ) : (
                            <Share2 className="h-4 w-4" />
                        )}
                    </button>
                </div>
            )}

            {/* EXIF / Metadata overlay */}
            <PhotoInfo metadata={metadata} isVisible={showInfo && !isFullscreen} />
        </motion.div>
    );
}
