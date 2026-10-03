"use client";

import { useState } from "react";
import { motion } from "framer-motion";

interface AmbientGlowProps {
    glowColor1: string;
    glowColor2: string;
    isShifting: boolean;
}

/**
 * Dual symmetric radial-gradient ambient glows behind the gallery grid.
 *
 * Uses viewport-balanced sizing, both horizontal and vertical centering, and
 * a soft multi-stop Gaussian-like falloff so the glow reads evenly on both
 * widescreen desktop and portrait mobile without expensive CSS blur filters.
 */
export default function AmbientGlow({ glowColor1, glowColor2, isShifting }: AmbientGlowProps) {
    const [displayedColors, setDisplayedColors] = useState({
        color1: glowColor1,
        color2: glowColor2,
    });

    if (
        isShifting &&
        (displayedColors.color1 !== glowColor1 || displayedColors.color2 !== glowColor2)
    ) {
        setDisplayedColors({ color1: glowColor1, color2: glowColor2 });
    }

    const { color1, color2 } = displayedColors;

    const glowTransition = {
        duration: isShifting ? 0.65 : 1.05,
        ease: isShifting ? ("easeOut" as const) : ("easeInOut" as const),
    };

    const softRadial = (color: string) =>
        `radial-gradient(circle closest-side, ${color} 0%, color-mix(in srgb, ${color} 45%, transparent) 38%, color-mix(in srgb, ${color} 12%, transparent) 68%, transparent 100%)`;

    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
            <motion.div
                animate={{
                    scale: isShifting ? 1.18 : 1,
                    opacity: isShifting ? 0.55 : 0,
                }}
                transition={glowTransition}
                style={{
                    background: softRadial(color1),
                }}
                className="absolute top-[28%] left-[32%] -translate-x-1/2 -translate-y-1/2 w-[70vmax] h-[70vmax] rounded-full pointer-events-none will-change-[transform,opacity]"
            />
            <motion.div
                animate={{
                    scale: isShifting ? 1.18 : 1,
                    opacity: isShifting ? 0.55 : 0,
                }}
                transition={glowTransition}
                style={{
                    background: softRadial(color2),
                }}
                className="absolute bottom-[28%] right-[32%] translate-x-1/2 translate-y-1/2 w-[70vmax] h-[70vmax] rounded-full pointer-events-none will-change-[transform,opacity]"
            />
        </div>
    );
}
