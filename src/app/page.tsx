"use client";

import { useSyncExternalStore, useRef, useState, type FormEvent } from "react";
import { Icon, Illustration, Logo } from "./art";
import { Intake } from "./intake";
import { Editor } from "./editor";
import { Results } from "./results";
import { defaultScenario, optimize, type Report } from "../lib/cost/optimize";
import { blank, examples, parseDraft, restore, storageKey, type Draft } from "../lib/draft";
import { pricingCatalogue } from "../lib/pricing/catalogue";
import { MAX_LINES } from "../lib/workload";

function subscribe(listener: () => void) {
    window.addEventListener("storage", listener);
    return () => window.removeEventListener("storage", listener);
}

function readStorage() {
    try { return localStorage.getItem(storageKey); }
    catch { return undefined; }
}

function loadDraft(raw: string | null | undefined) {
    try { return raw ? restore(raw) : [blank()]; }
    catch { return null; }
}

export default function HomePage() {
    const raw = useSyncExternalStore(subscribe, readStorage, () => null);
    const [edited, setRows] = useState<Draft[] | null>(null);
    const saved = edited ?? loadDraft(raw);
    const rows = saved ?? [blank()];
    const needsReview = rows.some(row => row.generated);
    const storageWarning = raw === undefined ? "Storage is unavailable. Changes last only in this tab."
        : !saved ? "Couldn't restore a draft. You can still calculate in this tab." : "";
    const [intakeVersion, resetIntake] = useState(0);
    const [notice, setNotice] = useState("");
    const [error, setError] = useState("");
    const [settings, setSettings] = useState(defaultScenario);
    const [report, setReport] = useState<Report | null>(null);
    const [sharing, setSharing] = useState(false);
    const [showRates, setShowRates] = useState(false);
    const dialog = useRef<HTMLDialogElement>(null);
    const heading = useRef<HTMLHeadingElement>(null);

    function change(next: Draft[], message = "") {
        setRows(next);
        setError("");
        try {
            localStorage.setItem(storageKey, JSON.stringify(next));
            setNotice(message);
        } catch {
            setNotice("Local storage is unavailable. Changes last only in this tab.");
        }
    }

    function replace(next: Draft[], message: string) {
        if (JSON.stringify(rows) !== JSON.stringify([blank()]) &&
            !window.confirm("Replace your current workloads?")) return false;
        setSettings(defaultScenario);
        change(next, message);
        return true;
    }

    function focusTitle() {
        requestAnimationFrame(() => {
            heading.current?.focus({ preventScroll: true });
            window.scrollTo(0, 0);
        });
    }

    function submit(event: FormEvent) {
        event.preventDefault();
        try {
            const lines = rows.map((row, i) => {
                try { return parseDraft(row); }
                catch (e) { throw new Error(`Workload ${i + 1} · ${e instanceof Error ? e.message : "Check your inputs."}`); }
            });
            setReport(optimize(lines, settings));
            setError("");
            focusTitle();
        } catch (e) {
            setError(e instanceof Error ? e.message : "Please check your inputs.");
        }
    }
    function openInfo(rates: boolean) {
        setShowRates(rates);
        dialog.current?.showModal();
    }

    return <>
        <header><div className="wrap nav">
            <Logo/>
            <nav aria-label="Calculator information">
                <button onClick={() => openInfo(false)}>How it works</button>
                <button onClick={() => openInfo(true)}>Model rates <Icon name="external"/></button>
            </nav>
        </div></header>
        <main className="wrap">
            {report ? <>
                <div className="report-heading">
                    <h1 ref={heading} tabIndex={-1}>Your savings report</h1>
                    <button className="secondary" disabled={sharing} onClick={() => { setReport(null); focusTitle(); }}>
                        <Icon name="edit"/>Edit workloads</button>
                </div>
                <Results sharing={sharing} setSharing={setSharing} report={report} settings={settings} onChange={next => {
                    setSettings(next);
                    setReport(optimize(report.lines.map(line => line.workload), next));
                }}/>
            </> : <>
                <section className="intro">
                    <div>
                        <p className="eyebrow">LLM COST OPTIMIZER</p>
                        <h1 ref={heading} tabIndex={-1}>Find savings in your <em>API spend.</em></h1>
                        <p>Compare models, caching and batch pricing across six providers.{" "}<br/>
                            Get a monthly estimate without sharing an API key.</p>
                    </div>
                    <Illustration/>
                </section>
                <section className="panel" aria-label="Cost calculator">
                    <div className="panel-header">
                        <h2><Icon name="layers"/>Your workloads</h2>
                        <button className="link" onClick={() => replace(examples(), "Two example workloads loaded. Adjust the numbers to match your usage.")}>
                            <Icon name="sample"/>Try an example</button>
                    </div>
                    <Intake key={intakeVersion} onLoad={drafts => replace(drafts, "Review every field. Inferred values are estimates you can edit.")}/>
                    <p role="status" className={notice || storageWarning ? "notice" : "sr-only"}>{notice || storageWarning}</p>
                    <form onSubmit={submit}>
                        {rows.map((row, i) => <Editor key={i} index={i} row={row}
                            onEdit={item => change(rows.map((r, index) => i === index ? item : r))}
                            onCopy={rows.length < MAX_LINES ? () => change([...rows, row], "Workload duplicated.") : undefined}
                            onRemove={rows.length > 1 ? () => change(rows.filter((_, index) => index !== i), "Workload removed.") : undefined}/>)}
                        {needsReview && <label className="review" key={JSON.stringify(rows)}>
                            <input type="checkbox" required/>
                            I reviewed the AI draft, including the inferred values.
                        </label>}
                        {error && <p role="alert" className="error">{error}</p>}
                        <div className="actions">
                            <button type="button" className="secondary" disabled={rows.length >= MAX_LINES}
                                onClick={() => change([...rows, blank()], "New workload added.")}>
                                <Icon name="add"/>Add workload</button>
                            <button type="submit" className="primary">Calculate savings <Icon name="next"/></button>
                        </div>
                    </form>
                </section>
                <div className="subfooter">
                    <span><Icon name="lock"/>{storageWarning ? "Local draft unavailable" : "Drafts save in this browser until reset. Sharing saves a public copy."}</span>
                    <button onClick={() => {
                        if (replace([blank()], "Workloads cleared.")) resetIntake(v => v + 1);
                    }}>Reset form</button>
                </div>
            </>}
        </main>
        <footer className="wrap"><span>Tokenfold by Meterline</span><span>USD estimates · Rates checked 23 Dec 2026</span></footer>
        <dialog ref={dialog} aria-labelledby="info-title">
            <div className="panel-header">
                <h2 id="info-title">{showRates ? "Model rates" : "How it works"}</h2>
                <button className="icon" aria-label="Close" onClick={() => dialog.current?.close()}><Icon name="close"/></button>
            </div>
            {showRates ? <div className="dialog-body"><p>Standard USD per million text tokens. Select a model to open its official pricing. Long prompts may cost more. DeepSeek shows peak rates.</p>
                <table><thead><tr><th>Model</th><th>Input</th><th>Output</th></tr></thead><tbody>
                    {pricingCatalogue.map(m => <tr key={m.modelId}>
                        <td><a href={m.sourceUrl} target="_blank" rel="noreferrer">{m.displayName}</a><small>{m.provider}</small></td>
                        <td>${m.standardPrices.inputUsdPerMillion}</td><td>${m.standardPrices.outputUsdPerMillion}</td>
                    </tr>)}
                </tbody></table>
            </div> : <div className="dialog-body">
                <h3>1. Describe your traffic</h3><p>Each workload is a group of requests with similar token counts and quality needs. Separate long prompts from shorter ones when pricing varies by length.</p>
                <h3>2. Compare prices</h3><p>We multiply monthly token volumes by standard rates, then compare the models that fit your context and task. Batch and cache discounts apply only to eligible traffic.</p>
                <h3>3. Test the recommendation</h3><p>Quality tiers are judgments based on provider documentation and public evaluations. Compare your real prompts before switching. Annual estimates assume twelve identical months.</p>
                <a href="https://github.com/aalokitbh/llm-cost-optimizer/blob/main/MODEL_TIERS.md" target="_blank" rel="noreferrer">Review the quality evidence ↗</a>
            </div>}
        </dialog>
    </>;
}
