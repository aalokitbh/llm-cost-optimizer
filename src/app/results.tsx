import { Share } from "./share";
import { usd } from "../lib/reports/shared";
import { levers, type Report, type Scenario } from "../lib/cost/optimize";
import { taskNames } from "./editor";
import { Icon } from "./art";

const names = { model: "Model choice", cache: "Prompt caching", batch: "Batch processing",
    routing: "Easy requests", commitment: "Commitment" };
const tierNames = ["", "Budget", "Balanced", "Frontier"];
function reason(line: Report["lines"][number]) {
    const { chosen, model, route, savings, routedRequests } = line;
    if (!line.meetsQuality) {
        return "The estimate keeps your current model because no qualifying option is as affordable after discounts.";
    }
    const actions = [];
    if (chosen.model !== model) actions.push("switch to " + chosen.model.displayName);
    if (savings.batch) actions.push("batch eligible requests");
    if (savings.cache) actions.push("cache the shared prefix");
    if (route) actions.push(`route ${routedRequests.toLocaleString("en-US")} easy requests to ${route.displayName}`);
    if (savings.commitment) actions.push("apply the assumed commitment");
    if (!actions.length) return "Keep your current setup. No lower-cost plan fits the selected constraints.";
    const text = new Intl.ListFormat("en", { type: "conjunction" }).format(actions);
    return text[0].toUpperCase() + text.slice(1) + ".";
}

type Props = { sharing: boolean; setSharing: (pending: boolean) => void; report: Report; settings: Scenario; onChange: (settings: Scenario) => void };

