import type { DeliveryMode } from "./shared";

type ReportRequest =
    | { path: ""; payload: object }
    | { path: "/email"; payload: { deliveryMode: DeliveryMode; [field: string]: unknown }; emailToken: string };

export async function postReport(request: ReportRequest) {
    const headers = new Headers({ "Content-Type": "application/json" });
    if (request.path === "/email") headers.set("Authorization", "Bearer " + request.emailToken);
    // Reserve 5s for upload and 5s for transport. Creation uses one 15s RPC.
    // Email uses two sequential RPCs followed by up to 5s for the sender.
    const timeout = request.path === "/email" ? 45_000 : 25_000;
    try {
        const response = await fetch("/api/reports" + request.path, {
            method: "POST", headers, cache: "no-store", redirect: "error",
            body: JSON.stringify(request.payload), signal: AbortSignal.timeout(timeout),
        });
        return await response.json() as { state: string; url?: string; emailToken?: string; deliveryMode?: DeliveryMode };
    } catch { return { state: "unavailable" }; }
}
