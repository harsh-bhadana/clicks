"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { Info, X } from "lucide-react";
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
    const [direction, setDirection] = useState(0);
    const [prevImageKey, setPrevImageKey] = useState(image?.pathname ?? image?.id);
    const touchStartRef = useRef<{ x: number; y: number } | null>(null);

    const imageKey = image?.pathname ?? image?.id;
    if (imageKey !== prevImageKey) {
        setPrevImageKey(imageKey);
        if (showInfo) setShowInfo(false);
    }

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

    // Keyboard navigation
    useEffect(() => {
        if (!image) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
            if (e.key === "ArrowLeft") handlePrev();
            if (e.key === "ArrowRight") handleNext();
            if (e.key === "i" || e.key === "I") setShowInfo((prev) => !prev);
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [image, onClose, handlePrev, handleNext]);

    if (!image) return null;

    const metadata = image.metadata || {};

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 select-none md:cursor-none"
        >
            {/* Preload adjacent images */}
            {preloadUrls?.prev && <link rel="preload" as="image" href={preloadUrls.prev} />}
            {preloadUrls?.next && <link rel="preload" as="image" href={preloadUrls.next} />}

            {/* 3-column Interactive Navigation Layout */}
            <div className="absolute inset-0 flex items-center z-10">
                {/* Left Area -> Previous */}
                <div
                    onClick={(e) => {
                        e.stopPropagation();
                        handlePrev();
                    }}
                    data-cursor="previous"
                    className="h-full w-[22vw] min-w-[56px] cursor-pointer pointer-events-auto"
                />

                {/* Center Area -> Back */}
                <div
                    onClick={(e) => {
                        e.stopPropagation();
                        onClose();
                    }}
                    data-cursor="back"
                    className="h-full flex-1 flex items-center justify-center cursor-pointer pointer-events-auto px-2 py-16 md:py-20"
                >
                    {/* Centered Animated Image Stage */}
                    <motion.div
                        initial={{ scale: 0.92, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.94, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 280, damping: 28 }}
                        className="relative w-full h-full max-w-[92vw] md:max-w-[82vw] max-h-[76vh] flex items-center justify-center pointer-events-none"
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
                                    sizes="(max-width: 768px) 92vw, 82vw"
                                    className="object-contain rounded-lg md:rounded-xl drop-shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
                                    priority
                                    unoptimized
                                />
                            </motion.div>
                        </AnimatePresence>
                    </motion.div>
                </div>

                {/* Right Area -> Next */}
                <div
                    onClick={(e) => {
                        e.stopPropagation();
                        handleNext();
                    }}
                    data-cursor="next"
                    className="h-full w-[22vw] min-w-[56px] cursor-pointer pointer-events-auto"
                />
            </div>

            {/* Mobile Close Button */}
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    onClose();
                }}
                aria-label="Close lightbox"
                className="md:hidden absolute top-[max(1rem,env(safe-area-inset-top))] right-4 z-30 h-10 w-10 rounded-full border border-white/15 bg-zinc-950/60 backdrop-blur-md text-zinc-300 active:scale-95 flex items-center justify-center shadow-lg pointer-events-auto"
            >
                <X className="h-5 w-5" />
            </button>

            {/* Minimal Info Button */}
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    setShowInfo((prev) => !prev);
                }}
                data-cursor="info"
                className="absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-6 z-30 h-10 w-10 rounded-full border border-white/10 bg-zinc-950/40 backdrop-blur-md text-zinc-400 hover:text-white flex items-center justify-center transition-all cursor-pointer shadow-lg active:scale-95 pointer-events-auto"
                title="Toggle Info"
            >
                <Info className="h-5 w-5" />
            </button>

            {/* Subtle Counter */}
            {totalImages != null && totalImages > 0 && currentIndex != null && currentIndex > 0 && (
                <div className="absolute bottom-[max(2rem,env(safe-area-inset-bottom))] right-6 z-30 text-[11px] font-mono tracking-widest text-zinc-500 select-none pointer-events-none">
                    {currentIndex} / {totalImages}
                </div>
            )}

            {/* EXIF / Metadata overlay */}
            <PhotoInfo metadata={metadata} isVisible={showInfo} />
        </motion.div>
    );
}
