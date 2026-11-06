import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.BASE_URL || "https://clicks-nine.vercel.app";

export default defineConfig({
    testDir: "./e2e",
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 1 : 0,
    reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
    use: {
        baseURL,
        trace: "on-first-retry",
    },
    projects: [
        {
            name: "desktop",
            use: {
                ...devices["Desktop Chrome"],
                viewport: { width: 1280, height: 720 },
            },
        },
        {
            name: "mobile",
            use: {
                ...devices["Pixel 7"],
                viewport: { width: 390, height: 844 },
            },
        },
    ],
});