export function Results({ sharing, setSharing, report, settings, onChange }: Props) {
    const largest = Math.max(0.000001, ...levers.map(key => Math.abs(report.savings[key])));
    const reduction = report.monthlyUsd ? 100 * report.saved / report.monthlyUsd : 0;
    return <div className="report">
        <section className="metrics" aria-label="Estimated costs" aria-live="polite">
            <div><span>Current monthly spend</span><strong>{usd(report.monthlyUsd)}</strong></div>
            <div><span>Optimized monthly spend</span><strong>{usd(report.optimized)}</strong></div>
            <div className="highlight"><span>Potential annual savings</span><strong>{usd(report.annualSaved)}</strong>
                <span>{usd(report.saved)} / month · {reduction.toFixed(1)}% less</span></div>
        </section>
        {report.lines.some(line => !line.meetsQuality) &&
            <p className="error">Some models fall below your quality requirement. Review the flagged workloads before using these estimates.</p>}
        <div className="report-grid">
            <section className="panel card">
                <h2>Monthly savings by change</h2>
                <p>Each change applies to the remaining spend. See the method below.</p>
                {levers.map(key => {
                    const amount = report.savings[key];
                    return <div key={key} className="bar">
                        <span>{names[key]}</span>
                        <div aria-hidden="true"><div className={amount < 0 ? "negative" : ""}
                            style={{ width: Math.abs(amount) / largest * 100 + "%" }}/></div>
                        <b>{usd(amount)}</b>
                    </div>;
                })}
                {report.savings.model < 0 && <p>A higher list price pays off after discounts.</p>}
            </section>
            <section className="panel card">
                <h2>Scenario assumptions</h2>
                <p>Test how much your estimates depend on these assumptions.</p>
                <label>Cache hits on eligible prefixes
                    <select disabled={sharing} value={settings.hitPercent} onChange={e => onChange({ ...settings, hitPercent: Number(e.target.value) })}>
                        {[0, 25, 50, 80, 90, 100].map(v => <option key={v} value={v}>{v}%</option>)}
                    </select>
                </label>
                <label>Easy share of balanced traffic
                    <select disabled={sharing} value={settings.routePercent} onChange={e => onChange({ ...settings, routePercent: Number(e.target.value) })}>
                        {[0, 10, 20, 30, 40].map(v => <option key={v} value={v}>{v}%</option>)}
                    </select>
                </label>
                <label><input type="checkbox" disabled={sharing} checked={settings.offPeak}
                    onChange={e => onChange({ ...settings, offPeak: e.target.checked })}/>Use DeepSeek off-peak rates</label>
                <label><input type="checkbox" disabled={sharing} checked={settings.committed}
                    onChange={e => onChange({ ...settings, committed: e.target.checked })}/>Assume a 20% Meterline commitment</label>
                <small>{settings.committed ? "Includes" : "Could add"} {usd(report.potentialCredit)} per month in hypothetical savings.</small>
            </section>
        </div>
        {report.saved > 1000 && <aside className="banner">
            <h2>Explore committed pricing with Meterline</h2>
            <p>At this volume, compare a capacity commitment against actual minimum usage. The 20% scenario is illustrative.</p>
        </aside>}
        {report.saved < 50 && <aside className="banner">
            <h2>{report.saved === 0 ? "No savings found at this volume" : "A small change may be enough"}</h2>
            <p>Potential savings are below $50 a month. Check migration costs before switching and revisit when prices change.</p>
        </aside>}
        <h2 className="line-heading">Workload breakdown</h2>
        {report.lines.map((line, index) => <section className="panel card" key={index}>
            <div className="line-header">
                <h3><span className="index">{String(index + 1).padStart(2, "0")}</span>{taskNames[line.workload.task]}</h3>
                <b>Save {usd(line.saved)} / mo</b>
            </div>
            <div className="plan">
                <div>{line.model.displayName}<strong>{usd(line.monthlyUsd)}</strong>
                    <small>{usd(line.inputUsd)} input · {usd(line.outputUsd)} output</small></div>
                <Icon name="next"/>
                <div>{line.chosen.model.displayName}{line.route ? " + routing" : ""}<strong>{usd(line.optimized)}</strong>
                    <small>Estimated monthly cost</small></div>
            </div>
            <p>{reason(line)}</p>
            {!line.meetsQuality && <p className="error">Your current model is below the requested task tier. Meeting that quality floor may cost more.</p>}
            <details open={index === 0}>
                <summary>Compare {line.alternatives.length} alternative{line.alternatives.length === 1 ? "" : "s"}</summary>
                <p>Monthly estimates include available cache and batch rates, before routing or commitment. Rates below are USD per million input / output tokens.</p>
                {line.alternatives.length === 0 && <p>No other model meets the token limits and quality floor.</p>}
                {line.alternatives.map(({ model, standard, tier, cost }) => <div key={model.modelId} className="alternative">
                    <div><a href={model.sourceUrl} target="_blank" rel="noreferrer">{model.displayName} ↗</a>
                        <small>{model.provider} · {tierNames[tier]} · {usd(standard.inputUsdPerMillion)} / {usd(standard.outputUsdPerMillion)}</small>
                        <span>{model.note}</span></div>
                    <b>{usd(cost)}</b>
                </div>)}
            </details>
        </section>)}
        <Share busy={sharing} setBusy={setSharing} key={JSON.stringify(settings)} report={report} settings={settings}/>
        <details className="panel card methodology">
            <summary>How to interpret this report</summary>
            <p>The baseline assumes standard, uncached requests. The calculator compares models within your quality floor, prices eligible batches, then credits only the remaining cache savings. Unknown eligibility receives no discount.</p>
            <p>This scenario assumes a {settings.hitPercent}% cache hit rate, with at least one initial write. A repeated prefix must match exactly. Actual retention and request timing matter.</p>
            <p>The optional routing simulation treats {settings.routePercent}% of balanced requests as simple enough for a smaller model. Change this share to zero if you have no evidence of easy requests. Frontier workloads always keep their quality floor.</p>
            <p>DeepSeek peak hours are 01:00–04:00 and 06:00–10:00 UTC on weekdays outside Chinese public holidays. One billing window is assumed throughout.</p>
            <p>Estimates hold token counts constant for twelve months. Quality tiers use public guidance and judgment. Validate on your workload. Meterline is fictional and its optional discount is an assumption.</p>
        </details>
    </div>;
}
