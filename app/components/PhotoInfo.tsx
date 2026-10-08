"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Camera,
    MapPin,
    Calendar,
    Aperture,
    Timer,
    Gauge,
    Sliders,
    Zap,
    Database,
    Focus,
    ExternalLink,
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
    const hasCoords = metadata.gpsLatitude !== undefined && metadata.gpsLongitude !== undefined;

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
                    <div className="mx-auto max-w-2xl px-5 pb-[max(5.25rem,calc(env(safe-area-inset-bottom)+4.75rem))] pt-16 md:px-8 bg-gradient-to-t from-black via-black/95 via-65% to-transparent">
                        {/* Title & Location */}
                        {metadata.title && (
                            <h2 className="text-lg font-normal text-white tracking-wide mb-1 drop-shadow-sm">
                                {metadata.title}
                            </h2>
                        )}
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-zinc-300 text-xs tracking-wider mb-5">
                            {metadata.location && (
                                <span className="flex items-center gap-1.5">
                                    <MapPin className="w-3 h-3 text-zinc-400" />
                                    {metadata.location}
                                    {hasCoords && (
                                        <a
                                            href={`https://www.google.com/maps/search/?api=1&query=${metadata.gpsLatitude},${metadata.gpsLongitude}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            data-cursor-ignore
                                            className="inline-flex items-center gap-1 text-[10px] text-zinc-400 hover:text-white underline underline-offset-2 ml-1"
                                            title="Open coordinates in Google Maps"
                                        >
                                            {metadata.gpsLatitude!.toFixed(2)},{" "}
                                            {metadata.gpsLongitude!.toFixed(2)}
                                            <ExternalLink className="w-2.5 h-2.5" />
                                        </a>
                                    )}
                                </span>
                            )}
                            {metadata.date && (
                                <span className="flex items-center gap-1.5">
                                    <Calendar className="w-3 h-3 text-zinc-400" />
                                    {metadata.date}
                                </span>
                            )}
                        </div>

                        {/* EXIF Data Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-2.5 text-xs mb-4">
                            {metadata.camera && (
                                <div className="flex items-center gap-2 text-zinc-200">
                                    <Camera className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                                    <span className="truncate">{metadata.camera}</span>
                                </div>
                            )}
                            {metadata.lens && (
                                <div className="flex items-center gap-2 text-zinc-200">
                                    <Aperture className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                                    <span className="truncate">{metadata.lens}</span>
                                </div>
                            )}
                            {metadata.aperture && (
                                <div className="flex items-center gap-2 text-zinc-200">
                                    <span className="text-zinc-400 text-[11px] w-3.5 text-center shrink-0">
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
                            {metadata.category && (
                                <div className="flex items-center gap-2 text-zinc-300">
                                    <span className="w-2 h-2 rounded-full bg-accent inline-block shrink-0" />
                                    <span>{metadata.category}</span>
                                </div>
                            )}
                            {(metadata.fileSize || metadata.dimensions || metadata.megapixels) && (
                                <div className="flex items-center gap-2 text-zinc-300 col-span-2 sm:col-span-3">
                                    <Database className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                                    <span>
                                        {[
                                            metadata.dimensions,
                                            metadata.megapixels,
                                            metadata.fileSize,
                                        ]
                                            .filter(Boolean)
                                            .join("  ·  ")}
                                    </span>
                                </div>
                            )}
                        </div>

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
