import { describe, it, expect } from "vitest";
import { validateImageUpload, MAX_UPLOAD_BYTES } from "./uploadValidation";

const makeBytes = (prefix: number[], length = 16) => {
    const arr = new Uint8Array(length);
    prefix.forEach((b, i) => {
        arr[i] = b;
    });
    return arr;
};

describe("validateImageUpload", () => {
    it("accepts valid JPEG, PNG, and WebP signatures", () => {
        const jpeg = makeBytes([0xff, 0xd8, 0xff, 0xe0]);
        expect(validateImageUpload("image/jpeg", 1024, jpeg)).toEqual({
            ok: true,
            extension: "jpg",
            mimeType: "image/jpeg",
        });

        const png = makeBytes([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
        expect(validateImageUpload("image/png", 1024, png)).toEqual({
            ok: true,
            extension: "png",
            mimeType: "image/png",
        });

        const webp = makeBytes([
            0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
        ]);
        expect(validateImageUpload("image/webp", 1024, webp)).toEqual({
            ok: true,
            extension: "webp",
            mimeType: "image/webp",
        });
    });

    it("rejects SVG and non-allowlisted MIME types", () => {
        const svgBytes = new TextEncoder().encode("<svg><script>alert(1)</script></svg>");
        expect(validateImageUpload("image/svg+xml", svgBytes.length, svgBytes).ok).toBe(false);
        expect(validateImageUpload("text/html", svgBytes.length, svgBytes).ok).toBe(false);
    });

    it("rejects spoofed MIME types with mismatched magic bytes", () => {
        const fakeJpeg = new TextEncoder().encode("<html><body>fake</body></html>");
        expect(validateImageUpload("image/jpeg", fakeJpeg.length, fakeJpeg)).toEqual({
            ok: false,
            error: "Invalid image file signature",
        });
    });

    it("rejects empty or oversized files", () => {
        const jpeg = makeBytes([0xff, 0xd8, 0xff, 0xe0]);
        expect(validateImageUpload("image/jpeg", 0, jpeg).ok).toBe(false);
        expect(validateImageUpload("image/jpeg", MAX_UPLOAD_BYTES + 1, jpeg).ok).toBe(false);
    });
});
