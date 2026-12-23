import { describe, expect, it } from "vitest";
import { calculateBaseline } from "./baseline";
import { validateWorkload, type Workload } from "../workload";

const line: Workload = {
    provider: "Anthropic", modelId: "claude-sonnet-5-6",
    requestsPerMonth: 1_000, inputTokens: 800, outputTokens: 200,
    task: "chat", quality: "balanced", prefixPercent: 30, batchPercent: 25,
};

describe("monthly baseline", () => {
    it("uses standard input and output rates without applying discounts", () => {
        const result = calculateBaseline([line]);
        expect(result.lines[0]).toMatchObject({ inputUsd: 1.6, outputUsd: 2 });
        expect(result.monthlyUsd).toBeCloseTo(3.6, 12);
        expect(result.annualUsd).toBeCloseTo(43.2, 12);
    });

    it("sums workloads before rounding or annualizing", () => {
        const tiny = { ...line, requestsPerMonth: 1, inputTokens: 1, outputTokens: 0 };
        const result = calculateBaseline([line, tiny]);
        expect(result.lines).toHaveLength(2);
        expect(result.monthlyUsd).toBeCloseTo(3.600002, 12);
        expect(result.annualUsd).toBeCloseTo(43.200024, 12);
    });

    it("allows zero traffic and the boundaries of each percentage", () => {
        const idle = { ...line, requestsPerMonth: 0, prefixPercent: 100, batchPercent: 0 };
        expect(calculateBaseline([idle]).monthlyUsd).toBe(0);
    });

    it.each([
        { provider: "Unknown" }, { modelId: "" }, { requestsPerMonth: -1 },
        { requestsPerMonth: Number.MAX_SAFE_INTEGER }, { inputTokens: 1.5 },
        { outputTokens: NaN }, { outputTokens: "9" }, { quality: "invalid" },
        { prefixPercent: -0.5 }, { batchPercent: 100.1 }, { task: "unknown" },
        { extra: "not a workload field" },
    ])("rejects invalid fields %j", (override) => {
        expect(() => validateWorkload({ ...line, ...override })).toThrow();
    });

    it("rejects empty, sparse and oversized lists", () => {
        for (const value of [[], new Array(2), Array(11).fill(line)]) {
            expect(() => calculateBaseline(value)).toThrow();
        }
    });
});
