export const ALLOWED_IMAGE_MIME_TYPES: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/avif": "avif",
    "image/heic": "heic",
    "image/heif": "heif",
};

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

/**
 * Verifies file signature (magic bytes) matches one of the allowed raster image formats.
 * Explicitly rejects SVG, HTML, scripts, and spoofed Content-Type payloads.
 */
export function hasValidImageSignature(bytes: Uint8Array, mimeType: string): boolean {
    if (bytes.length < 12) return false;

    if (mimeType === "image/jpeg") {
        return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    }

    if (mimeType === "image/png") {
        return (
            bytes[0] === 0x89 &&
            bytes[1] === 0x50 &&
            bytes[2] === 0x4e &&
            bytes[3] === 0x47 &&
            bytes[4] === 0x0d &&
            bytes[5] === 0x0a &&
            bytes[6] === 0x1a &&
            bytes[7] === 0x0a
        );
    }

    if (mimeType === "image/webp") {
        const riff = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
        const webp = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
        return riff === "RIFF" && webp === "WEBP";
    }

    if (mimeType === "image/avif" || mimeType === "image/heic" || mimeType === "image/heif") {
        const ftyp = String.fromCharCode(bytes[4], bytes[5], bytes[6], bytes[7]);
        if (ftyp !== "ftyp") return false;
        const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
        if (mimeType === "image/avif") {
            return brand === "avif" || brand === "avis" || brand === "mif1";
        }
        return ["heic", "heix", "hevc", "hevx", "heim", "heis", "mif1", "msf1"].includes(brand);
    }

    return false;
}

export interface UploadValidationResult {
    ok: boolean;
    extension?: string;
    mimeType?: string;
    error?: string;
}

/**
 * Validates MIME allowlist, file size, and binary magic bytes for an uploaded image.
 */
export function validateImageUpload(
    mimeType: string,
    size: number,
    bytes: Uint8Array
): UploadValidationResult {
    const normalizedMime = mimeType.toLowerCase().trim();
    const extension = ALLOWED_IMAGE_MIME_TYPES[normalizedMime];

    if (!extension) {
        return { ok: false, error: "Unsupported image format" };
    }

    if (size <= 0 || size > MAX_UPLOAD_BYTES) {
        return { ok: false, error: "File exceeds 10 MB limit" };
    }

    if (!hasValidImageSignature(bytes, normalizedMime)) {
        return { ok: false, error: "Invalid image file signature" };
    }

    return { ok: true, extension, mimeType: normalizedMime };
}
