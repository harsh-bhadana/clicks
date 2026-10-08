"use client";

/**
 * Minimal loading screen shown during route streaming.
 *
 * Matches the exact geometry and typography of IntroLoader so the handoff
 * into client hydration is seamless with no black blink or layout jump.
 */
export default function Loading() {
    return (
        <main className="w-screen h-[100dvh] bg-black flex flex-col items-center justify-center overflow-hidden select-none">
            <div className="flex flex-col items-center gap-6">
                <span className="font-display text-5xl sm:text-7xl md:text-[9rem] font-normal uppercase tracking-[0.22em] text-white/95 pl-[0.22em] leading-none">
                    Clicks
                </span>
                <div className="relative w-56 sm:w-72 md:w-[28rem] h-5 flex items-center justify-center">
                    <div
                        style={{
                            background:
                                "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.45) 50%, transparent 100%)",
                        }}
                        className="h-px w-1/4 opacity-60"
                    />
                </div>
            </div>
        </main>
    );
}
