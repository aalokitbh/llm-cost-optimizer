import { createHash } from "node:crypto";
import { canEmail, deliveryMode, fields, handle, Invalid, readReport, reply, reportUrl, rpc, validId } from "../../../../lib/reports/server";
import { bands, offers, type DeliveryMode } from "../../../../lib/reports/shared";

function clean(value: unknown, max: number) {
    if (value === undefined) return "";
    if (typeof value !== "string" || value.length > max || /\p{C}/u.test(value)) throw new Invalid();
    return value.trim();
}

function contactDetails(data: Record<string, unknown>) {
    const email = clean(data.email, 254).toLowerCase();
    const [local, domain, extra] = email.split("@");
    if (extra !== undefined || !domain || !local || local.length > 64 ||
        !/^[a-z0-9_+%-]+(?:\.[a-z0-9_+%-]+)*$/.test(local) ||
        !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*\.[a-z]{2,63}$/.test(domain))
        throw new Invalid();
    const spend = clean(data.spend, 32);
    const { call = false, alert = false } = data;
    if ((spend && !bands.includes(spend)) || typeof call !== "boolean" || typeof alert !== "boolean")
        throw new Invalid();
    return { email, company: clean(data.company, 100), role: clean(data.role, 80), spend, call, alert };
}

async function deliver(id: string, email: string, requestedMode: DeliveryMode) {
    const mode = deliveryMode();
    // Never widen consent if configuration changed while the form was open.
    if (mode === "off" || requestedMode !== mode ||
        (mode === "test" && email !== process.env.RESEND_TEST_RECIPIENT?.trim().toLowerCase())) {
        return reply("sender_unavailable", 503);
    }
    const { RESEND_API_KEY, EMAIL_FROM } = process.env;
    if (!RESEND_API_KEY || !EMAIL_FROM) return reply("sender_unavailable", 503);
    try {
        const result = await fetch("https://api.resend.com/emails", {
            method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(5000),
            headers: { Authorization: "Bearer " + RESEND_API_KEY, "Content-Type": "application/json",
                "Idempotency-Key": createHash("sha256").update(id + email).digest("hex") },
            body: JSON.stringify({ from: EMAIL_FROM, to: [email], subject: "Your Tokenfold estimate",
                text: "View your public LLM cost estimate at " + reportUrl(id) }),
        });
        if (result.ok) {
            const body = await result.json();
            if (typeof body?.id === "string" && body.id.trim()) return reply("accepted", 202);
        }
    } catch { /* An ambiguous result must not trigger a second send. */ }
    return reply("failed", 502);
}

export function POST(request: Request) {
    return handle(request, async (input, tag) => {
        const data = fields(input, ["id", "email", "company", "role", "spend", "call", "alert", "deliveryMode"]);
        const { id, deliveryMode: requestedMode } = data;
        if (!validId(id)) throw new Invalid();
        if (!canEmail(request, id)) return reply("forbidden", 403);
        if (requestedMode !== "off" && requestedMode !== "test" && requestedMode !== "normal") throw new Invalid();
        const contact = contactDetails(data);
        const report = await readReport(id);
        if (!report) return reply("missing", 404);
        const eligible = offers(report.saved, report.monthlyUsd);
        if ((contact.alert && !eligible.alert) || (contact.call && !eligible.call)) throw new Invalid();
        const result = await rpc("request_report", { target: id, contact, tag });
        if (result === "limit") return reply("limit", 429);
        if (result === "duplicate") return reply("duplicate", 409);
        if (result !== "saved") return reply("unavailable", 503);
        return deliver(id, contact.email, requestedMode);
    });
}
