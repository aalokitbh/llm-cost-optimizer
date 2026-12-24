import { postReport } from "../lib/reports/client";
import { bands, offers } from "../lib/reports/shared";
import { useState } from "react";
import type { Report, Scenario } from "../lib/cost/optimize";

export function Share({ report, settings }: { report: Report; settings: Scenario }) {
    const [saved, setSaved] = useState<{ url: string; emailToken?: string }>();
    const url = saved?.url;
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState("");

    async function create() {
        setBusy(true);
        const result = await postReport({ path: "", payload: { lines: report.lines.map(line => line.workload), settings } });
        setBusy(false);
        if (result.state === "created" && result.url) {
            setSaved({ url: result.url, emailToken: result.emailToken });
            setMessage(result.emailToken ? "Public snapshot saved." : "Public snapshot saved. Email is unavailable.");
        } else setMessage(result.state === "limit" ? "Sharing limit reached. Try again in an hour."
            : result.state === "invalid" ? "Check your workloads and scenario."
            : "Sharing unavailable. Your calculation is still here.");
    }

    async function copy() {
        if (!url) return;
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
        {saved?.emailToken && <Delivery id={saved.url.split("/").at(-1)!} emailToken={saved.emailToken} report={report}/>}
    </section>;
}

const notices: Record<string, string> = {
    accepted: "Details saved. The email service accepted your request. Delivery is not confirmed.",
    sender_unavailable: "Details saved. Email sending is unavailable. Copy the link above.",
    failed: "Details saved. We couldn’t confirm sending. Use the link above.",
    duplicate: "Already requested for this address. No second email sent.",
    limit: "Request limit reached. Try again in an hour.",
    invalid: "Check your email address and optional details.",
    forbidden: "Email access is unavailable for this snapshot. You can still copy the public link.",
    missing: "Report not found. Create a new snapshot.",
    unavailable: "Couldn’t confirm saving or sending. Copy the link above.",
};

function Delivery({ id, emailToken, report }: { id: string; emailToken: string; report: Report }) {
    const [state, setState] = useState("");
    const eligible = offers(report.saved, report.monthlyUsd);
    return <details>
        <summary>Email me this report</summary>
        <p>We save your details and preferences privately. Only email is required. We request one email per address for this link.</p>
        <form className="delivery" method="post" onSubmit={async event => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            setState("busy");
            const result = await postReport({ path: "/email", emailToken, payload: {
                id, ...Object.fromEntries(data), alert: data.has("alert"), call: data.has("call"),
            } });
            setState(result.state);
        }}>
            <div className="fields">
                <label>Email<input type="email" name="email" required maxLength={254}/></label>
                <label>Company (optional)<input type="text" name="company" maxLength={100}/></label>
                <label>Role (optional)<input type="text" name="role" maxLength={80}/></label>
                <label>Monthly spend (optional)<select name="spend">
                    <option value="">Prefer not to say</option>
                    {bands.map(band => <option key={band}>{band}</option>)}
                </select></label>
            </div>
            {eligible.call && <label><input type="checkbox" name="call"/>Contact me about a call with Meterline</label>}
            {eligible.alert && <label><input type="checkbox" name="alert"/>Email me about model price drops</label>}
            <button className="primary" disabled={state === "busy"}>{state === "busy" ? "Requesting…" : "Save details and request email"}</button>
            <p role="status">{state && state !== "busy" && (notices[state] ?? notices.unavailable)}</p>
        </form>
    </details>;
}
