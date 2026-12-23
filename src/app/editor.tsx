import type { Draft, Field } from "../lib/draft";
import { pricingCatalogue } from "../lib/pricing/catalogue";
import { QUALITIES, TASKS } from "../lib/workload";
import { Icon } from "./art";

const providers = Array.from(new Set(pricingCatalogue.map(row => row.provider)));
export const taskNames = {
    chat: "Chat", classification: "Classification & extraction", summarisation: "Summarisation",
    code: "Code generation", rag: "RAG & Q&A", agentic: "Multi-step agents",
};
const qualityNames = { frontier: "Must stay frontier", balanced: "Good enough is fine", economy: "Cheapest that works" };
const counts = [
    ["requestsPerMonth", "Requests / month", "100000"],
    ["inputTokens", "Input tokens / request", "2000"],
    ["outputTokens", "Output tokens / request", "350"],
] as const;
const shares = [["prefixPercent", "Repeated input", "Same prefix across requests"],
    ["batchPercent", "Batch eligible", "Requests that can wait 24 hours"]] as const;

type Props = {
    row: Draft;
    index: number;
    onEdit: (next: Draft) => void;
    onRemove?: () => void;
    onCopy?: () => void;
};

export function Editor({ row, index, onEdit, onRemove, onCopy }: Props) {
    const { values, inferred } = row;
    function update(field: Field, value: string) {
        const next = { ...values, [field]: value };
        if (field === "provider") {
            next.modelId = pricingCatalogue.find(m => m.provider === value)?.modelId ?? "";
        }
        onEdit({ ...row, values: next, inferred: inferred.filter(key =>
            field !== key && !(field === "provider" && key === "modelId")) });
    }
    function caption(key: Field, label: string) {
        return <span className="caption">{label}{inferred.includes(key) && <small>Inferred</small>}</span>;
    }
    const number = index + 1;
    const models = pricingCatalogue.filter(m => m.provider === values.provider);
    return <fieldset className="editor">
        <legend className="sr-only">Workload {number}</legend>
        <div className="editor-title">
            <span className="index">{String(number).padStart(2, "0")}</span>
            <h3>Workload {number}</h3>
            <div className="controls">
                {onCopy && <button type="button" className="icon" onClick={onCopy}
                    title="Duplicate workload" aria-label={`Duplicate workload ${number}`}><Icon name="copy"/></button>}
                {onRemove && <button type="button" className="icon" onClick={onRemove}
                    title="Remove workload" aria-label={`Remove workload ${number}`}><Icon name="remove"/></button>}
            </div>
        </div>
        <div className="fields">
            <label>{caption("provider", "Provider")}
                <select value={values.provider} onChange={e => update("provider", e.target.value)}>
                    {!providers.includes(values.provider) && <option value={values.provider}>Select provider</option>}
                    {providers.map(p => <option key={p}>{p}</option>)}
                </select>
            </label>
            <label>{caption("modelId", "Current model")}
                <select value={values.modelId} onChange={e => update("modelId", e.target.value)}>
                    {!models.some(m => m.modelId === values.modelId) && <option value={values.modelId}>Select model</option>}
                    {models.map(m => <option key={m.modelId} value={m.modelId}>{m.displayName}</option>)}
                </select>
            </label>
            <label>{caption("task", "Task type")}
                <select value={values.task} onChange={e => update("task", e.target.value)}>
                    {TASKS.map(t => <option key={t} value={t}>{taskNames[t]}</option>)}
                </select>
            </label>
            {counts.map(([key, label, example]) =>
                <label key={key}>{caption(key, label)}
                    <input type="text" inputMode="numeric" pattern="[0-9]+" maxLength={16} required
                        title="Use whole numbers without commas" placeholder={`e.g. ${example}`}
                        value={values[key]} onChange={e => update(key, e.target.value)} />
                </label>)}
            <label>{caption("quality", "Quality requirement")}
                <select value={values.quality} onChange={e => update("quality", e.target.value)}>
                    {QUALITIES.map(q => <option key={q} value={q}>{qualityNames[q]}</option>)}
                </select>
            </label>
            {shares.map(([key, label, hint]) =>
                <label key={key} className="slider">
                    <span className="split">{caption(key, label)}<b>{values[key]}%</b></span>
                    <input type="range" min="0" max="100" step="any" aria-label={label}
                        value={values[key]} onChange={e => update(key, String(Math.round(Number(e.target.value))))}/>
                    <span className="hint">{hint}</span>
                </label>)}
        </div>
    </fieldset>;
}
