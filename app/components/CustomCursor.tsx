"use client";

import { useEffect, useState } from "react";
import { motion, useSpring, useMotionValue } from "framer-motion";

/**
 * A custom interactive cursor component.
 *
 * Replaces the default browser cursor with a visually styled element that follows
 * the mouse using Framer Motion springs. When hovering over interactive elements
 * (like images or elements with `data-cursor`), the cursor expands and displays
 * a contextual label (e.g., "view", "next", "prev").
 */
export default function CustomCursor() {
    const [isFinePointer, setIsFinePointer] = useState(true);
    const [isVisible, setIsVisible] = useState(false);
    const [isHoveringImage, setIsHoveringImage] = useState(false);
    const [cursorLabel, setCursorLabel] = useState("");

    const mouseX = useMotionValue(-100);
    const mouseY = useMotionValue(-100);

    const springConfig = { damping: 25, stiffness: 200 };
    const cursorX = useSpring(mouseX, springConfig);
    const cursorY = useSpring(mouseY, springConfig);

    useEffect(() => {
        if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
            const matches = window.matchMedia("(pointer: fine)").matches;
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setIsFinePointer(matches);
            if (!matches) return;
        }

        let lastTarget: HTMLElement | null = null;

        const resetHover = () => {
            lastTarget = null;
            setIsHoveringImage(false);
            setCursorLabel("");
        };

        const updateTargetFromElement = (target: HTMLElement | null) => {
            if (!target) {
                resetHover();
                return;
            }

            if (target.closest("[data-cursor-ignore]")) {
                setIsHoveringImage(false);
                setCursorLabel("");
                return;
            }

            const interactive =
                target.closest("[data-cursor]") ||
                target.closest(".cursor-pointer") ||
                target.tagName === "IMG";

            if (interactive) {
                const customLabel = (interactive as HTMLElement).getAttribute("data-cursor");
                setCursorLabel(customLabel || "view");
                setIsHoveringImage(true);
            } else {
                setIsHoveringImage(false);
                setCursorLabel("");
            }
        };

        const handleMouseMove = (e: MouseEvent) => {
            mouseX.set(e.clientX);
            mouseY.set(e.clientY);
            setIsVisible(true);

            const target = e.target as HTMLElement;
            if (!target || target === lastTarget) return;
            lastTarget = target;

            updateTargetFromElement(target);
        };

        const handleClick = (e: MouseEvent) => {
            lastTarget = null;
            setIsHoveringImage(false);
            setCursorLabel("");

            const { clientX, clientY } = e;
            requestAnimationFrame(() => {
                const nextTarget = document.elementFromPoint(
                    clientX,
                    clientY
                ) as HTMLElement | null;
                lastTarget = nextTarget;
                updateTargetFromElement(nextTarget);
            });
        };

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                resetHover();
            }
        };

        window.addEventListener("mousemove", handleMouseMove);
        window.addEventListener("click", handleClick);
        window.addEventListener("keydown", handleKeyDown);
        window.addEventListener("blur", resetHover);
        document.addEventListener("mouseleave", resetHover);
        return () => {
            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("click", handleClick);
            window.removeEventListener("keydown", handleKeyDown);
            window.removeEventListener("blur", resetHover);
            document.removeEventListener("mouseleave", resetHover);
        };
    }, [mouseX, mouseY]);

    if (!isFinePointer || !isVisible) return null;

    return (
        <motion.div
            className="fixed top-0 left-0 w-20 h-20 rounded-full border border-white/40 pointer-events-none z-[9999] flex items-center justify-center shadow-lg will-change-transform"
            style={{
                x: cursorX,
                y: cursorY,
                translateX: "-50%",
                translateY: "-50%",
            }}
            animate={{
                scale: isHoveringImage ? 1 : 0.4,
                backgroundColor: isHoveringImage
                    ? "rgba(255, 255, 255, 0.95)"
                    : "rgba(255, 255, 255, 0)",
                borderColor: isHoveringImage
                    ? "rgba(255, 255, 255, 0.95)"
                    : "rgba(255, 255, 255, 0.4)",
            }}
        >
            {isHoveringImage && (
                <motion.span
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-[10px] font-bold text-black uppercase tracking-widest"
                >
                    {cursorLabel}
                </motion.span>
            )}
        </motion.div>
    );
}
