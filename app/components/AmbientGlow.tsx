"use client";

import { useState } from "react";
import { motion } from "framer-motion";

interface AmbientGlowProps {
    glowColor1: string;
    glowColor2: string;
    isShifting: boolean;
}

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
        duration: isShifting ? 0.6 : 1.0,
        ease: isShifting ? ("easeOut" as const) : ("easeInOut" as const),
    };

    return (
        <>
            <motion.div
                animate={{
                    scale: isShifting ? 1.25 : 1,
                    opacity: isShifting ? 0.75 : 0,
                }}
                transition={glowTransition}
                style={{
                    background: `radial-gradient(ellipse closest-side, ${color1} 0%, transparent 100%)`,
                }}
                className="absolute top-1/4 left-1/4 -translate-y-1/2 w-[70vw] h-[70vh] rounded-full pointer-events-none will-change-[transform,opacity]"
            />
            <motion.div
                animate={{
                    scale: isShifting ? 1.25 : 1,
                    opacity: isShifting ? 0.75 : 0,
                }}
                transition={glowTransition}
                style={{
                    background: `radial-gradient(ellipse closest-side, ${color2} 0%, transparent 100%)`,
                }}
                className="absolute bottom-1/4 right-1/4 translate-y-1/2 w-[70vw] h-[70vh] rounded-full pointer-events-none will-change-[transform,opacity]"
            />
        </>
    );
}
