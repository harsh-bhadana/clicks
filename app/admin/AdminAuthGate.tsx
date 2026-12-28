"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import NotFound from "@/app/not-found";

/**
 * Extracts a raw secret from a URL hash fragment (`#<secret>` or `#key=<secret>`).
 * Returns null if the hash is empty.
 */
export function extractHashSecret(hash: string): string | null {
    const trimmed = hash.replace(/^#/, "").trim();
    if (!trimmed) return null;

    if (trimmed.startsWith("key=")) {
        const value = decodeURIComponent(trimmed.slice(4)).trim();
        return value.length > 0 ? value : null;
    }

    return decodeURIComponent(trimmed);
}

interface AdminAuthGateProps {
    children: React.ReactNode;
}

/**
 * Stealth auth gate for admin routes.
 * Checks for an existing valid session cookie without exposing any login UI.
 */
export default function AdminAuthGate({ children }: AdminAuthGateProps) {
    const router = useRouter();
    const [status, setStatus] = useState<"checking" | "authorized" | "unauthorized">("checking");

    useEffect(() => {
        let cancelled = false;

        const verify = async () => {
            try {
                const hashSecret = extractHashSecret(window.location.hash);
                if (hashSecret) {
                    // Strip the secret fragment from the address bar immediately
                    window.history.replaceState(
                        null,
                        "",
                        window.location.pathname + window.location.search
                    );

                    const loginRes = await fetch("/api/admin", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ action: "login", secret: hashSecret }),
                    });

                    if (!cancelled) {
                        if (loginRes.ok) {
                            router.refresh();
                            setStatus("authorized");
                        } else {
                            setStatus("unauthorized");
                        }
                    }
                    return;
                }

                const res = await fetch("/api/admin", { cache: "no-store" });
                const data = await res.json();
                if (!cancelled) {
                    setStatus(data.authorized ? "authorized" : "unauthorized");
                }
            } catch {
                if (!cancelled) setStatus("unauthorized");
            }
        };

        void verify();
        return () => {
            cancelled = true;
        };
    }, [router]);

    if (status === "checking") {
        return <div className="min-h-[100dvh] w-screen bg-black" />;
    }

    if (status === "unauthorized") {
        return <NotFound />;
    }

    return <>{children}</>;
}
