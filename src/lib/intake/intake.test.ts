import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "../../app/api/intake/route";
import { MAX_LINES } from "../workload";
import { readFileSync } from "node:fs";
import { generationRequest, readSuggestions } from "./extraction";
import { reviewDrafts } from "./review";
import { parseDraft, restore } from "../draft";

const workload = {
    provider: "Anthropic", modelId: "claude-sonnet-5-6",
    requestsPerMonth: 1000, inputTokens: 500, outputTokens: 100,
    task: "chat", quality: "balanced", prefixPercent: 0, batchPercent: 0,
};
const line = { workload, inferred: ["inputTokens", "outputTokens"] };
const text = "1000 chat calls a month";

function completion(payload: unknown, finishReason = "STOP") {
    const parts = [{ thought: true, text: "discard" }, { text: JSON.stringify(payload) }];
    return { candidates: [{ finishReason, content: { parts } }] };
}

describe("reviewable workload extraction", () => {
    it("keeps the documented prompt and schema in sync with the request", () => {
        const docs = readFileSync("PROMPTS.md", "utf8");
        const request = generationRequest(text);
        const template = docs.split("```text")[1].split("```")[0].trim();
        const source = request.systemInstruction.parts[0].text;
        expect(template.replace("{{cataloguePairs}}", source.split("\n").at(-1)!)).toBe(source);
        const schema = JSON.parse(docs.split("```json")[1].split("```")[0]);
        expect(schema).toEqual(request.generationConfig.responseJsonSchema);
    });

    it("keeps nested array limits out of Gemini's grammar and enforces them on review", () => {
        const request = generationRequest(text);
        const lines = request.generationConfig.responseJsonSchema.properties.lines;
        expect(lines).not.toHaveProperty("maxItems");
        expect(lines.items.properties.inferred).not.toHaveProperty("maxItems");
        expect(request.systemInstruction.parts[0].text).toContain(`up to ${MAX_LINES} lines`);
        const full = Array(MAX_LINES).fill(line);
        expect(reviewDrafts({ lines: full })).toHaveLength(MAX_LINES);
        expect(() => reviewDrafts({ lines: [...full, line] })).toThrow("Invalid line count");
    });

    it("keeps explicit flags and marks values absent from the description", () => {
        const [result] = readSuggestions(completion({ lines: [line] }), text);
        expect(result.workload).toEqual(workload);
        expect(result.inferred).toEqual(expect.arrayContaining(["provider", "quality", "inputTokens"]));
        expect(result.inferred).not.toContain("requestsPerMonth");
    });

    it("flags omitted fields even if the model claims everything was explicit", () => {
        const result = readSuggestions(completion({ lines: [{ workload, inferred: [] }] }), text);
        expect(result[0].inferred).toEqual(expect.arrayContaining(["provider", "modelId", "inputTokens",
            "outputTokens", "quality", "prefixPercent", "batchPercent"]));
    });

    it.each([
        ["Must stay frontier", "frontier", "balanced"],
        ["Good enough is fine", "balanced", "economy"],
        ["Cheapest that works", "economy", "frontier"],
    ])("preserves the explicit label '%s' when the suggestion disagrees", (label, expected, suggested) => {
        const input = `${text}. ${label}.`;
        const wrong = { workload: { ...workload, quality: suggested }, inferred: ["requestsPerMonth"] };
        const [result] = readSuggestions(completion({ lines: [wrong] }), input);
        expect(result.workload).toEqual({ ...workload, quality: expected });
        expect(result.inferred).toEqual(expect.arrayContaining(["quality", "requestsPerMonth"]));
        expect(generationRequest(input).systemInstruction.parts[0].text).toContain(`"${label}" means ${expected}`);
    });

    it.each([
        "Do not choose Cheapest that works.",
        "Must stay frontier is not required.",
        "Cheapest that works?",
        "Must stay frontier. Cheapest that works.",
        "Cheapest that works. Or maybe Must stay frontier.",
        "Cheapest that works. Actually, use frontier.",
        "Cheapest that works. Do not use Cheapest that works.",
    ])("leaves the suggestion for review on ambiguous input '%s'", phrase => {
        const [result] = readSuggestions(completion({ lines: [line] }), `${text}. ${phrase}`);
        expect(result.workload.quality).toBe("balanced");
        expect(result.inferred).toContain("quality");
    });

    it.each([
        "Do not choose:\nCheapest that works.",
        "Do not choose\nCheapest that works.",
        "Don't select:\r\nCheapest that works.",
        "Never use\nCheapest that works.",
    ])("keeps a frontier suggestion when a negation wraps across lines: %s", phrase => {
        const frontier = { ...workload, quality: "frontier" };
        const reply = completion({ lines: [{ workload: frontier, inferred: ["quality"] }] });
        const [result] = readSuggestions(reply, `${text}. ${phrase}`);
        expect(result.workload).toEqual(frontier);
        expect(result.inferred).toContain("quality");
    });

    it("accepts a standalone label on a new line after an ordinary workload description", () => {
        const input = `Do not batch requests. ${text}\nCheapest that works.`;
        const [result] = readSuggestions(completion({ lines: [line] }), input);
        expect(result.workload.quality).toBe("economy");
    });

    it("marks a corrected quality even when the model omitted the flag and the enum appears literally", () => {
        const suggested = completion({ lines: [{ workload, inferred: [] }] });
        const [result] = readSuggestions(suggested, `${text}\nMust stay frontier`);
        expect(result.workload.quality).toBe("frontier");
        expect(result.inferred).toContain("quality");
    });

    it("does not apply one standalone preference across workloads", () => {
        const other = { ...workload, task: "code", requestsPerMonth: 2000, quality: "economy" };
        const input = `${text}. Must stay frontier.\n2000 code requests per month.`;
        const lines = readSuggestions(completion({ lines: [line, { workload: other, inferred: [] }] }), input);
        expect(lines.map(item => item.workload)).toEqual([workload, other]);
        expect(reviewDrafts({ lines }).every(draft => draft.generated)).toBe(true);
    });

    it("rejects an invalid suggestion before considering an explicit label", () => {
        const invalid = { ...line, workload: { ...workload, quality: "unknown" } };
        expect(() => readSuggestions(completion({ lines: [invalid] }), `${text}. Must stay frontier.`)).toThrow();
    });

    it.each([
        ["unknown model", { ...line, workload: { ...workload, modelId: "unsupported" } }],
        ["negative requests", { ...line, workload: { ...workload, requestsPerMonth: -1 } }],
        ["range violation", { ...line, workload: { ...workload, prefixPercent: 101 } }],
        ["invented price", { ...line, workload: { ...workload, price: 0 } }],
        ["unknown inferred key", { ...line, inferred: ["price"] }],
        ["duplicate inferred key", { ...line, inferred: ["quality", "quality"] }],
        ["missing inferred metadata", { workload }],
    ])("rejects all lines on %s", (_, invalid) => {
        expect(() => readSuggestions(completion({ lines: [line, invalid] }), text)).toThrow();
    });

    it("preserves every generated line for review even without inference flags", () => {
        const drafts = reviewDrafts({ lines: [line, { ...line, inferred: [] }] });
        const restored = restore(JSON.stringify(drafts));
        expect(restored.map(d => d.generated)).toEqual([true, true]);
        expect(restored[0].inferred).toEqual(line.inferred);
        expect(restored.map(parseDraft)).toEqual([workload, workload]);
        expect(() => reviewDrafts({ lines: [line], savings: 100 })).toThrow();
    });

    it("rejects truncated, blocked, empty and oversized responses", () => {
        for (const response of [
            completion({ lines: [line] }, "MAX_TOKENS"), { candidates: [] },
            completion({ lines: [] }), completion({ lines: Array(MAX_LINES + 1).fill(line) }),
        ]) expect(() => readSuggestions(response, text)).toThrow();
    });
});

