import { createHmac } from "node:crypto";
import { identity, readJson } from "../../../lib/request";
import { generationRequest, readSuggestions } from "../../../lib/intake/extraction";
import { MAX_TEXT } from "../../../lib/intake/review";

export const runtime = "nodejs";


const headers = { "Cache-Control": "no-store" };
const fallback = "Enter your workloads manually below.";

function failure(status: number, message: string) {
    return Response.json({ error: message + " " + fallback }, { status, headers });
}

async function readText(request: Request): Promise<string> {
    const body = await readJson(request, 12 * 1024);
    if (!body || typeof body !== "object" || !("text" in body) || Object.keys(body).length !== 1 || typeof body.text !== "string" ||
        !body.text.trim()) throw new Error("Invalid text");
    if (body.text.length > MAX_TEXT) throw new RangeError();
    return body.text.trim();
}

export async function POST(request: Request) {
    if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
        return failure(415, "Send a JSON description.");
    }
    let text: string;
    try {
        text = await readText(request);
    } catch (error) {
        if (error instanceof Error && error.name === "TimeoutError") {
            return failure(408, "The upload took too long.");
        }
        return error instanceof RangeError
            ? failure(413, "Use at most 2,000 characters and a 12 KiB request.")
            : failure(400, "Provide a nonempty workload description.");
    }

    const { GEMINI_API_KEY, SUPABASE_URL, SUPABASE_SECRET_KEY, INTAKE_IP_SECRET } = process.env;
    const ip = identity(request);
    if (!ip || !GEMINI_API_KEY || !SUPABASE_URL ||
        !/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(SUPABASE_URL) ||
        !SUPABASE_SECRET_KEY?.startsWith("sb_secret_") || !INTAKE_IP_SECRET ||
        INTAKE_IP_SECRET.length < 32) {
        return failure(503, "AI intake is unavailable.");
    }

    // No database confirmation, no paid call. Never refund an ambiguous failure.
    try {
        const ipHash = createHmac("sha256", INTAKE_IP_SECRET).update(ip).digest("hex");
        const reservation = await fetch(new URL("/rest/v1/rpc/reserve_intake", SUPABASE_URL), {
            method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(15_000),
            headers: { "Content-Type": "application/json", apikey: SUPABASE_SECRET_KEY },
            body: JSON.stringify({ ip_hash: ipHash }),
        });
        if (!reservation.ok) throw new Error("Reservation failed");
        const result: unknown = await reservation.json();
        if (result === "ip_limit") return failure(429, "Too many requests. Try again in ten minutes.");
        if (result === "budget") return failure(429, "The shared daily AI limit has been reached.");
        if (result !== "reserved") throw new Error("Reservation unconfirmed");
    } catch {
        return failure(503, "AI intake is unavailable.");
    }

    let stage = "gemini_request";
    let upstreamStatus: number | null = null;

    try {
        const response = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent",
            {
                method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(10_000),
                headers: { "Content-Type": "application/json", "x-goog-api-key": GEMINI_API_KEY },
                body: JSON.stringify(generationRequest(text)),
            }
        );
        upstreamStatus = response.status;
        stage = "gemini_http_response";

        if (!response.ok) {
            throw new Error("Extraction failed");
        }

        stage = "response_parsing";
        const data: unknown = await response.json();

        stage = "schema_validation";
        const lines = readSuggestions(data, text);

        return Response.json({ lines }, { headers });
    } catch (error) {
        if (process.env.NODE_ENV === "development") {
            console.error(`[Gemini Intake Error] stage=${stage} status=${upstreamStatus ?? "none"}`);
        }

        if (upstreamStatus === 503) {
            return failure(503, "AI intake is temporarily unavailable.");
        }
        return error instanceof Error && error.name === "TimeoutError"
            ? failure(504, "AI intake timed out.")
            : failure(502, "We couldn't extract a reliable workload.");
    }
}
