import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    images: {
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
        const adminHeaders = [
            { key: "Referrer-Policy", value: "no-referrer" },
            { key: "X-Robots-Tag", value: "noindex, nofollow" },
            { key: "Cache-Control", value: "no-store" },
            { key: "X-Content-Type-Options", value: "nosniff" },
            { key: "X-Frame-Options", value: "DENY" },
        ];
        return [
            { source: "/admin/:path*", headers: adminHeaders },
            { source: "/api/admin/:path*", headers: adminHeaders },
        ];
    },
};

export default nextConfig;
