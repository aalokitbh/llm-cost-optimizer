import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { POST as save } from "../../app/api/reports/route";
import { POST as email } from "../../app/api/reports/email/route";
import PublicReport, { generateMetadata } from "../../app/reports/[id]/page";
import { defaultScenario } from "../cost/optimize";
import { postReport } from "./client";
import { readReport, snapshot } from "./server";
import { offers } from "./shared";

const id = "dd79baaa-0a29-4367-a872-a50df7586087";
const input = { settings: defaultScenario, lines: [{
    provider: "Anthropic", modelId: "claude-sonnet-5-6", requestsPerMonth: 1000,
    inputTokens: 2000, outputTokens: 100, prefixPercent: 50, batchPercent: 40,
    quality: "balanced", task: "chat",
}] };
const contact = { id, email: "Test@example.org", company: "Private Co", deliveryMode: "normal" } as const;
const post = (body: unknown, token?: string) => new Request("https://untrusted.example", {
    method: "POST", body: JSON.stringify(body),
    headers: { "content-type": "application/json", "x-vercel-forwarded-for": "192.0.2.1",
        ...(token === undefined ? {} : { authorization: "Bearer " + token }) },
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

async function creatorToken() {
    mock.mockResolvedValueOnce(Response.json(id));
    const created = await save(post(input));
    const { emailToken } = await created.json();
    expect(typeof emailToken).toBe("string");
    mock.mockClear(); // Count subsequent email calls separately from creation.
    return emailToken as string;
}

it("reprices valid lines and publishes only snapshot fields", async () => {
    mock.mockResolvedValueOnce(Response.json(id));
    const result = await save(post(input));
    expect(result.status).toBe(201);
    expect(result.headers.get("cache-control")).toContain("no-store");
    expect(result.headers.has("set-cookie")).toBe(false);
    const created = await result.json();
    expect(created).toEqual({ state: "created", url: "https://trusted.example/reports/" + id,
        deliveryMode: "normal", emailToken: expect.stringMatching(/^[A-Za-z0-9_-]{43}$/) });
    expect(mock.mock.calls[0][1].body).not.toContain(created.emailToken);
    const { payload, tag } = JSON.parse(mock.mock.calls[0][1].body);
    expect(tag).toMatch(/^[a-f0-9]{64}$/);
    expect(payload.monthlyUsd).toBeGreaterThan(0);
    expect(payload.saved).toBeCloseTo(payload.monthlyUsd - payload.optimized);
    expect(Object.keys(payload.lines[0]).sort()).toEqual([
        "current", "proposed", "route", "routedRequests", "monthlyUsd", "optimized", "meetsQuality",
        "requests", "input", "output", "task", "quality", "prefix", "batch",
    ].sort());
});

it("denies missing, malformed, forged and report-mismatched tokens before any lookup", async () => {
    const token = await creatorToken();
    const forged = (token[0] === "a" ? "b" : "a") + token.slice(1);
    for (const request of [
        post(contact), post(contact, "invalid"), post(contact, forged),
        post({ ...contact, id: "7b00c000-0b0a-44d4-b69c-d6c049f05f92" }, token),
        post({ ...contact, email: "invalid" }),
    ]) {
        const response = await email(request);
        expect(response.status).toBe(403);
        expect(await response.json()).toEqual({ state: "forbidden" });
    }
    expect(mock).not.toHaveBeenCalled();
});

it("rejects signatures from another server secret", async () => {
    const token = await creatorToken();
    vi.stubEnv("REPORT_IP_SECRET", "b".repeat(32));
    expect((await email(post(contact, token))).status).toBe(403);
    expect(mock).not.toHaveBeenCalled();
});

it("keeps email authorization out of the public page and social metadata", async () => {
    const token = await creatorToken();
    const props = { params: Promise.resolve({ id }) };
    mock.mockImplementation(async () => Response.json(snapshot(input)));
    const html = renderToStaticMarkup(await PublicReport(props));
    const metadata = JSON.stringify(await generateMetadata(props));
    expect(html).toContain("Shared savings estimate");
    expect(metadata).toContain("https://trusted.example/reports/" + id + "/image");
    for (const output of [html, metadata]) {
        expect(output).not.toContain(token);
        expect(output).not.toContain("emailToken");
    }
});

it("keeps the email token in the authorization header of the email POST only", async () => {
    const token = await creatorToken();
    mock.mockResolvedValueOnce(Response.json({ state: "created", emailToken: token }))
        .mockResolvedValueOnce(Response.json({ state: "accepted" }));
    const created = await postReport({ path: "", payload: input });
    await postReport({ path: "/email", payload: contact, emailToken: created.emailToken! });
    expect(mock.mock.calls[0][1].headers.has("authorization")).toBe(false);
    const [url, options] = mock.mock.calls[1];
    expect(url).toBe("/api/reports/email");
    expect(options.headers.get("authorization")).toBe("Bearer " + token);
    expect(JSON.parse(options.body)).toEqual(contact);
    expect(options.redirect).toBe("error");
});

it("allows the creator to request delivery once without forwarding the signature", async () => {
    const token = await creatorToken();
    mock.mockResolvedValueOnce(Response.json(snapshot(input))).mockResolvedValueOnce(Response.json("saved"))
        .mockResolvedValueOnce(Response.json({ id: "message" }))
        .mockResolvedValueOnce(Response.json(snapshot(input))).mockResolvedValueOnce(Response.json("duplicate"));
    const first = await email(post(contact, token));
    const second = await email(post(contact, token));
    expect(first.status).toBe(202);
    expect(await first.json()).toEqual({ state: "accepted" });
    expect(second.status).toBe(409);
    expect(await second.json()).toEqual({ state: "duplicate" });
    expect(mock.mock.calls.map(([url]) => new URL(url).pathname)).toEqual([
        "/rest/v1/rpc/read_report", "/rest/v1/rpc/request_report", "/emails",
        "/rest/v1/rpc/read_report", "/rest/v1/rpc/request_report",
    ]);
    expect(JSON.stringify(mock.mock.calls)).not.toContain(token);
});

it("rejects forged, malformed and oversized inputs before storage", async () => {
    const token = await creatorToken();
    for (const bad of [{ ...input, saved: 200 }, { ...input, settings: {} },
        { ...input, settings: { ...defaultScenario, routePercent: 100 } },
        { ...input, lines: [{ ...input.lines[0], prompt: "secret" }] }])
        expect((await save(post(bad))).status).toBe(400);
    for (const bad of [{ email: "bad" }, { role: "a".repeat(81) }, { call: "yes" },
        { email: "a@b.co\nCc:x@y.co" }, { spend: "anything" }, { id: "../" }])
        expect((await email(post({ ...contact, ...bad }, token))).status).toBe(400);
    expect((await email(post("a".repeat(8193)))).status).toBe(413);
    vi.stubEnv("APP_URL", "http://unsafe.example");
    expect((await save(post(input))).status).toBe(503);
    expect(mock).not.toHaveBeenCalled();
});

it("restricts opt-ins using stored savings", async () => {
    const token = await creatorToken();
    expect(offers(1000, 2000).call).toBe(false);
    expect(offers(1001, 2000).call).toBe(true);
    expect(offers(50, 100).alert).toBe(false);
    expect(offers(49, 100).alert).toBe(true);
    expect(offers(50, 1000).alert).toBe(true);
    mock.mockResolvedValueOnce(Response.json(snapshot(input)));
    expect((await email(post({ ...contact, call: true }, token))).status).toBe(400);
    expect(mock).toHaveBeenCalledTimes(1);
});

it.each(["limit", "duplicate", "unexpected", "outage"])("blocks delivery on %s", async reason => {
    const token = await creatorToken();
    mock.mockResolvedValueOnce(Response.json(snapshot(input)))
        .mockResolvedValueOnce(Response.json(reason, { status: reason === "outage" ? 500 : 200 }));
    const response = await email(post(contact, token));
    expect(response.status).toBe(reason === "limit" ? 429 : reason === "duplicate" ? 409 : 503);
    expect(mock).toHaveBeenCalledTimes(2);
});

it.each(["accepted", "failed", "sender_unavailable"])("reports %s without exposing contacts", async state => {
    const token = await creatorToken();
    mock.mockResolvedValueOnce(Response.json(snapshot(input))).mockResolvedValueOnce(Response.json("saved"))
        .mockResolvedValueOnce(Response.json({ id: "message" }, { status: state === "failed" ? 500 : 200 }));
    if (state === "sender_unavailable") vi.stubEnv("RESEND_API_KEY", "");
    const result = await email(post(contact, token));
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

describe("report deadlines", () => {
    beforeEach(() => {
        vi.useFakeTimers();
        // Node's native AbortSignal.timeout runs independently of Vitest's fake clock.
        vi.spyOn(AbortSignal, "timeout").mockImplementation(ms => {
            const controller = new AbortController();
            setTimeout(() => controller.abort(new DOMException("Timed out", "TimeoutError")), ms);
            return controller.signal;
        });
    });
    afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); });

    function delayed(ms: number, body: unknown) {
        return (_url: URL | string, { signal }: { signal: AbortSignal }) => new Promise<Response>((resolve, reject) => {
            const timer = setTimeout(() => resolve(Response.json(body)), ms);
            signal.addEventListener("abort", () => {
                clearTimeout(timer);
                reject(signal.reason);
            }, { once: true });
        });
    }

    it("allows observed Supabase latency for creation and public previews", async () => {
        const report = snapshot(input);
        mock.mockImplementationOnce(delayed(5_500, id)).mockImplementationOnce(delayed(9_400, report));
        const created = save(post(input));
        await vi.advanceTimersByTimeAsync(5_500);
        expect((await created).status).toBe(201);
        const preview = readReport(id);
        await vi.advanceTimersByTimeAsync(9_400);
        expect(await preview).toEqual(report);
        expect(vi.mocked(AbortSignal.timeout).mock.calls).toEqual([[15_000], [15_000]]);
    });

    it("bounds each email RPC separately and keeps the sender deadline", async () => {
        const token = await creatorToken();
        vi.mocked(AbortSignal.timeout).mockClear();
        mock.mockImplementationOnce(delayed(14_900, snapshot(input)))
            .mockImplementationOnce(delayed(14_900, "saved"))
            .mockImplementationOnce(delayed(4_900, { id: "message" }));
        const result = email(post(contact, token));
        await vi.advanceTimersByTimeAsync(34_700);
        expect((await result).status).toBe(202);
        expect(vi.mocked(AbortSignal.timeout).mock.calls).toEqual([[15_000], [15_000], [5_000]]);
    });

    it.each(["save_report", "request_report"])("does not retry %s or send after its timeout", async name => {
        const token = await creatorToken();
        if (name === "request_report") mock.mockResolvedValueOnce(Response.json(snapshot(input)));
        mock.mockImplementationOnce(delayed(15_001, name === "save_report" ? id : "saved"));
        const result = name === "save_report" ? save(post(input)) : email(post(contact, token));
        await vi.advanceTimersByTimeAsync(15_001);
        const response = await result;
        expect(response.status).toBe(503);
        expect(await response.json()).toEqual({ state: "unavailable" });
        expect(mock).toHaveBeenCalledTimes(name === "save_report" ? 1 : 2);
    });

    it("gives the browser time for upload, sequential work and transport, with no retry", async () => {
        mock.mockImplementationOnce(delayed(24_900, { state: "created" }))
            .mockImplementationOnce(delayed(44_900, { state: "accepted" }))
            .mockImplementationOnce(delayed(45_100, { state: "accepted" }));
        const create = postReport({ path: "", payload: input });
        await vi.advanceTimersByTimeAsync(24_900);
        expect((await create).state).toBe("created");
        const request = { path: "/email", payload: contact, emailToken: "mock" } as const;
        const send = postReport(request);
        await vi.advanceTimersByTimeAsync(44_900);
        expect((await send).state).toBe("accepted");
        const stalled = postReport(request);
        await vi.advanceTimersByTimeAsync(45_100);
        expect((await stalled).state).toBe("unavailable");
        expect(vi.mocked(AbortSignal.timeout).mock.calls).toEqual([[25_000], [45_000], [45_000]]);
        expect(mock).toHaveBeenCalledTimes(3);
    });
});

it.each(["RESEND_API_KEY", "EMAIL_FROM"])("keeps creator access and discloses disabled delivery without %s", async key => {
    vi.stubEnv(key, undefined);
    mock.mockResolvedValueOnce(Response.json(id));
    expect(await (await save(post(input))).json()).toEqual({
        state: "created", url: "https://trusted.example/reports/" + id,
        deliveryMode: "off", emailToken: expect.any(String),
    });
    expect(mock).toHaveBeenCalledOnce();
});

it.each([
    ["onboarding@resend.dev", undefined, false],
    ["Tokenfold <Onboarding@Resend.dev>", "other@example.org", false],
    ["onboarding@resend.dev", " TEST@example.org ", true],
] as const)("restricts test delivery from %s to %s", async (sender, recipient, allowed) => {
    vi.stubEnv("EMAIL_FROM", sender);
    vi.stubEnv("RESEND_TEST_RECIPIENT", recipient);
    mock.mockResolvedValueOnce(Response.json(id));
    const created = await (await save(post(input))).json();
    expect(created).toEqual({ state: "created", url: "https://trusted.example/reports/" + id,
        deliveryMode: "test", emailToken: expect.any(String) });
    mock.mockClear();
    mock.mockResolvedValueOnce(Response.json(snapshot(input))).mockResolvedValueOnce(Response.json("saved"))
        .mockResolvedValueOnce(Response.json({ id: "message" }));
    const result = await email(post({ ...contact, deliveryMode: "test" }, created.emailToken));
    expect(await result.json()).toEqual({ state: allowed ? "accepted" : "sender_unavailable" });
    expect(mock.mock.calls[1][1].body).toContain(contact.company);
    expect(mock).toHaveBeenCalledTimes(allowed ? 3 : 2);
    if (allowed) expect(JSON.parse(mock.mock.calls[2][1].body).to).toEqual(["test@example.org"]);
});

it("rejects missing and malformed delivery choices before storing a lead or sending", async () => {
    const token = await creatorToken();
    for (const deliveryMode of [undefined, null, "", "other", "Normal", "normal ", false, 1, ["normal"], {}]) {
        const response = await email(post({ ...contact, deliveryMode }, token));
        expect(response.status).toBe(400);
        expect(await response.json()).toEqual({ state: "invalid" });
    }
    expect(mock).not.toHaveBeenCalled();
});

const senders = { off: "", test: "onboarding@resend.dev", normal: "sender@example.org" };
it.each([
    ["off", "off"], ["off", "normal"], ["off", "test"],
    ["normal", "off"], ["normal", "test"], ["test", "normal"], ["test", "off"],
] as const)("only saves private details when %s was requested and the sender is %s", async (requested, current) => {
    vi.stubEnv("EMAIL_FROM", senders[requested]);
    vi.stubEnv("RESEND_TEST_RECIPIENT", contact.email);
    const token = await creatorToken();
    vi.stubEnv("EMAIL_FROM", senders[current]);
    mock.mockResolvedValueOnce(Response.json(snapshot(input))).mockResolvedValueOnce(Response.json("saved"));
    const response = await email(post({ ...contact, deliveryMode: requested }, token));
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ state: "sender_unavailable" });
    expect(mock).toHaveBeenCalledTimes(2);
    expect(mock.mock.calls[1][0].pathname).toBe("/rest/v1/rpc/request_report");
    expect(JSON.parse(mock.mock.calls[1][1].body).contact.email).toBe(contact.email.toLowerCase());
});
