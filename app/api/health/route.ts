import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Lightweight health check endpoint for uptime monitoring (e.g., UptimeRobot, Better Stack).
 * Intentionally reveals no secrets, environment details, or internal versions.
 */
export async function GET() {
    return NextResponse.json(
        { status: "ok", timestamp: new Date().toISOString() },
        {
            status: 200,
            headers: {
                "Cache-Control": "no-store",
            },
        }
    );
}
