type ReportRequest =
    | { path: ""; payload: object }
    | { path: "/email"; payload: object; emailToken: string };

export async function postReport(request: ReportRequest) {
    const headers = new Headers({ "Content-Type": "application/json" });
    if (request.path === "/email") headers.set("Authorization", "Bearer " + request.emailToken);
    try {
        const response = await fetch("/api/reports" + request.path, {
            method: "POST", headers, cache: "no-store", redirect: "error",
            body: JSON.stringify(request.payload), signal: AbortSignal.timeout(20_000),
        });
        return await response.json() as { state: string; url?: string; emailToken?: string };
    } catch { return { state: "unavailable" }; }
}
