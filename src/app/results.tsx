import { Share } from "./share";
import { offers, usd } from "../lib/reports/shared";
import { levers, type Report, type Scenario } from "../lib/cost/optimize";
import { taskNames } from "./editor";
import { Icon } from "./art";

const names = { model: "Model choice", cache: "Prompt caching", batch: "Batch processing",
    routing: "Easy requests", commitment: "Commitment" };
const tierNames = ["", "Budget", "Balanced", "Frontier"];

function RoutingComparison({ line }: { line: Report["lines"][number] }) {
    const split = line.incumbentRouting;
    if (!split) return null;
    return <aside className="routing-comparison">
        <h4>What if you keep {line.model.displayName} for harder requests?</h4>
        {split.route ? <>
            <p>Keep {split.retained.toLocaleString("en-US")} requests here and send {split.easy.toLocaleString("en-US")} easy
                requests to {split.route.displayName}. Monthly cost falls from {usd(split.before)} to {usd(split.cost)}.</p>
            <strong>{usd(split.saved)} / month from routing alone</strong>
        </> : <p>No smaller model lowers the bill for the {split.easy.toLocaleString("en-US")} easy requests.
            Keep all traffic on {line.model.displayName} at {usd(split.before)} per month.</p>}
        <small>Separate comparison with eligible batch and cache rates, before commitment. These savings aren’t added to the combined plan.</small>
    </aside>;
}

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
    const eligible = offers(report.saved, report.monthlyUsd);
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
                    onChange={e => onChange({ ...settings, committed: e.target.checked })}/>Assume 20% off applicable list prices with Meterline</label>
                <small>{settings.committed ? "Includes" : "Could add"} {usd(report.potentialCredit)} per month.
                    This hypothetical discount stacks with eligible batch and cache rates.</small>
            </section>
        </div>
        {(eligible.call || eligible.alert) && <aside className="banner">
            {eligible.call && <>
                <h2>Request a call with Meterline</h2>
                <p>Discuss how to route easy requests and how much capacity you can commit to each month.</p>
            </>}
            {eligible.alert && <>
                <h2>{report.saved === 0 ? "No savings found at this volume" : report.saved < 50
                    ? "Potential savings are under $50 a month" : "Your setup is already efficient at these rates"}</h2>
                <p>Check migration costs before switching. You can sign up for price drops on your stack.</p>
            </>}
            <p>To register interest, first create a public link showing your models, volumes and costs.
                Contact details are optional and stay private. <a href="#share-report">Review sharing options</a></p>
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
            <RoutingComparison line={line}/>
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
            <p>Routing sends {settings.routePercent}% of balanced requests to a budget model when cheaper, rounding down.
                The 20% starting point keeps four in five on the primary model while you evaluate a smaller one.
                Set it to zero without evidence of easy requests. Frontier traffic never splits.</p>
            <p>The chart measures routing after model selection. The separate comparison keeps the current model for harder requests.
                Both reprice each group independently. The optional commitment takes 20% off applicable list rates for the final traffic mix,
                assuming full utilization and permission to stack discounts. Verify minimums and eligibility before signing.</p>
            <p>DeepSeek peak hours are 01:00–04:00 and 06:00–10:00 UTC on weekdays outside Chinese public holidays. One billing window is assumed throughout.</p>
            <p>Estimates hold token counts constant for twelve months. Quality tiers use public guidance and judgment. Validate on your workload. Meterline is fictional and its optional discount is an assumption.</p>
        </details>
    </div>;
}
