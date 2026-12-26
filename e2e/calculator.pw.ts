import { test, expect, type Page } from "@playwright/test";

test.beforeEach(async ({ page, baseURL }) => {
    await page.route("**/*", route => {
        const url = new URL(route.request().url());
        return url.origin === baseURL && !url.pathname.startsWith("/api/")
            ? route.continue() : route.abort();
    });
    await page.goto("/");
});

async function fits(page: Page) {
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}

async function example(page: Page) {
    await page.getByRole("button", { name: "Try an example" }).click();
    await expect(page.getByLabel("Requests / month").first()).toHaveValue("150000");
    await page.reload();
    await expect(page.getByLabel("Requests / month").last()).toHaveValue("300000");
    await page.getByRole("button", { name: "Calculate savings" }).click();
    await expect(page.getByRole("heading", { name: "Your savings report" })).toBeFocused();
    await expect(page.getByLabel("Estimated costs")).toContainText("$1,725.00");
    await fits(page);
}

test("failed intake leaves manual editing, reload and calculation available", async ({ page }) => {
    await fits(page);
    let calls = 0;
    await page.route("**/api/intake", route => {
        calls++;
        return route.abort();
    });
    await page.getByText("Describe your workload with AI").click();
    await page.getByLabel("Describe your monthly usage").fill("Synthetic workload");
    const create = page.getByRole("button", { name: "Create draft" });
    await create.click();
    await expect(page.getByRole("form", { name: "Plain-English intake" }).getByRole("alert")).toContainText("manually");
    expect(calls).toBe(1);
    await page.getByLabel("Provider").selectOption({ label: "Anthropic" });
    await page.getByLabel("Current model").selectOption("claude-sonnet-5-6");
    await page.getByLabel("Requests / month").fill("1234");
    await page.keyboard.press("Tab");
    const input = page.getByLabel("Input tokens / request");
    await expect(input).toBeFocused();
    await expect(input).toHaveCSS("outline-style", "solid");
    await input.fill("250");
    await page.getByLabel("Output tokens / request").fill("50");
    await page.reload();
    await expect(page.getByLabel("Requests / month")).toHaveValue("1234");
    await page.getByRole("button", { name: "Calculate savings" }).click();
    await expect(page.getByLabel("Estimated costs")).toContainText("$1.23");
    await expect(page.getByText(/sign up for price drops/)).toBeVisible();
    await expect(page.getByRole("heading", { name: "Request a call with Meterline" })).toHaveCount(0);
    await expect(page.getByLabel("Email", { exact: true })).toHaveCount(0);
});

test("a corrected quality still requires review before calculation", async ({ page }) => {
    const workload = {
        provider: "Anthropic", modelId: "claude-sonnet-5-6", task: "chat", quality: "balanced",
        requestsPerMonth: 1000, inputTokens: 800, outputTokens: 200, prefixPercent: 0, batchPercent: 0,
    };
    await page.route("**/api/intake", route => route.fulfill({
        json: { lines: [{ workload, inferred: ["quality"] }] },
    }));
    await page.getByText("Describe your workload with AI").click();
    await page.getByLabel("Describe your monthly usage").fill("1000 Sonnet 5.6 chats a month. Good enough is fine.");
    await page.getByRole("button", { name: "Create draft" }).click();
    await page.getByRole("button", { name: "Review 1 workload" }).click();

    const quality = page.getByRole("combobox", { name: /Quality requirement.*Inferred/ });
    await expect(quality).toHaveValue("balanced");
    await expect(quality.locator("option:checked")).toHaveText("Good enough is fine");
    const review = page.getByRole("checkbox", { name: /I reviewed the AI draft/ });
    const calculate = page.getByRole("button", { name: "Calculate savings" });
    await calculate.click();
    await expect(review).toBeFocused();
    await expect(page.getByLabel("Estimated costs")).toHaveCount(0);
    await review.check();
    await page.reload();
    await expect(quality).toHaveValue("balanced");
    await expect(review).not.toBeChecked();
    await review.check();
    await calculate.click();
    await expect(page.getByLabel("Estimated costs")).toContainText("Current monthly spend$3.60");
});

