import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    images: {
        formats: ["image/avif", "image/webp"],
        remotePatterns: [
            {
                protocol: "https",
                hostname: "p5ib0cq7107yv1fz.public.blob.vercel-storage.com",
                port: "",
                pathname: "/**",
            },
        ],
    },
    async headers() {
        const globalHeaders = [
            { key: "X-Content-Type-Options", value: "nosniff" },
            { key: "X-Frame-Options", value: "DENY" },
            { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
            { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ];
        const adminHeaders = [
            { key: "Referrer-Policy", value: "no-referrer" },
            { key: "X-Robots-Tag", value: "noindex, nofollow" },
            { key: "Cache-Control", value: "no-store" },
            { key: "X-Content-Type-Options", value: "nosniff" },
            { key: "X-Frame-Options", value: "DENY" },
        ];
        return [
            { source: "/:path*", headers: globalHeaders },
            { source: "/admin/:path*", headers: adminHeaders },
            { source: "/api/admin/:path*", headers: adminHeaders },
        ];
    },
};

export default nextConfig;
