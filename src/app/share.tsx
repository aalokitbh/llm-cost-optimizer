import { postReport } from "../lib/reports/client";
import { bands, offers, type DeliveryMode } from "../lib/reports/shared";
import { useState } from "react";
import type { Report, Scenario } from "../lib/cost/optimize";

type Pending = { busy: boolean; setBusy: (pending: boolean) => void };

export function Share({ report, settings, busy, setBusy }: Pending & { report: Report; settings: Scenario }) {
    const [saved, setSaved] = useState<{ url: string; emailToken?: string; mode: DeliveryMode }>();
    const url = saved?.url;
    const [message, setMessage] = useState("");

    async function create() {
        setBusy(true);
        const result = await postReport({ path: "", payload: { lines: report.lines.map(line => line.workload), settings } });
        setBusy(false);
        if (result.state === "created" && result.url) {
            setSaved({ url: result.url, emailToken: result.emailToken, mode: result.deliveryMode ?? "off" });
            setMessage("Public snapshot saved.");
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

    return <section className="panel card" id="share-report" tabIndex={-1} aria-labelledby="share-heading">
        <h2 id="share-heading">Save and share</h2>
        <p>Creating a link stores a public snapshot until the owner deletes it. Anyone with the link can view and reshare your models, tasks,
            volumes, scenario assumptions, costs and savings. Contact details and pasted text stay out.
            No email required. Copy the link before editing or leaving this report.</p>
        {!url ? <button className="primary" disabled={busy} onClick={create}>
            {busy ? "Saving…" : "Create public link"}</button> : <>
            <a className="link" href={url} target="_blank" rel="noreferrer">{url}</a>
            <button className="secondary mt-3" onClick={copy}>Copy link</button>
        </>}
        <p role="status">{message}</p>
        {saved && <p>{disclosures[saved.mode]}</p>}
        {saved?.emailToken && <Delivery mode={saved.mode} busy={busy} setBusy={setBusy} id={saved.url.split("/").at(-1)!} emailToken={saved.emailToken} report={report}/>}
    </section>;
}

const disclosures: Record<DeliveryMode, string> = {
    off: "Email is off. You can still save contact details and preferences. Copy the link above.",
    test: "Resend test sender. Only the configured test address can receive email. Other addresses save details only. Copy the link above.",
    normal: "You can request one report email per address through Resend. Inbox delivery is not guaranteed.",
};

const notices: Record<string, string> = {
    accepted: "Details saved. The email service accepted your request. Delivery is not confirmed.",
    sender_unavailable: "Details saved. No email sent. Copy the link above.",
    failed: "Details saved. We couldn’t confirm sending. Use the link above.",
    duplicate: "Details already saved for this address. No new email sent.",
    limit: "Request limit reached. Try again in an hour.",
    invalid: "Check your email address and optional details.",
    forbidden: "Contact form access is unavailable for this snapshot. You can still copy the public link.",
    missing: "Report not found. Create a new snapshot.",
    unavailable: "Couldn’t confirm saving or sending. Copy the link above.",
};

function Delivery({ mode, id, emailToken, report, busy, setBusy }: Pending & { mode: DeliveryMode; id: string; emailToken: string; report: Report }) {
    const [state, setState] = useState("");
    const eligible = offers(report.saved, report.monthlyUsd);
    return <details>
        <summary>{mode === "off" ? "Save contact details (optional)" : "Email me this report"}</summary>
        <p>We privately store your email, optional company, role, spend and preferences with this report until owner deletion, even if delivery fails. Only email is required. {mode !== "off" && "For delivery, we share your address and report link with Resend."}</p>
        <form className="delivery" method="post" onSubmit={async event => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            if (busy) return;
            setBusy(true);
            setState("busy");
            const result = await postReport({ path: "/email", emailToken, payload: {
                ...Object.fromEntries(data), id, deliveryMode: mode, alert: data.has("alert"), call: data.has("call"),
            } });
            setBusy(false);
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
            {eligible.alert && <label><input type="checkbox" name="alert"/>Email me when prices drop for my stack</label>}
            <button className="primary" disabled={busy}>{busy ? "Saving…" : mode === "off" ? "Save details only" : "Save details and request email"}</button>
            <p role="status">{state && state !== "busy" && (notices[state] ?? notices.unavailable)}</p>
        </form>
    </details>;
}
