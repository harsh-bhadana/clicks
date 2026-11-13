import { describe, it, expect } from "vitest";
import { GET } from "./route";

describe("/api/health", () => {
    it("returns 200 ok with no-store cache header and ISO timestamp", async () => {
        const response = await GET();
        expect(response.status).toBe(200);
        expect(response.headers.get("Cache-Control")).toBe("no-store");

        const body = (await response.json()) as { status: string; timestamp: string };
        expect(body.status).toBe("ok");
        expect(Number.isNaN(Date.parse(body.timestamp))).toBe(false);
    });
});
