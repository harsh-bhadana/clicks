import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import GridSlot from "./GridSlot";
import type { GalleryImage } from "@/app/types";

const sampleImage: GalleryImage = {
    id: 1,
    src: "https://p5ib0cq7107yv1fz.public.blob.vercel-storage.com/gallery/click_1.jpg",
    pathname: "gallery/click_1.jpg",
    metadata: { title: "Golden Hour" },
};

describe("GridSlot", () => {
    it("renders as a keyboard-focusable button with an accessible label", () => {
        const onClick = vi.fn();
        render(
            <GridSlot
                image={sampleImage}
                borderRadius="20px"
                isMorphing={false}
                index={0}
                onClick={onClick}
            />
        );

        const tile = screen.getByRole("button", { name: "Open photo: Golden Hour" });
        expect(tile).toHaveAttribute("tabindex", "0");

        fireEvent.click(tile);
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("triggers onClick when pressing Enter or Space", () => {
        const onClick = vi.fn();
        render(
            <GridSlot
                image={sampleImage}
                borderRadius="20px"
                isMorphing={false}
                index={1}
                onClick={onClick}
            />
        );

        const tile = screen.getByRole("button", { name: "Open photo: Golden Hour" });
        fireEvent.keyDown(tile, { key: "Enter" });
        fireEvent.keyDown(tile, { key: " " });
        fireEvent.keyDown(tile, { key: "Escape" });

        expect(onClick).toHaveBeenCalledTimes(2);
    });
});
