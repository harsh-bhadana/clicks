"use client";

/**
 * Root-level error boundary that catches errors thrown in the root layout itself.
 * Must render its own <html> and <body> tags.
 */
export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    return (
        <html lang="en">
            <body className="min-h-screen bg-[#050505] text-white flex flex-col items-center justify-center gap-6 px-6 text-center antialiased">
                <p className="text-[11px] tracking-[0.4em] text-zinc-500 uppercase">
                    Critical Error
                </p>
                <h1 className="text-3xl md:text-5xl font-light tracking-tight text-zinc-100">
                    Shutter Jammed
                </h1>
                <p className="text-sm text-zinc-400 max-w-md leading-relaxed">
                    An unexpected error occurred while rendering the gallery. Please try reloading
                    the page.
                </p>
                {error.digest && (
                    <p className="text-[10px] text-zinc-600">Digest: {error.digest}</p>
                )}
                <button
                    onClick={reset}
                    className="mt-2 px-7 py-2.5 text-xs tracking-[0.25em] uppercase border border-white/15 rounded-full text-zinc-300 hover:text-white hover:border-white/35 transition-colors cursor-pointer"
                >
                    Reload
                </button>
            </body>
        </html>
    );
}
