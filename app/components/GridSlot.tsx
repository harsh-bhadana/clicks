"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import type { GalleryImage } from "@/app/types";

export interface GridSlotProps {
    image: GalleryImage;
    borderRadius: string;
    isMorphing: boolean;
    /** Grid slot index (0-based). Only the first 6 images get priority loading. */
    index: number;
    onClick: () => void;
    /** Fired when the image finishes loading or errors so the intro overlay can dismiss smoothly. */
    onImageReady?: () => void;
}

export default function GridSlot({
    image,
    borderRadius,
    isMorphing,
    index,
    onClick,
    onImageReady,
}: GridSlotProps) {
    const meta = image.metadata || {};

    return (
        <motion.div
            role="button"
            tabIndex={0}
            aria-label={meta.title ? `Open photo: ${meta.title}` : "Open photo"}
            initial={{ borderRadius }}
            animate={{
                borderRadius: borderRadius,
            }}
            transition={{ duration: isMorphing ? 0.4 : 0.8, ease: "easeInOut" }}
            whileHover={{
                scale: 1.025,
                borderColor: "rgba(255, 255, 255, 0.15)",
                boxShadow: "0 20px 40px -15px rgba(0, 0, 0, 0.7)",
            }}
            whileTap={{ scale: 0.96 }}
            onClick={onClick}
            onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onClick();
                }
            }}
            className="relative w-full h-full overflow-hidden rounded-xl md:rounded-[20px] border border-white/5 bg-zinc-950/20 group cursor-pointer will-change-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
        >
            <Image
                src={image.src}
                alt={meta.title || "Photo"}
                fill
                sizes="(max-width: 768px) 34vw, 25vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                decoding="async"
                loading={index < 6 ? undefined : "eager"}
                priority={index < 6}
                onLoad={onImageReady}
                onError={onImageReady}
            />
        </motion.div>
    );
}
