import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

// Override even a configured checkout. Never read or print real values for comparison.
const markers = {
    APP_URL: "https://app-marker.invalid",
    SUPABASE_URL: "https://db-marker.invalid",
    SUPABASE_SECRET_KEY: "sb_secret_browser_marker",
    INTAKE_IP_SECRET: "intake-marker-".repeat(3),
    REPORT_IP_SECRET: "decafbad".repeat(8),
    RESEND_API_KEY: "sender-key-marker",
    RESEND_TEST_RECIPIENT: "recipient-marker@example.invalid",
    EMAIL_FROM: "sender-marker@example.invalid",
    GEMINI_API_KEY: "intake-key-marker",
};
const env = { ...process.env, ...markers, VERCEL: "0", NEXT_TELEMETRY_DISABLED: "1" };
const options = { env, stdio: "inherit" };
execFileSync("npm", ["run", "build"], options);

const dir = ".next/static";
const assets = readdirSync(dir, { recursive: true, withFileTypes: true }).filter(entry => entry.isFile());
if (!assets.some(entry => entry.name.endsWith(".js"))) throw Error("No client scripts found");
for (const entry of assets) {
    const bytes = readFileSync(join(entry.parentPath, entry.name));
    if (Object.values(markers).some(marker => bytes.includes(marker))) {
        throw Error("Server marker found in client assets");
    }
}
console.log("Checked %d client assets for server markers", assets.length);
execFileSync("playwright", ["test"], options);
