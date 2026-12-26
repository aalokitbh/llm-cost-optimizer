import { describe, expect, it } from "vitest";
import { calculateBaseline } from "./baseline";
import { defaultScenario, optimize, quote } from "./optimize";
import { findModelPricing, pricingCatalogue, ratesFor } from "../pricing/catalogue";
import { TASKS, type Workload } from "../workload";

const w: Workload = {
    provider: "Anthropic", modelId: "claude-sonnet-5-6",
    requestsPerMonth: 1_000, inputTokens: 2_000, outputTokens: 100,
    prefixPercent: 50, batchPercent: 40, quality: "balanced", task: "chat",
};
const sonnet = findModelPricing(w.provider, w.modelId)!;

describe("rate cards", () => {
    it("covers six providers with traceable prices and task tiers", () => {
        expect(new Set(pricingCatalogue.map(m => m.provider)).size).toBeGreaterThanOrEqual(6);
        for (const m of pricingCatalogue) {
            expect(m.sourceUrl).toMatch(/^https:\/\//);
            expect(m.checkedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
            for (const task of TASKS) expect([1, 2, 3]).toContain(m.tiers[task]);
            for (const rates of [m.batchPrices, m.cachePrices, m.offPeak]) {
                for (const v of Object.values(rates ?? {})) {
                    if (typeof v === "number") {
                        expect(v).toBeGreaterThanOrEqual(0);
                        expect(Number.isFinite(v)).toBe(true);
                    }
                }
            }
        }
    });

    it("applies prompt bands per request with inclusive lower boundaries", () => {
        const openai = findModelPricing("OpenAI", "gpt-6.3-astra")!;
        expect(ratesFor(openai, 272_000).standard.inputUsdPerMillion).toBe(8);
        expect(ratesFor(openai, 272_001).standard).toEqual({ inputUsdPerMillion: 16, outputUsdPerMillion: 60 });
        const haiku = findModelPricing("Anthropic", "claude-haiku-5-5")!;
        expect(ratesFor(haiku, 100_000).batch?.outputUsdPerMillion).toBe(0.25);
        expect(ratesFor(haiku, 100_001).batch?.outputUsdPerMillion).toBe(1.25);
        expect(ratesFor(haiku, 100_001).cache?.writeUsdPerMillion).toBe(0.625);
    });

    it("switches the DeepSeek schedule for baseline and alternatives together", () => {
        const usage = [{ ...w, provider: "DeepSeek", modelId: "deepseek-flash" }];
        expect(calculateBaseline(usage, true).monthlyUsd).toBeCloseTo(0.36);
        expect(calculateBaseline(usage).monthlyUsd).toBeCloseTo(0.72);
        expect(optimize(usage, { ...defaultScenario, offPeak: true }).monthlyUsd).toBeCloseTo(0.36);
    });

    it("rejects usage over the model limit and excludes ineligible alternatives", () => {
        expect(() => optimize([{ ...w, outputTokens: 128_001 }])).toThrow(/token limits/);
        const line = optimize([{ ...w, inputTokens: 350_000, quality: "economy" }]).lines[0];
        for (const option of [line.chosen, ...line.alternatives]) {
            expect(option.model.contextWindow).toBeGreaterThanOrEqual(350_100);
        }
    });
});

describe("routing against the current model", () => {
    it("retains Sonnet on hard traffic and never adds this alternative to combined savings", () => {
        const report = optimize([w], { ...defaultScenario, committed: true });
        const line = report.lines[0];
        const split = line.incumbentRouting!;
        expect(line.chosen.model).not.toBe(sonnet);
        expect(split.route?.modelId).toBe("claude-haiku-5-5");
        expect(split.retained).toBe(800);
        expect(split.easy).toBe(200);
        // Each group is batch/cache eligible. Sonnet costs $2.864 per thousand,
        // Haiku $0.1464. Compare before any hypothetical commitment.
        expect(split.before).toBeCloseTo(2.864, 12);
        expect(split.cost).toBeCloseTo(0.8 * 2.864 + 0.2 * 0.1464, 12);
        expect(split.saved).toBeCloseTo(0.54352, 12);
        const combined = quote(w, line.chosen.model, defaultScenario, 800).cost
            + quote(w, line.route!, defaultScenario, 200).cost;
        expect(report.savings.routing).toBeCloseTo(line.chosen.cost - combined, 12);
        expect(report.optimized).toBeCloseTo(combined * 0.8, 12);
        expect(report.saved).toBeCloseTo(report.monthlyUsd - combined * 0.8, 12);
    });

    it("rounds the chosen share down and reprices each group independently", () => {
        const usage = { ...w, requestsPerMonth: 17 };
        const settings = { ...defaultScenario, routePercent: 30 };
        const split = optimize([usage], settings).lines[0].incumbentRouting!;
        expect(split.easy).toBe(5);
        expect(split.retained).toBe(12);
        expect(split.cost).toBeCloseTo(quote(usage, sonnet, settings, 12).cost
            + quote(usage, split.route!, settings, 5).cost, 12);
    });

    it("skips empty splits, unmet quality floors, frontier and economy workloads", () => {
        for (const usage of [{ ...w, requestsPerMonth: 4 }, { ...w, modelId: "claude-haiku-5-5" },
            { ...w, quality: "frontier", modelId: "claude-fable-5-2" }, { ...w, quality: "economy" }]) {
            expect(optimize([usage]).lines[0].incumbentRouting).toBeNull();
        }
        expect(optimize([w], { ...defaultScenario, routePercent: 0 }).lines[0].incumbentRouting).toBeNull();
    });

    it("keeps a cheaper cached incumbent and reports zero when no budget model fits", () => {
        const cached = { ...w, provider: "OpenAI", modelId: "gpt-6-luna", task: "classification",
            prefixPercent: 100, batchPercent: 0, outputTokens: 0 };
        const oversized = { ...w, provider: "DeepSeek", modelId: "deepseek-flash", outputTokens: 300_000 };
        for (const usage of [cached, oversized]) {
            const split = optimize([usage]).lines[0].incumbentRouting!;
            expect(split.route).toBeUndefined();
            expect(split.saved).toBe(0);
            expect(split.cost).toBe(split.before);
        }
    });
});

describe("non-overlapping billing", () => {
    it("applies batch first and prices cached traffic once at the applicable rate", () => {
        // $5 list. Prefix costs 0.8 × $0.10 + 0.2 × $2.50 = $0.58 instead of $2.
        // Batch discounts 40% of the remaining $3.58 by half.
        const line = quote(w, sonnet, defaultScenario);
        expect(line.list).toBeCloseTo(5, 12);
        expect(line.cache).toBeCloseTo(1.136, 12);
        expect(line.batch).toBeCloseTo(1, 12);
        expect(line.cost).toBeCloseTo(2.864, 12);
    });

    it("keeps a fully batchable safe-integer volume intact", () => {
        const requestsPerMonth = 9_007_199_254_740_971;
        const line = quote({ ...w, requestsPerMonth, inputTokens: 1, outputTokens: 0,
            batchPercent: 100 }, sonnet, defaultScenario);
        expect(line.batch).toBe(line.list / 2);
    });

    it("excludes ineligible, cold or uneconomic cache scenarios", () => {
        expect(quote({ ...w, prefixPercent: 25 }, sonnet, defaultScenario).cache).toBe(0);
        expect(quote({ ...w, requestsPerMonth: 1 }, sonnet, defaultScenario).cache).toBe(0);
        expect(quote(w, sonnet, { ...defaultScenario, hitPercent: 0 }).cache).toBe(0);
        expect(quote(w, findModelPricing("DeepSeek", "deepseek-flash")!, defaultScenario).cache).toBe(0);
    });

    it("uses complete Mistral blocks and never discounts the same requests twice", () => {
        const model = findModelPricing("Mistral", "mistral-large-4-0")!;
        const result = quote({ ...w, batchPercent: 100 }, model, defaultScenario);
        expect(quote({ ...w, batchPercent: 0 }, model, defaultScenario).cache)
            .toBeCloseTo(960 * 800 * (0.7 - 0.07) / 1e6, 12);
        expect(result.cache).toBe(0);
        expect(result.cost).toBeCloseTo(result.list / 2, 12);
    });

    it("uses only the replacement's rates and applies the 20% credit last", () => {
        const report = optimize([{ ...w, quality: "economy" }], { ...defaultScenario, committed: true });
        // Haiku: $0.25 list less $0.05 batch and $0.0536 cache. Credit = $0.02928.
        expect(report.lines[0].chosen.model.modelId).toBe("claude-haiku-5-5");
        expect(report.savings.model).toBeCloseTo(4.75, 12);
        expect(report.savings.cache).toBeCloseTo(0.0536, 12);
        expect(report.savings.batch).toBeCloseTo(0.05, 12);
        expect(report.optimized).toBeCloseTo(0.11712, 12);
        expect(report.savings.commitment).toBeCloseTo(0.02928, 12);
        expect(report.annualSaved).toBeCloseTo(58.59456, 10);
    });

    it("accounts for a higher base price when the net cost is cheaper", () => {
        const low = { ...w, provider: "Mistral", modelId: "ministral-3b-2512",
            quality: "economy", inputTokens: 1000, outputTokens: 1, prefixPercent: 100, batchPercent: 0 };
        const report = optimize([low]);
        expect(report.savings.model).toBeCloseTo(-0.0004, 12);
        expect(report.optimized).toBeCloseTo(0.0335, 12);
        expect(report.saved).toBeCloseTo(0.0666, 12);
    });

    it("limits the easy route and respects a hard frontier requirement", () => {
        expect(optimize([w]).lines[0].routedRequests).toBe(200);
        const strict = optimize([{ ...w, quality: "frontier", modelId: "claude-fable-5-2" }]).lines[0];
        expect(strict.chosen.tier).toBe(3);
        expect(strict.route).toBeUndefined();
        expect(strict.alternatives.every(a => a.tier === 3)).toBe(true);
        expect(optimize([w], { ...defaultScenario, routePercent: 0 }).savings.routing).toBe(0);
    });

    it("avoids routing for floating-point noise alone", () => {
        const usage = { ...w, provider: "OpenAI", modelId: "gpt-6.3-astra", task: "summarisation",
            requestsPerMonth: 200, inputTokens: 5200, outputTokens: 200, prefixPercent: 100, batchPercent: 100 };
        expect(optimize([usage]).lines[0].route).toBeUndefined();
    });

    it("flags an unmet quality floor without inventing a saving", () => {
        const current = { ...w, provider: "Mistral", modelId: "ministral-3b-2512",
            quality: "frontier", batchPercent: 0 };
        const result = optimize([current]);
        expect(result.lines[0].meetsQuality).toBe(false);
        expect(result.saved).toBe(0);
    });

    it("reconciles every delta across providers, mixed traffic and idle lines", () => {
        for (const m of pricingCatalogue) {
            for (const batchPercent of [0, 37.5, 100]) {
                const usage = { ...w, provider: m.provider, modelId: m.modelId, batchPercent };
                const result = optimize([usage, { ...w, requestsPerMonth: 0 }], { ...defaultScenario, committed: true });
                const values = Object.values(result.savings);
                expect(values.slice(1).every(v => v >= 0)).toBe(true);
                expect(values.reduce((a, b) => a + b, 0) + result.optimized).toBeCloseTo(result.monthlyUsd, 10);
                expect(result.optimized).toBeGreaterThanOrEqual(0);
            }
        }
    });

    it("rejects invalid scenario settings", () => {
        expect(() => optimize([w], { ...defaultScenario, routePercent: 100 })).toThrow();
        expect(() => optimize([w], { ...defaultScenario, hitPercent: 101 })).toThrow();
        expect(() => optimize([w], { ...defaultScenario, routePercent: NaN })).toThrow();
    });
});
