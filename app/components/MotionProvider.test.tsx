import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import MotionProvider from "./MotionProvider";

describe("MotionProvider", () => {
    it("renders children inside Framer MotionConfig", () => {
        render(
            <MotionProvider>
                <span>Gallery Content</span>
            </MotionProvider>
        );
        expect(screen.getByText("Gallery Content")).toBeInTheDocument();
    });
});
