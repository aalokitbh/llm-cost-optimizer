import { draftOf, type Draft } from "../draft";
import { fields, MAX_LINES, validateWorkload, type Workload } from "../workload";

export const MAX_TEXT = 2_000;

export function record(value: unknown): Record<string, unknown> {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Expected an object");
    return value as Record<string, unknown>;
}

export function validateSuggestions(value: unknown) {
    const result = record(value);
    if (Object.keys(result).length !== 1 || !Array.isArray(result.lines) ||
        result.lines.length < 1 || result.lines.length > MAX_LINES) throw new Error("Invalid line count");
    return Array.from(result.lines, item => {
        const line = record(item);
        const inferred = line.inferred;
        if (Object.keys(line).length !== 2 || !Array.isArray(inferred) || inferred.length > fields.length ||
            inferred.some(key => !fields.includes(key)) || new Set(inferred).size !== inferred.length) {
            throw new Error("Invalid inferred fields");
        }
        const workload = validateWorkload(line.workload);
        return { workload, inferred: inferred as (keyof Workload)[] };
    });
}

// Never accept costs or arbitrary response properties from the network.
export function reviewDrafts(value: unknown): Draft[] {
    return validateSuggestions(value).map(({ workload, inferred }) => ({
        ...draftOf(workload, inferred), generated: true,
    }));
}
