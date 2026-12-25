import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3197";
export default defineConfig({
    testDir: "./e2e",
    testMatch: "**/*.pw.ts",
    webServer: {
        command: "npm run start -- --hostname 127.0.0.1 --port 3197",
        url: baseURL,
        reuseExistingServer: false,
    },
    use: { baseURL, serviceWorkers: "block" },
    projects: [
        { name: "desktop", use: { viewport: { width: 1280, height: 900 } } },
        { name: "mobile", use: { viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true } },
    ],
});
