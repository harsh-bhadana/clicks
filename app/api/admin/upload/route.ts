import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { revalidatePath, revalidateTag } from "next/cache";
import { isAdminAuthorized } from "@/app/lib/adminAuth";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(request: Request) {
    try {
        if (!(await isAdminAuthorized())) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }

        const formData = await request.formData();
        const file = formData.get("file") as File | null;

        if (!file) {
            return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
        }

        if (!file.type.startsWith("image/")) {
            return NextResponse.json({ error: "Only image uploads are allowed" }, { status: 400 });
        }

        if (file.size > MAX_UPLOAD_BYTES) {
            return NextResponse.json({ error: "File exceeds 10 MB limit" }, { status: 400 });
        }

        // Sanitize filename and construct Vercel Blob path
        const originalName = file.name;
        const extension = (originalName.split(".").pop() || "jpg").toLowerCase();
        const timestamp = new Date().toISOString().replace(/[-:.]/g, "").slice(0, 15);
        const randomStr = Math.random().toString(36).substring(2, 8);
        const fileName = `gallery/${timestamp}_${randomStr}.${extension}`;

        // Upload directly to Vercel Blob
        const blob = await put(fileName, file, {
            access: "public",
            contentType: file.type,
        });

        // Revalidate Next.js cache immediately
        revalidateTag("gallery", "max");
        revalidatePath("/");

        return NextResponse.json({
            success: true,
            url: blob.url,
            pathname: blob.pathname,
            filename: originalName,
        });
    } catch (err) {
        console.error("Error uploading image to Vercel Blob:", err);
        const errorMsg = err instanceof Error ? err.message : "Upload failed";
        return NextResponse.json({ error: errorMsg }, { status: 500 });
    }
}
