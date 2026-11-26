import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import Lightbox from "./Lightbox";
import type { GalleryImage } from "@/app/types";

const sampleImage: GalleryImage = {
    id: 2,
    src: "https://p5ib0cq7107yv1fz.public.blob.vercel-storage.com/gallery/click_2.jpg",
    pathname: "gallery/click_2.jpg",
    metadata: {
        title: "Night Tram",
        camera: "iPhone 15 Pro",
        aperture: "f/1.78",
        shutterSpeed: "1/60s",
        iso: "400",
    },
};

describe("Lightbox", () => {
    it("renders nothing when image is null", () => {
        const { container } = render(
            <Lightbox image={null} onClose={vi.fn()} onPrev={vi.fn()} onNext={vi.fn()} />
        );
        expect(container).toBeEmptyDOMElement();
    });

    it("renders an accessible modal dialog with live counter and controls", () => {
        render(
            <Lightbox
                image={sampleImage}
                onClose={vi.fn()}
                onPrev={vi.fn()}
                onNext={vi.fn()}
                totalImages={12}
                currentIndex={3}
            />
        );

        const dialog = screen.getByRole("dialog", { name: "Photo viewer: Night Tram" });
        expect(dialog).toHaveAttribute("aria-modal", "true");

        const counter = screen.getByText("3 / 12");
        expect(counter).toHaveAttribute("aria-live", "polite");
        expect(counter).toHaveAttribute("aria-atomic", "true");
    });

    it("supports Escape, ArrowLeft, and ArrowRight keyboard navigation", () => {
        const onClose = vi.fn();
        const onPrev = vi.fn();
        const onNext = vi.fn();

        render(
            <Lightbox
                image={sampleImage}
                onClose={onClose}
                onPrev={onPrev}
                onNext={onNext}
                totalImages={12}
                currentIndex={3}
            />
        );

        fireEvent.keyDown(window, { key: "ArrowRight" });
        fireEvent.keyDown(window, { key: "ArrowLeft" });
        fireEvent.keyDown(window, { key: "Escape" });

        expect(onNext).toHaveBeenCalledTimes(1);
        expect(onPrev).toHaveBeenCalledTimes(1);
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("toggles fullscreen via button and F key, and Escape exits fullscreen before closing", () => {
        const onClose = vi.fn();

        render(
            <Lightbox
                image={sampleImage}
                onClose={onClose}
                onPrev={vi.fn()}
                onNext={vi.fn()}
                totalImages={12}
                currentIndex={3}
            />
        );

        const enterBtn = screen.getByRole("button", { name: "Enter fullscreen" });
        fireEvent.click(enterBtn);
        expect(screen.getByRole("button", { name: "Exit fullscreen" })).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Enter fullscreen" })).not.toBeInTheDocument();

        // First Escape exits fullscreen without closing Lightbox
        fireEvent.keyDown(window, { key: "Escape" });
        expect(onClose).not.toHaveBeenCalled();
        expect(screen.getByRole("button", { name: "Enter fullscreen" })).toBeInTheDocument();

        // F toggles fullscreen back on
        fireEvent.keyDown(window, { key: "f" });
        expect(screen.getByRole("button", { name: "Exit fullscreen" })).toBeInTheDocument();
    });
});
