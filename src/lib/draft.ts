import { QUALITIES, TASKS, fields, MAX_LINES, validateWorkload, type Workload } from "./workload";

export type Field = keyof Workload;
export type Draft = { values: Record<Field, string>; inferred: Field[]; generated?: true };
export const storageKey = "tokenfold.workloads.v1";

export function draftOf(w: Workload, inferred: Field[] = []): Draft {
    const values = {} as Draft["values"];
    for (const key of fields) values[key] = String(w[key]);
    return { values, inferred };
}

export function blank(): Draft {
    return {
        values: {
            provider: "Anthropic", modelId: "claude-sonnet-5-6", task: "chat", quality: "balanced",
            requestsPerMonth: "", inputTokens: "", outputTokens: "", prefixPercent: "0", batchPercent: "0",
        },
        inferred: [],
    };
}

export function parseDraft(draft: Draft) {
    const v = draft.values;
    function number(key: Field) {
        const s = v[key];
        return /^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
    }
    return validateWorkload({
        ...v, requestsPerMonth: number("requestsPerMonth"), inputTokens: number("inputTokens"),
        outputTokens: number("outputTokens"), prefixPercent: number("prefixPercent"),
        batchPercent: number("batchPercent"),
    });
}

// Restore unfinished fields verbatim. Only validated lines can reach the engine.
export function restore(raw: string): Draft[] {
    if (raw.length > 32_000) throw new Error("Draft is too large.");
    const value = JSON.parse(raw);
    if (!Array.isArray(value) || !value.length || value.length > MAX_LINES) throw new Error("Invalid draft.");
    return value.map(item => {
        if (!item || !item.values || !fields.every(k =>
            typeof item.values[k] === "string" && item.values[k].length <= 128) ||
            !Array.isArray(item.inferred) || item.inferred.some((k: Field) => !fields.includes(k))) {
            throw new Error("Invalid fields.");
        }
        const values = {} as Draft["values"];
        for (const k of fields) values[k] = item.values[k];
        if (!TASKS.some(t => t === values.task) || !QUALITIES.some(q => q === values.quality) ||
            ![values.prefixPercent, values.batchPercent].every(v =>
                /^\d+(\.\d+)?$/.test(v) && Number(v) <= 100)) {
            throw new Error("Unsupported draft options.");
        }
        const row: Draft = { values, inferred: item.inferred };
        if (item.generated === true) row.generated = true;
        return row;
    });
}

export function examples() {
    return [
        draftOf({ provider: "Anthropic", modelId: "claude-sonnet-5-6", task: "chat", quality: "balanced",
            requestsPerMonth: 150000, inputTokens: 2400, outputTokens: 350, prefixPercent: 60, batchPercent: 10 }),
        draftOf({ provider: "OpenAI", modelId: "gpt-6.2-sol", task: "classification", quality: "economy",
            requestsPerMonth: 300000, inputTokens: 600, outputTokens: 40, prefixPercent: 35, batchPercent: 90 }),
    ];
}
