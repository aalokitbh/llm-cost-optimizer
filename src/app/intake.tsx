import { useEffect, useRef, useState, type FormEvent } from "react";
import { MAX_TEXT, reviewDrafts } from "../lib/intake/review";
import type { Draft } from "../lib/draft";
import { Icon } from "./art";

type Props = { onLoad: (drafts: Draft[]) => boolean };

export function Intake({ onLoad }: Props) {
    const [text, setText] = useState("");
    const [pending, setPending] = useState(false);
    const [error, setError] = useState("");
    const [drafts, setDrafts] = useState<Draft[] | null>(null);
    const active = useRef<AbortController | null>(null);
    const panel = useRef<HTMLDetailsElement>(null);

    useEffect(() => () => active.current?.abort(), []);

    async function extract(event: FormEvent) {
        event.preventDefault();
        if (!text.trim() || active.current) return;
        const controller = new AbortController();
        active.current = controller;
        const timer = setTimeout(() => controller.abort(), 35_000);
        setError("");
        setPending(true);
        try {
            const response = await fetch("/api/intake", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text }), signal: controller.signal,
            });
            const body: unknown = await response.json();
            if (!response.ok) {
                setError(body && typeof body === "object" && "error" in body && typeof body.error === "string"
                    ? body.error : "AI intake is unavailable. Enter your workloads manually below.");
                return;
            }
            setDrafts(reviewDrafts(body));
        } catch {
            setError(controller.signal.aborted
                ? "AI intake timed out. Enter your workloads manually below."
                : "We couldn't read a reliable draft. Enter your workloads manually below.");
        } finally {
            clearTimeout(timer);
            active.current = null;
            setPending(false);
        }
    }

    function load() {
        if (!drafts || !onLoad(drafts)) return;
        setText("");
        setDrafts(null);
        if (panel.current) {
            panel.current.open = false;
            panel.current.querySelector("summary")?.focus();
        }
    }

    return <details ref={panel} className="intake">
        <summary><Icon name="sparkle"/>Describe your workload with AI</summary>
        <form aria-label="Plain-English intake" onSubmit={extract}>
            <div className="split">
                <label htmlFor="usage-text">Describe your monthly usage</label>
                <small>{text.length} / {MAX_TEXT}</small>
            </div>
            <textarea id="usage-text" rows={3} maxLength={MAX_TEXT} required readOnly={pending}
                aria-describedby="intake-privacy" value={text}
                placeholder="Our support bot handles 40k chats a month on Claude Sonnet. We also classify 200k tickets overnight."
                onChange={event => { setText(event.target.value); setError(""); setDrafts(null); }}/>
            <div className="intake-actions">
                <small id="intake-privacy">Only this description goes to Google Gemini for extraction.
                    Omit API keys, personal details and confidential data. You can also fill in the form below.</small>
                {drafts ? <button type="button" className="primary" onClick={load}>
                    Review {drafts.length} workload{drafts.length === 1 ? "" : "s"} <Icon name="next"/>
                </button> : <button type="submit" className="primary" disabled={pending || !text.trim()}>
                    {pending ? "Preparing draft…" : "Create draft"}<Icon name="next"/></button>}
            </div>
            <div role="status" className="sr-only">{pending ? "Preparing draft" : drafts ? "Draft ready for review" : ""}</div>
            {error && <p role="alert" className="error">{error}</p>}
        </form>
    </details>;
}
