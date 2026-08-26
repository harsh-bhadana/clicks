import { describe, it, expect, afterEach } from "vitest";
import { render, fireEvent, screen, cleanup } from "@testing-library/react";
import CustomCursor from "./CustomCursor";

afterEach(() => {
    cleanup();
});

describe("CustomCursor", () => {
    it("stays hidden until the first mousemove event", () => {
        const { container } = render(<CustomCursor />);
        expect(container.firstChild).toBeNull();

        fireEvent.mouseMove(document.body, { clientX: 120, clientY: 80 });
        expect(container.firstChild).not.toBeNull();
    });

    it("shows the data-cursor label on hover and clears it on Escape", () => {
        render(
            <div>
                <CustomCursor />
                <button data-cursor="info">Info</button>
            </div>
        );

        const button = screen.getByRole("button", { name: "Info" });
        fireEvent.mouseMove(button, { clientX: 50, clientY: 50 });
        expect(screen.getByText("info")).toBeInTheDocument();

        fireEvent.keyDown(window, { key: "Escape" });
        expect(screen.queryByText("info")).not.toBeInTheDocument();
    });
});
