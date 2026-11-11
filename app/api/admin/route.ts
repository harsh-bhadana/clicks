import { NextResponse } from "next/server";
import { put, del } from "@vercel/blob";
import { cookies } from "next/headers";
import { revalidatePath, revalidateTag } from "next/cache";
import {
    SESSION_COOKIE_NAME,
    createSessionToken,
    getSessionCookieOptions,
    isAdminAuthorized,
    verifyAdminSecret,
} from "@/app/lib/adminAuth";
import {
    checkLoginRateLimitAsync,
    isValidGalleryBlobUrl,
    isValidOrigin,
    sanitizeMetadataMap,
} from "@/app/lib/adminValidation";

export async function GET() {
    const auth = await isAdminAuthorized();
    return NextResponse.json({ authorized: auth });
}

export async function POST(request: Request) {
    try {
        if (!isValidOrigin(request)) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        let body: Record<string, unknown>;
        try {
            const parsed: unknown = await request.json();
            if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
                return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
            }
            body = parsed as Record<string, unknown>;
        } catch {
            return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
        }
        const { action } = body;

        // ── 1. Admin Login (hash-fragment or API secret exchange) ────────────
        if (action === "login") {
            const clientIp =
                request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
                request.headers.get("x-real-ip") ||
                "unknown";

            if (!(await checkLoginRateLimitAsync(clientIp))) {
                return NextResponse.json({ error: "Too many attempts" }, { status: 429 });
            }

            const candidate = body.secret ?? body.password;
            if (typeof candidate === "string" && verifyAdminSecret(candidate)) {
                const token = createSessionToken();
                if (!token) {
                    return NextResponse.json({ error: "Auth not configured" }, { status: 500 });
                }
                const cookieStore = await cookies();
                cookieStore.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
                return NextResponse.json({ success: true });
            }
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // ── 2. Admin Logout ──────────────────────────────────────────────────
        if (action === "logout") {
            const cookieStore = await cookies();
            cookieStore.delete(SESSION_COOKIE_NAME);
            return NextResponse.json({ success: true });
        }

        // All other actions require authorization
        if (!(await isAdminAuthorized())) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }

        // ── 3. Save Metadata Map ─────────────────────────────────────────────
        if (action === "saveMetadata") {
            const cleanMap = sanitizeMetadataMap(body.metadataMap);
            if (!cleanMap) {
                return NextResponse.json({ error: "Invalid metadata map" }, { status: 400 });
            }

            // Write metadata.json to Vercel Blob with constant pathname
            const blob = await put("gallery/metadata.json", JSON.stringify(cleanMap, null, 2), {
                access: "public",
                addRandomSuffix: false,
                allowOverwrite: true,
                contentType: "application/json",
            });

            // Revalidate Next.js cache
            revalidateTag("gallery", "max");
            revalidatePath("/");

            return NextResponse.json({ success: true, url: blob.url });
        }

        // ── 4. Delete Image Blob ─────────────────────────────────────────────
        if (action === "deleteImage") {
            const { url } = body;
            if (typeof url !== "string" || !isValidGalleryBlobUrl(url)) {
                return NextResponse.json(
                    { error: "Valid gallery blob URL is required for deletion" },
                    { status: 400 }
                );
            }

            await del(url);

            // Revalidate Next.js cache
            revalidateTag("gallery", "max");
            revalidatePath("/");

            return NextResponse.json({ success: true });
        }

        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    } catch (err) {
        console.error("Error in admin API route:", err);
        const errorMsg = err instanceof Error ? err.message : "Server error";
        return NextResponse.json({ error: errorMsg }, { status: 500 });
    }
}
