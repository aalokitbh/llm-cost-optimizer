import { isIP } from "node:net";

// Content-Length alone cannot bound requests using chunked transfer.
export async function readJson(request: Request, maxBytes: number): Promise<unknown> {
    const reader = request.body?.getReader();
    if (!reader) throw new Error("Missing body");
    const decoder = new TextDecoder("utf-8", { fatal: true });
    let timedOut = false;
    const timer = setTimeout(() => {
        timedOut = true;
        void reader.cancel().catch(() => {});
    }, 5_000);
    let size = 0;
    let raw = "";
    try {
        while (true) {
            const { done, value } = await reader.read();
            if (timedOut) throw new DOMException("Slow upload", "TimeoutError");
            if (done) break;
            size += value.byteLength;
            if (size > maxBytes) {
                void reader.cancel().catch(() => {});
                throw new RangeError();
            }
            raw += decoder.decode(value, { stream: true });
        }
    } finally {
        clearTimeout(timer);
        reader.releaseLock();
    }
    return JSON.parse(raw + decoder.decode());
}

export function identity(request: Request): string | null {
    if (process.env.VERCEL === "1") {
        const ip = request.headers.get("x-vercel-forwarded-for");
        return ip && isIP(ip) ? ip : null;
    }
    return process.env.NODE_ENV === "development" ? "local-development" : null;
}

