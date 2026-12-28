import type { Metadata } from "next";
import React from "react";
import AdminAuthGate from "./AdminAuthGate";

export const metadata: Metadata = {
    robots: {
        index: false,
        follow: false,
    },
    referrer: "no-referrer",
};

/**
 * Server layout wrapper for admin routes.
 * Applies noindex/no-referrer metadata and delegates stealth session gating
 * to AdminAuthGate (no login form is ever rendered).
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return <AdminAuthGate>{children}</AdminAuthGate>;
}
