"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Camera,
    MapPin,
    Calendar,
    Timer,
    Gauge,
    Sliders,
    Zap,
    Database,
    Focus,
    ExternalLink,
    Aperture,
} from "lucide-react";
import type { PhotoMetadata } from "@/app/types";

interface PhotoInfoProps {
    metadata: PhotoMetadata;
    isVisible: boolean;
}

/**
 * Slide-up EXIF/metadata overlay panel for the Lightbox.
 *
 * Hidden by default — toggled by pressing "i" or tapping the info button.
 * Shows mobile camera EXIF settings, GPS link, file specs, and story text.
 */
export default function PhotoInfo({ metadata, isVisible }: PhotoInfoProps) {
    const hasCoords =
        typeof metadata.gpsLatitude === "number" &&
        typeof metadata.gpsLongitude === "number" &&
        Number.isFinite(metadata.gpsLatitude) &&
        Number.isFinite(metadata.gpsLongitude);

    const fileSpecs = [metadata.dimensions, metadata.megapixels, metadata.fileSize]
        .filter(Boolean)
        .join(" · ");

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ y: "100%", opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: "100%", opacity: 0 }}
                    transition={{ type: "spring", damping: 30, stiffness: 300 }}
                    onClick={(e) => e.stopPropagation()}
                    className="absolute bottom-0 left-0 right-0 z-30 pointer-events-auto"
                >
                    <div className="mx-auto max-w-2xl max-h-[55dvh] overflow-y-auto px-5 pb-[max(5.5rem,calc(env(safe-area-inset-bottom)+5rem))] pt-14 md:px-8 bg-gradient-to-t from-black via-black/95 via-70% to-transparent">
                        {/* Subtle sheet handle */}
                        <div className="flex justify-center mb-4 md:hidden" aria-hidden="true">
                            <div className="w-10 h-1 rounded-full bg-white/20" />
                        </div>

                        {/* Title */}
                        {metadata.title && (
                            <h2 className="text-base md:text-lg font-normal text-white tracking-wide mb-2 drop-shadow-sm">
                                {metadata.title}
                            </h2>
                        )}

                        {/* Location, Date & GPS chip (stacked cleanly so long names never squeeze GPS) */}
                        <div className="flex flex-col gap-2 text-zinc-300 text-xs tracking-wide mb-4">
                            {(metadata.location || metadata.date) && (
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                                    {metadata.location && (
                                        <span className="flex items-center gap-1.5 min-w-0">
                                            <MapPin className="w-3 h-3 text-zinc-400 shrink-0" />
                                            <span className="break-words">{metadata.location}</span>
                                        </span>
                                    )}
                                    {metadata.date && (
                                        <span className="flex items-center gap-1.5 whitespace-nowrap shrink-0">
                                            <Calendar className="w-3 h-3 text-zinc-400 shrink-0" />
                                            <span>{metadata.date}</span>
                                        </span>
                                    )}
                                </div>
                            )}
                            {hasCoords && (
                                <div>
                                    <a
                                        href={`https://www.google.com/maps/search/?api=1&query=${metadata.gpsLatitude},${metadata.gpsLongitude}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        data-cursor-ignore
                                        className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-zinc-300 hover:text-white hover:bg-white/10 whitespace-nowrap shrink-0 transition-colors"
                                        title="Open coordinates in Google Maps"
                                    >
                                        {metadata.gpsLatitude!.toFixed(2)},{" "}
                                        {metadata.gpsLongitude!.toFixed(2)}
                                        <ExternalLink className="w-3 h-3 shrink-0" />
                                    </a>
                                </div>
                            )}
                        </div>

                        {/* EXIF Data Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2.5 text-xs mb-4">
                            {metadata.camera && (
                                <div className="flex items-center gap-2 text-zinc-200 col-span-2 sm:col-span-1">
                                    <Camera className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                                    <span className="truncate">{metadata.camera}</span>
                                </div>
                            )}
                            {metadata.lens && (
                                <div className="flex items-center gap-2 text-zinc-200 col-span-2 sm:col-span-2">
                                    <Aperture className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                                    <span className="truncate">{metadata.lens}</span>
                                </div>
                            )}
                            {metadata.aperture && (
                                <div className="flex items-center text-zinc-200">
                                    <span className="text-zinc-400 w-5 text-center shrink-0">
                                        ƒ
                                    </span>
                                    <span>{metadata.aperture.replace(/^[fƒ]\s*\/?\s*/i, "/")}</span>
                                </div>
                            )}
                            {metadata.shutterSpeed && (
                                <div className="flex items-center gap-2 text-zinc-200">
                                    <Timer className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                                    <span>{metadata.shutterSpeed}</span>
                                </div>
                            )}
                            {metadata.iso && (
                                <div className="flex items-center gap-2 text-zinc-200">
                                    <Gauge className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                                    <span>ISO {metadata.iso}</span>
                                </div>
                            )}
                            {metadata.focalLength && (
                                <div className="flex items-center gap-2 text-zinc-200">
                                    <Focus className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                                    <span>{metadata.focalLength}</span>
                                </div>
                            )}
                            {metadata.exposureBias && (
                                <div className="flex items-center gap-2 text-zinc-300">
                                    <Sliders className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                                    <span>EV {metadata.exposureBias}</span>
                                </div>
                            )}
                            {metadata.flash && (
                                <div className="flex items-center gap-2 text-zinc-300">
                                    <Zap className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                                    <span className="truncate">{metadata.flash}</span>
                                </div>
                            )}
                        </div>

                        {/* File specs & category balanced row */}
                        {(fileSpecs || metadata.category) && (
                            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-3 border-t border-white/10 text-[11px] text-zinc-300 mb-3">
                                {fileSpecs && (
                                    <span className="flex items-center gap-1.5 min-w-0">
                                        <Database className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                                        <span className="truncate">{fileSpecs}</span>
                                    </span>
                                )}
                                {metadata.category && (
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 border border-white/10 px-2.5 py-0.5 whitespace-nowrap shrink-0">
                                        <span className="w-1.5 h-1.5 rounded-full bg-accent inline-block" />
                                        {metadata.category}
                                    </span>
                                )}
                            </div>
                        )}

                        {/* Story */}
                        {metadata.story && (
                            <p className="text-xs text-zinc-400 leading-relaxed max-w-lg">
                                {metadata.story}
                            </p>
                        )}
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
