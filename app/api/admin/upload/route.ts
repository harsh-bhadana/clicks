import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { revalidatePath, revalidateTag } from "next/cache";
import { isAdminAuthorized } from "@/app/lib/adminAuth";
import { isValidOrigin } from "@/app/lib/adminValidation";
import { validateImageUpload } from "@/app/lib/uploadValidation";

export async function POST(request: Request) {
    try {
        if (!isValidOrigin(request)) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        if (!(await isAdminAuthorized())) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }

        const formData = await request.formData();
        const file = formData.get("file") as File | null;

        if (!file) {
            return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
        }

        const headerBytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
        const validation = validateImageUpload(file.type, file.size, headerBytes);
        if (!validation.ok || !validation.extension || !validation.mimeType) {
            return NextResponse.json(
                { error: validation.error || "Invalid image upload" },
                { status: 400 }
            );
        }

        const timestamp = new Date().toISOString().replace(/[-:.]/g, "").slice(0, 15);
        const randomStr = Math.random().toString(36).substring(2, 8);
        const fileName = `gallery/${timestamp}_${randomStr}.${validation.extension}`;

        // Upload directly to Vercel Blob with validated MIME type and extension
        const blob = await put(fileName, file, {
            access: "public",
            contentType: validation.mimeType,
        });

        // Revalidate Next.js cache immediately
        revalidateTag("gallery", "max");
        revalidatePath("/");

        return NextResponse.json({
            success: true,
            url: blob.url,
            pathname: blob.pathname,
            filename: file.name,
        });
    } catch (err) {
        console.error("Error uploading image to Vercel Blob:", err);
        const errorMsg = err instanceof Error ? err.message : "Upload failed";
        return NextResponse.json({ error: errorMsg }, { status: 500 });
    }
}