const mockFetch = vi.fn<typeof fetch>();
function request(raw = JSON.stringify({ text }), ip = "192.0.2.1") {
    return new Request("https://example.test/api/intake", {
        method: "POST", body: raw,
        headers: { "content-type": "application/json", "x-vercel-forwarded-for": ip },
    });
}

describe("intake route with mocked network", () => {
    beforeEach(() => {
        vi.stubGlobal("fetch", mockFetch);
        vi.stubEnv("VERCEL", "1");
        vi.stubEnv("GEMINI_API_KEY", "mock-llm");
        vi.stubEnv("SUPABASE_SECRET_KEY", "sb_secret_mock");
        vi.stubEnv("SUPABASE_URL", "https://test.supabase.co");
        vi.stubEnv("INTAKE_IP_SECRET", "x".repeat(32));
    });
    afterEach(() => {
        vi.restoreAllMocks();
        mockFetch.mockReset();
        vi.useRealTimers();
        vi.unstubAllGlobals();
        vi.unstubAllEnvs();
    });

    it.each([[4_900, 200], [15_001, 503]])("reserves once with %i ms latency", async (delay, status) => {
        vi.useFakeTimers();
        vi.spyOn(AbortSignal, "timeout").mockImplementation(ms => {
            const controller = new AbortController();
            setTimeout(() => controller.abort(), ms);
            return controller.signal;
        });
        mockFetch.mockImplementationOnce((_, options) => new Promise((resolve, reject) => {
            options?.signal?.addEventListener("abort", () => reject(new Error("timeout")));
            setTimeout(() => resolve(Response.json("reserved")), delay);
        })).mockResolvedValueOnce(Response.json(completion({ lines: [line] })));
        const pending = POST(request(JSON.stringify({ text: "x".repeat(2000) }).padEnd(12288)));
        await vi.advanceTimersByTimeAsync(4_899);
        expect(mockFetch).toHaveBeenCalledOnce();
        await vi.advanceTimersByTimeAsync(delay - 4_899);
        expect((await pending).status).toBe(status);
        expect(mockFetch).toHaveBeenCalledTimes(status === 200 ? 2 : 1);
    });

    it("ignores spoofable headers without a trusted address", async () => {
        const req = request();
        req.headers.delete("x-vercel-forwarded-for");
        req.headers.set("x-forwarded-for", "192.0.2.2");
        expect((await POST(req)).status).toBe(503);
        vi.stubEnv("VERCEL", undefined);
        vi.stubEnv("NODE_ENV", "production");
        expect((await POST(request())).status).toBe(503);
        expect(mockFetch).not.toHaveBeenCalled();
    });

    it("bounds rolling Gemini text spend even at full model limits", () => {
        const sql = readFileSync("supabase/intake.sql", "utf8");
        expect(sql).toContain("reserved_at <= observed - interval '24 hours 1 minute'");
        const slots = Number(sql.match(/from intake_private\.reservations\) >= (\d+) then/)?.[1]);
        expect(slots).toBe(12);
        const maximum = slots * (1_048_576 * 0.25 + 65_536 * 1.50) / 1_000_000;
        expect(maximum).toBeLessThanOrEqual(5);
        expect(readFileSync("PROMPTS.md", "utf8")).toContain("$" + maximum);
    });

    it("reserves using a pseudonym before a single provider call", async () => {
        mockFetch.mockResolvedValueOnce(Response.json("reserved"))
            .mockResolvedValueOnce(Response.json(completion({ lines: [line] })));
        const response = await POST(request());
        expect(response.status).toBe(200);
        expect(response.headers.get("cache-control")).toBe("no-store");
        expect((await response.json()).lines[0].workload).toEqual(workload);
        expect(mockFetch).toHaveBeenCalledTimes(2);
        const [[rpc, reservation], [provider, options]] = mockFetch.mock.calls;
        expect(String(rpc)).toContain("/rest/v1/rpc/reserve_intake");
        expect(JSON.parse(String(reservation?.body))).toEqual({ ip_hash: expect.stringMatching(/^[a-f0-9]{64}$/) });
        expect(String(provider)).toBe("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent");
        expect(options?.redirect).toBe("error");
        const payload = JSON.parse(String(options?.body));
        expect(payload.tools).toBeUndefined();
        expect(payload.generationConfig).toMatchObject({
            candidateCount: 1, maxOutputTokens: 2048, responseMimeType: "application/json",
            responseJsonSchema: { type: "object", required: ["lines"] },
        });
    });

    it("keeps the #26 chat workload balanced and reviewable after a mocked economy suggestion", async () => {
        const description = "Our support chatbot uses Anthropic Claude Sonnet 5.6 (claude-sonnet-5-6) for 1000 chat requests per month. " +
            "Each request averages 800 input tokens and 200 output tokens. Good enough is fine. " +
            "The repeated input prefix is 0% and 0% can wait 24 hours.";
        const chat = { ...workload, inputTokens: 800, outputTokens: 200 };
        const suggestion = { workload: { ...chat, quality: "economy" }, inferred: ["quality"] };
        mockFetch.mockResolvedValueOnce(Response.json("reserved"))
            .mockResolvedValueOnce(Response.json(completion({ lines: [suggestion] })));
        const response = await POST(request(JSON.stringify({ text: description })));
        expect(response.status).toBe(200);
        expect(mockFetch).toHaveBeenCalledTimes(2);
        const [draft] = reviewDrafts(await response.json());
        expect(parseDraft(draft)).toEqual(chat);
        expect(draft.inferred).toContain("quality");
        expect(draft.generated).toBe(true);
    });

    it("cancels a stalled upload without reserving a slot", async () => {
        vi.useFakeTimers();
        const cancel = vi.fn();
        const body = new ReadableStream<Uint8Array>({ cancel });
        const pending = POST(new Request("https://example.test/api/intake", {
            method: "POST", body, duplex: "half", headers: { "content-type": "application/json" },
        } as RequestInit));
        await vi.advanceTimersByTimeAsync(5_000);
        expect((await pending).status).toBe(408);
        expect(cancel).toHaveBeenCalledOnce();
        expect(mockFetch).not.toHaveBeenCalled();
    });

    it("fails before reservation on empty, malformed or oversized input", async () => {
        expect((await POST(request("invalid"))).status).toBe(400);
        expect((await POST(request('{"text": " "}'))).status).toBe(400);
        expect((await POST(request(JSON.stringify({ text: "x".repeat(2001) })))).status).toBe(413);
        expect((await POST(request(" ".repeat(12289)))).status).toBe(413);
        expect(mockFetch).not.toHaveBeenCalled();
    });

    it("fails closed without trusted IP or configuration", async () => {
        expect((await POST(request(undefined, "1.2.3.4, 1.2.3.5"))).status).toBe(503);
        vi.stubEnv("SUPABASE_SECRET_KEY", undefined);
        expect((await POST(request())).status).toBe(503);
        expect(mockFetch).not.toHaveBeenCalled();
    });

    it.each([["budget", 429], ["ip_limit", 429], ["unexpected", 503]])(
        "skips Gemini on reservation result %s", async (value, status) => {
            mockFetch.mockResolvedValueOnce(Response.json(value));
            expect((await POST(request())).status).toBe(status);
            expect(mockFetch).toHaveBeenCalledTimes(1);
        }
    );

    it("never forwards a database error to the user or proceeds to Gemini", async () => {
        mockFetch.mockRejectedValueOnce(new Error("db-details"));
        const response = await POST(request());
        expect(response.status).toBe(503);
        expect(await response.text()).not.toContain("db-details");
        expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it("does not retry an ambiguous timeout", async () => {
        mockFetch.mockResolvedValueOnce(Response.json("reserved"))
            .mockRejectedValueOnce(new DOMException("Timed out", "TimeoutError"));
        expect((await POST(request())).status).toBe(504);
        expect(mockFetch).toHaveBeenCalledTimes(2);
    });

    it.each([400, 503])("redacts an upstream HTTP %i and avoids retries", async status => {
        vi.stubEnv("NODE_ENV", "development");
        const diagnostic = vi.spyOn(console, "error").mockImplementation(() => {});
        try {
            mockFetch.mockResolvedValueOnce(Response.json("reserved"))
                .mockResolvedValueOnce(Response.json({ error: { message: "private details" } }, { status }));
            const response = await POST(request());
            expect(response.status).toBe(status === 503 ? 503 : 502);
            expect(response.headers.get("cache-control")).toBe("no-store");
            const body = await response.text();
            expect(body).toContain("manually");
            expect(body).not.toContain("private details");
            if (status === 503) expect(body).toContain("temporarily unavailable");
            expect(diagnostic.mock.calls).toEqual([
                [`[Gemini Intake Error] stage=gemini_http_response status=${status}`],
            ]);
            expect(mockFetch).toHaveBeenCalledTimes(2);
        } finally {
            diagnostic.mockRestore();
        }
    });

    it("offers a manual fallback for invalid provider responses", async () => {
        mockFetch.mockResolvedValueOnce(Response.json("reserved"))
            .mockResolvedValueOnce(Response.json({ candidates: [] }));
        const response = await POST(request());
        expect(response.status).toBe(502);
        expect((await response.json()).error).toContain("manually");
    });
});
