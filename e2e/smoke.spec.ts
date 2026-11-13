import { test, expect } from "@playwright/test";

test.describe("Clicks gallery smoke tests", () => {
    test("loads gallery grid with controls and zero console errors", async ({ page }) => {
        const errors: string[] = [];
        page.on("console", (msg) => {
            if (msg.type() === "error") errors.push(msg.text());
        });

        await page.goto("/");

        // Wait for intro overlay to clear and grid tiles to render
        const images = page.locator("section img");
        await expect(images).toHaveCount(12, { timeout: 15_000 });

        await expect(page.getByRole("button", { name: /pause grid animation/i })).toBeVisible();
        await expect(page.getByRole("button", { name: /shuffle grid photos/i })).toBeVisible();
        expect(errors).toEqual([]);
    });

    test("toggles Pause/Play and opens Lightbox with controls", async ({ page }) => {
        await page.goto("/");

        const pauseBtn = page.getByRole("button", { name: /pause grid animation/i });
        await pauseBtn.waitFor({ state: "visible", timeout: 15_000 });
        await pauseBtn.click();

        await expect(page.getByRole("button", { name: /resume grid animation/i })).toBeVisible();

        // Open first photo into Lightbox
        await page.locator("section img").first().click({ force: true });
        await expect(page.getByRole("button", { name: /close lightbox/i })).toBeVisible();
        await expect(page.getByRole("button", { name: /next photo/i })).toBeVisible();
        await expect(page.getByRole("button", { name: /previous photo/i })).toBeVisible();

        // Toggle photo info sheet
        await page.getByRole("button", { name: /toggle photo info/i }).click();
        await page.getByRole("button", { name: /close lightbox/i }).click();
        await expect(page.getByRole("button", { name: /close lightbox/i })).toBeHidden();
    });

    test("keeps /admin and /admin/upload hidden behind 404 when unauthenticated", async ({
        page,
    }) => {
        for (const path of ["/admin", "/admin/upload"]) {
            await page.goto(path);
            await expect(page.getByText("404")).toBeVisible({ timeout: 10_000 });
            await expect(page.locator('input[type="password"]')).toHaveCount(0);
        }
    });

    test("serves healthy /api/health, /robots.txt, and /manifest.webmanifest", async ({
        request,
    }) => {
        const health = await request.get("/api/health");
        expect(health.status()).toBe(200);
        const body = (await health.json()) as { status?: string };
        expect(body.status).toBe("ok");

        const robots = await request.get("/robots.txt");
        expect(robots.status()).toBe(200);
        expect(await robots.text()).toContain("Disallow: /admin");

        const manifest = await request.get("/manifest.webmanifest");
        expect(manifest.status()).toBe(200);
    });
});
