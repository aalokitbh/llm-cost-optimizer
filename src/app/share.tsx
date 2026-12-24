import { useState } from "react";
import type { Report, Scenario } from "../lib/cost/optimize";

async function post(path: string, payload: object) {
    try {
        const response = await fetch("/api/reports" + path, {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload), signal: AbortSignal.timeout(20000),
        });
        return await response.json() as { state: string; url?: string };
    } catch { return { state: "unavailable" }; }
}

export function Share({ report, settings }: { report: Report; settings: Scenario }) {
    const [url, setUrl] = useState("");
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState("");

    async function create() {
        setBusy(true);
        const result = await post("", { lines: report.lines.map(line => line.workload), settings });
        setBusy(false);
        if (result.state === "created" && result.url) {
            setUrl(result.url);
            setMessage("Public snapshot saved.");
        } else setMessage(result.state === "limit" ? "Sharing limit reached. Try again in an hour."
            : result.state === "invalid" ? "Check your workloads and scenario."
            : "Sharing unavailable. Your calculation is still here.");
    }

    async function copy() {
        try {
            await navigator.clipboard.writeText(url);
            setMessage("Link copied.");
        } catch { setMessage("Select the link and copy it manually."); }
    }

    return <section className="panel card">
        <h2>Save and share</h2>
        <p>Anyone with the link can view and reshare this fixed public snapshot of models, tasks,
            volumes, scenario assumptions, costs and savings. Contact details and pasted text stay out.
            No account or email required.</p>
        {!url ? <button className="primary" disabled={busy} onClick={create}>
            {busy ? "Saving…" : "Create public link"}</button> : <>
            <a className="link" href={url} target="_blank" rel="noreferrer">{url}</a>
            <button className="secondary mt-3" onClick={copy}>Copy link</button>
        </>}
        <p role="status">{message}</p>
    </section>;
}
