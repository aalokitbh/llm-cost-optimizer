import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { POST as save } from "../../app/api/reports/route";
import { POST as email } from "../../app/api/reports/email/route";
import { defaultScenario } from "../cost/optimize";
import { snapshot } from "./server";
import { offers } from "./shared";

const id = "dd79baaa-0a29-4367-a872-a50df7586087";
const input = { settings: defaultScenario, lines: [{
    provider: "Anthropic", modelId: "claude-sonnet-5-6", requestsPerMonth: 1000,
    inputTokens: 2000, outputTokens: 100, prefixPercent: 50, batchPercent: 40,
    quality: "balanced", task: "chat",
}] };
const contact = { id, email: "Test@example.org", company: "Private Co" };
const post = (body: unknown) => new Request("https://untrusted.example", {
    method: "POST", body: JSON.stringify(body),
    headers: { "content-type": "application/json", "x-vercel-forwarded-for": "192.0.2.1" },
});
const mock = vi.fn();
beforeEach(() => {
    vi.stubGlobal("fetch", mock.mockReset());
    for (const [key, value] of Object.entries({
        APP_URL: "https://trusted.example", VERCEL: "1", REPORT_IP_SECRET: "a".repeat(32),
        SUPABASE_URL: "https://mock.supabase.co", SUPABASE_SECRET_KEY: "sb_secret_mock",
        RESEND_API_KEY: "mock", EMAIL_FROM: "test@example.org",
    })) vi.stubEnv(key, value);
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

it("reprices valid lines and publishes only snapshot fields", async () => {
    mock.mockResolvedValueOnce(Response.json(id));
    const result = await save(post(input));
    expect(await result.json()).toEqual({ state: "created", url: "https://trusted.example/reports/" + id });
    const { payload, tag } = JSON.parse(mock.mock.calls[0][1].body);
    expect(tag).toMatch(/^[a-f0-9]{64}$/);
    expect(payload.monthlyUsd).toBeGreaterThan(0);
    expect(payload.saved).toBeCloseTo(payload.monthlyUsd - payload.optimized);
    expect(Object.keys(payload.lines[0]).sort()).toEqual([
        "current", "proposed", "route", "routedRequests", "monthlyUsd", "optimized", "meetsQuality",
        "requests", "input", "output", "task", "quality", "prefix", "batch",
    ].sort());
});

it("rejects forged, malformed and oversized inputs before storage", async () => {
    for (const bad of [{ ...input, saved: 200 }, { ...input, settings: {} },
        { ...input, settings: { ...defaultScenario, routePercent: 100 } },
        { ...input, lines: [{ ...input.lines[0], prompt: "secret" }] }])
        expect((await save(post(bad))).status).toBe(400);
    for (const bad of [{ email: "bad" }, { role: "a".repeat(81) }, { call: "yes" },
        { email: "a@b.co\nCc:x@y.co" }, { spend: "anything" }, { id: "../" }])
        expect((await email(post({ ...contact, ...bad }))).status).toBe(400);
    expect((await email(post("a".repeat(8193)))).status).toBe(413);
    vi.stubEnv("APP_URL", "http://unsafe.example");
    expect((await save(post(input))).status).toBe(503);
    expect(mock).not.toHaveBeenCalled();
});

it("restricts opt-ins using stored savings", async () => {
    expect(offers(1000, 2000).call).toBe(false);
    expect(offers(1001, 2000).call).toBe(true);
    expect(offers(50, 100).alert).toBe(false);
    expect(offers(49, 100).alert).toBe(true);
    expect(offers(50, 1000).alert).toBe(true);
    mock.mockResolvedValueOnce(Response.json(snapshot(input)));
    expect((await email(post({ ...contact, call: true }))).status).toBe(400);
    expect(mock).toHaveBeenCalledTimes(1);
});

it.each(["limit", "duplicate", "unexpected", "outage"])("blocks delivery on %s", async reason => {
    mock.mockResolvedValueOnce(Response.json(snapshot(input)))
        .mockResolvedValueOnce(Response.json(reason, { status: reason === "outage" ? 500 : 200 }));
    const response = await email(post(contact));
    expect(response.status).toBe(reason === "limit" ? 429 : reason === "duplicate" ? 409 : 503);
    expect(mock).toHaveBeenCalledTimes(2);
});

it.each(["accepted", "failed", "sender_unavailable"])("reports %s without exposing contacts", async state => {
    mock.mockResolvedValueOnce(Response.json(snapshot(input))).mockResolvedValueOnce(Response.json("saved"))
        .mockResolvedValueOnce(Response.json({ id: "message" }, { status: state === "failed" ? 500 : 200 }));
    if (state === "sender_unavailable") vi.stubEnv("RESEND_API_KEY", "");
    const result = await email(post(contact));
    expect(await result.json()).toEqual({ state });
    if (state === "sender_unavailable") expect(mock).toHaveBeenCalledTimes(2);
    else {
        const [url, options] = mock.mock.calls[2];
        expect(url).toBe("https://api.resend.com/emails");
        expect(options.body).toContain("https://trusted.example/reports/" + id);
        expect(options.body).not.toContain(contact.company);
        expect(options.headers["Idempotency-Key"]).toHaveLength(64);
    }
});
