import type { DeliveryMode } from "./shared";
import { createHmac, timingSafeEqual } from "node:crypto";
import { optimize, defaultScenario } from "../cost/optimize";
import { identity, readJson } from "../request";

export const validId = (id: unknown): id is string => typeof id === "string" &&
    /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id);

export class Invalid extends Error {}
export function fields(value: unknown, allowed: string[]) {
    if (!value || typeof value !== "object" || Array.isArray(value) ||
        Object.keys(value).some(key => !allowed.includes(key))) throw new Invalid();
    return value as Record<string, unknown>;
}

export function snapshot(input: unknown) {
    const { lines, settings } = fields(input, ["lines", "settings"]);
    const scenario = fields(settings, Object.keys(defaultScenario)) as typeof defaultScenario;
    try {
        const report = optimize(lines, scenario);
        return {
            version: 1, monthlyUsd: report.monthlyUsd, optimized: report.optimized,
            saved: report.saved, annualSaved: report.annualSaved,
            settings: { hitPercent: scenario.hitPercent, routePercent: scenario.routePercent,
                committed: scenario.committed, offPeak: scenario.offPeak },
            lines: report.lines.map(({ workload: w, model, chosen, route, routedRequests,
                monthlyUsd, optimized, meetsQuality }) => ({
                current: model.displayName, proposed: chosen.model.displayName,
                route: route?.displayName ?? null, routedRequests, monthlyUsd, optimized, meetsQuality,
                requests: w.requestsPerMonth, input: w.inputTokens, output: w.outputTokens,
                task: w.task, quality: w.quality, prefix: w.prefixPercent, batch: w.batchPercent,
            })),
        };
    } catch { throw new Invalid(); }
}

export function origin() {
    const url = new URL(process.env.APP_URL ?? "");
    if (url.username || url.password || url.pathname !== "/" || url.search || url.hash ||
        (url.protocol !== "https:" && !(url.protocol === "http:" &&
            ["localhost", "127.0.0.1"].includes(url.hostname) && process.env.VERCEL !== "1"))) {
        throw new Error("Invalid report origin");
    }
    return url.origin;
}

export function reportUrl(id: string) {
    if (!validId(id)) throw new Invalid();
    return origin() + "/reports/" + id;
}

export async function rpc(name: string, args: object): Promise<unknown> {
    const { SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;
    if (!SUPABASE_URL || !/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(SUPABASE_URL) ||
        !SUPABASE_SECRET_KEY?.startsWith("sb_secret_")) throw new Error("Unavailable");
    const result = await fetch(new URL("/rest/v1/rpc/" + name, SUPABASE_URL), {
        method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(15_000),
        headers: { "Content-Type": "application/json", apikey: SUPABASE_SECRET_KEY },
        body: JSON.stringify(args),
    });
    if (!result.ok) throw new Error("Storage failure");
    return result.json();
}

export async function readReport(id: string) {
    if (!validId(id)) return null;
    const data = await rpc("read_report", { report_id: id }) as ReturnType<typeof snapshot> | null;
    if (data === null) return null;
    if (data.version !== 1 || !Array.isArray(data.lines) || !Number.isFinite(data.saved))
        throw new Error("Unsupported snapshot");
    return data;
}

function reportSecret() {
    const secret = process.env.REPORT_IP_SECRET;
    if (!secret || secret.length < 32) throw new Error("Reports unavailable");
    return secret;
}

// Separate the signed message from IP tags, which use the same server secret.
function emailToken(id: string) {
    return createHmac("sha256", reportSecret()).update("tokenfold:report-email:v1:" + id).digest("base64url");
}

export function canEmail(request: Request, id: string) {
    const token = /^Bearer ([A-Za-z0-9_-]{43})$/.exec(request.headers.get("authorization") ?? "")?.[1];
    return !!token && timingSafeEqual(Buffer.from(token), Buffer.from(emailToken(id)));
}

const headers = { "Cache-Control": "private, no-store" };

export function deliveryMode(): DeliveryMode {
    const sender = process.env.EMAIL_FROM?.trim().toLowerCase();
    if (!sender || !process.env.RESEND_API_KEY?.trim()) return "off";
    // Also recognize display-name formats such as Tokenfold <onboarding@resend.dev>.
    return sender.includes("onboarding@resend.dev") ? "test" : "normal";
}

export function createdReport(id: string) {
    return Response.json({ state: "created", url: reportUrl(id),
        emailToken: emailToken(id), deliveryMode: deliveryMode() },
        { status: 201, headers });
}

export function reply(state: string, status = 200) {
    return Response.json({ state }, { status, headers });
}

export async function handle(request: Request, action: (input: unknown, tag: string) => Promise<Response>) {
    if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json")
        return reply("invalid", 415);
    let input;
    try { input = await readJson(request, 8192); }
    catch (e) {
        return reply("invalid", e instanceof RangeError ? 413 : e instanceof DOMException ? 408 : 400);
    }
    try {
        origin();
        const ip = identity(request);
        if (!ip) return reply("unavailable", 503);
        return await action(input, createHmac("sha256", reportSecret()).update(ip).digest("hex"));
    } catch (e) {
        return e instanceof Invalid ? reply("invalid", 400) : reply("unavailable", 503);
    }
}