test("intake waits for all server stages then times out once", async ({ page }) => {
    await page.clock.install();
    let calls = 0;
    await page.route("**/api/intake", () => { calls++; });
    await page.getByText("Describe your workload with AI").click();
    await page.getByLabel("Describe your monthly usage").fill("Synthetic workload");
    await page.getByRole("button", { name: "Create draft" }).click();
    await expect.poll(() => calls).toBe(1);
    await page.clock.fastForward(31_000);
    await expect(page.getByRole("button", { name: "Preparing draft" })).toBeDisabled();
    await page.clock.fastForward(4_000);
    await expect(page.getByRole("form", { name: "Plain-English intake" }).getByRole("alert")).toContainText("timed out");
    expect(calls).toBe(1);
});

const url = "https://example.invalid/reports/12345678-1234-4234-8234-123456789abc";

test("routing comparison and call offer precede any public save", async ({ page }) => {
    let saves = 0;
    await page.route("**/api/reports", route => { saves++; return route.abort(); });
    await example(page);
    const comparison = page.locator(".routing-comparison");
    await expect(comparison).toContainText("Claude Sonnet 5.6");
    await expect(comparison).toContainText("30,000 easy requests");
    await page.getByLabel("Easy share of balanced traffic").selectOption("30");
    await expect(comparison).toContainText("45,000 easy requests");
    await expect(comparison).toContainText("105,000 requests");
    await expect(page.getByRole("heading", { name: "Request a call with Meterline" })).toBeVisible();
    await page.getByRole("link", { name: "Review sharing options" }).click();
    await expect(page.getByRole("region", { name: "Save and share" })).toContainText("Anyone with the link");
    await expect(page.getByRole("button", { name: "Create public link" })).toBeVisible();
    await expect(page.getByLabel("Email", { exact: true })).toHaveCount(0);
    expect(saves).toBe(0);
    await fits(page);
});

for (const deliveryMode of ["off", "test"]) {
    test(`creator can save details with ${deliveryMode} delivery`, async ({ page }) => {
        await example(page);
        await page.route("**/api/reports", route => route.fulfill({
            json: { state: "created", url, deliveryMode, emailToken: "mock" },
        }));
        await page.route("**/api/reports/email", route => {
            expect(route.request().postDataJSON()).toMatchObject({ deliveryMode, call: false, alert: false });
            return route.fulfill({ status: 503, json: { state: "sender_unavailable" } });
        });
        await page.getByText("Create public link").click();
        const off = deliveryMode === "off";
        await expect(page.getByText(off ? /Email is off/ : /Resend test sender/)).toBeVisible();
        await page.getByText(off ? "Save contact details (optional)" : "Email me this report").click();
        await expect(page.getByRole("checkbox", { name: /Contact me about a call/ })).not.toBeChecked();
        await page.getByLabel("Email", { exact: true }).fill("test@example.invalid");
        await page.getByText(off ? "Save details only" : "Save details and request email").click();
        await expect(page.getByText(/Details saved. No email sent/)).toBeVisible();
        await expect(page.getByRole("link", { name: url })).toBeVisible();
        await fits(page);
    });
}

test("pending saves and sends keep the original scenario and link", async ({ page }) => {
    await example(page);
    const calls: string[] = [];
    const scenario = page.getByLabel("Cache hits on eligible prefixes");
    for (const send of [false, true]) {
        const path = send ? "/api/reports/email" : "/api/reports";
        let release!: () => void;
        const gate = new Promise<void>(resolve => { release = resolve; });
        await page.route("**" + path, async route => {
            calls.push(path);
            await gate;
            await route.fulfill({ json: send ? { state: "accepted" } : { state: "created", url, deliveryMode: "normal", emailToken: "mock" } });
        });
        if (send) {
            await page.getByText("Email me this report").click();
            await page.getByLabel("Email", { exact: true }).fill("test@example.invalid");
            await page.getByText("Save details and request email").click();
        } else await page.getByText("Create public link").click();
        await expect.poll(() => calls.includes(path)).toBe(true);
        await expect(scenario).toBeDisabled();
        await expect(page.getByText("Edit workloads")).toBeDisabled();
        release();
        await expect(scenario).toBeEnabled();
        await expect(page.getByRole("link", { name: url })).toBeVisible();
    }
    await expect(page.getByText(/Delivery is not confirmed/)).toBeVisible();
    expect(calls).toEqual(["/api/reports", "/api/reports/email"]);
    await fits(page);
});
