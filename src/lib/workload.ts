import { findModelPricing, fits } from "./pricing/catalogue";

export const TASKS = ["chat", "classification", "summarisation", "code", "rag", "agentic"] as const;
export const QUALITIES = ["frontier", "balanced", "economy"] as const;
export const QUALITY_LABELS = {
    frontier: "Must stay frontier",
    balanced: "Good enough is fine",
    economy: "Cheapest that works",
} satisfies Record<typeof QUALITIES[number], string>;
export const MAX_LINES = 10;

export type Workload = {
    provider: string;
    modelId: string;
    requestsPerMonth: number;
    inputTokens: number;
    outputTokens: number;
    task: typeof TASKS[number];
    quality: typeof QUALITIES[number];
    prefixPercent: number;
    batchPercent: number;
};

export const fields = [
    "provider", "modelId", "requestsPerMonth", "inputTokens", "outputTokens",
    "task", "quality", "prefixPercent", "batchPercent",
] as const satisfies readonly (keyof Workload)[];

function count(value: unknown, name: string) {
    if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
        throw new RangeError(`${name} must be a non-negative whole number.`);
    }
    return value;
}

function percent(value: unknown, name: string) {
    if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 100) {
        throw new RangeError(`${name} must be between 0 and 100%.`);
    }
    return value;
}

export function validateWorkload(value: unknown): Workload {
    if (!value || typeof value !== "object" || Array.isArray(value) ||
        Object.keys(value).length !== fields.length ||
        fields.some(key => !Object.hasOwn(value, key))) {
        throw new TypeError("Expected one complete workload with no extra fields.");
    }
    const line = value as Record<string, unknown>;
    const { provider, modelId } = line;
    const model = typeof provider === "string" && typeof modelId === "string"
        ? findModelPricing(provider, modelId) : undefined;
    if (!model) {
        throw new RangeError("Choose a listed provider and model.");
    }
    const task = TASKS.find(option => option === line.task);
    const quality = QUALITIES.find(option => option === line.quality);
    if (!task || !quality) throw new RangeError("Select a valid task and quality requirement.");
    const requestsPerMonth = count(line.requestsPerMonth, "Requests per month");
    const inputTokens = count(line.inputTokens, "Input tokens");
    const outputTokens = count(line.outputTokens, "Output tokens");
    if (inputTokens + outputTokens === 0) throw new RangeError("Enter at least one token per request.");
    if (![inputTokens + outputTokens, inputTokens * requestsPerMonth,
        outputTokens * requestsPerMonth].every(Number.isSafeInteger)) {
        throw new RangeError("Token volume exceeds the safe integer range.");
    }
    if (!fits(model, inputTokens, outputTokens)) {
        throw new RangeError("This request exceeds the selected model’s token limits.");
    }
    return {
        provider: model.provider, modelId: model.modelId, task, quality,
        requestsPerMonth, inputTokens, outputTokens,
        prefixPercent: percent(line.prefixPercent, "Repeated prefix"),
        batchPercent: percent(line.batchPercent, "Batch share"),
    };
}

export function validateLines(value: unknown): Workload[] {
    if (!Array.isArray(value) || value.length < 1 || value.length > MAX_LINES) {
        throw new RangeError(`Enter between 1 and ${MAX_LINES} workloads.`);
    }
    return Array.from(value, (item, index) => {
        try {
            return validateWorkload(item);
        } catch (error) {
            const reason = error instanceof Error ? error.message : "Invalid fields.";
            throw new RangeError(`Workload ${index + 1}: ${reason}`);
        }
    });
}
