import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, cleanup } from "@testing-library/react";
import AdminAuthGate, { extractHashSecret } from "./AdminAuthGate";

const refreshMock = vi.fn();
vi.mock("next/navigation", () => ({
    useRouter: () => ({ refresh: refreshMock }),
}));

describe("extractHashSecret", () => {
    it("returns null for empty hashes", () => {
        expect(extractHashSecret("")).toBeNull();
        expect(extractHashSecret("#")).toBeNull();
        expect(extractHashSecret("#   ")).toBeNull();
        expect(extractHashSecret("#key=")).toBeNull();
    });

    it("extracts raw secret and #key= secret fragments", () => {
        expect(extractHashSecret("#my-secret")).toBe("my-secret");
        expect(extractHashSecret("#key=my-secret")).toBe("my-secret");
        expect(extractHashSecret("#key=hello%20world")).toBe("hello world");
    });
});

describe("AdminAuthGate", () => {
    const fetchMock = vi.fn();

    beforeEach(() => {
        vi.stubGlobal("fetch", fetchMock);
        fetchMock.mockReset();
        window.history.replaceState(null, "", "/admin");
    });

    afterEach(() => {
        cleanup();
        vi.unstubAllGlobals();
        window.history.replaceState(null, "", "/");
    });

    it("renders 404 when no hash is present and session is unauthorized", async () => {
        fetchMock.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ authorized: false }),
        });

        render(
            <AdminAuthGate>
                <div>Secret Admin Panel</div>
            </AdminAuthGate>
        );

        await waitFor(() => {
            expect(screen.getByText("404")).toBeInTheDocument();
        });
        expect(screen.queryByText("Secret Admin Panel")).not.toBeInTheDocument();
        expect(screen.queryByPlaceholderText(/passcode/i)).not.toBeInTheDocument();
    });

    it("strips the hash immediately, exchanges it for a session cookie, and renders children", async () => {
        window.history.replaceState(null, "", "/admin#my-passkey");
        fetchMock.mockResolvedValueOnce({ ok: true, json: async () => ({ success: true }) });

        render(
            <AdminAuthGate>
                <div>Secret Admin Panel</div>
            </AdminAuthGate>
        );

        await waitFor(() => {
            expect(screen.getByText("Secret Admin Panel")).toBeInTheDocument();
        });
        expect(window.location.hash).toBe("");
        expect(fetchMock).toHaveBeenCalledWith(
            "/api/admin",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({ action: "login", secret: "my-passkey" }),
            })
        );
    });
});
