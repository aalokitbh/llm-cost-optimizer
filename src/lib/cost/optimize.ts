import { calculateBaseline } from "./baseline";
import { calculateTokenCost } from "./token-cost";
import { fits, pricingCatalogue, ratesFor } from "../pricing/catalogue";
import type { ModelPricing, TokenRates } from "../pricing/types";
import type { Workload } from "../workload";

export const defaultScenario = {
    hitPercent: 80, routePercent: 20, offPeak: false, committed: false,
};
export type Scenario = typeof defaultScenario;
export const levers = ["model", "batch", "cache", "routing", "commitment"] as const;
export type Savings = Record<typeof levers[number], number>;
const minTier = { frontier: 3, balanced: 2, economy: 1 } as const;
const perMillion = calculateTokenCost;

// Changing traffic on a floating-point tie creates a misleading recommendation.
function cheaper(a: number, b: number) {
    return b - a > 1e-12 * Math.max(a, b);
}

// Multiplying a safe count by 100 can lose a request before division.
function portion(total: number, percent: number) {
    if (!Number.isInteger(percent)) return Math.min(total, Math.floor(total * percent / 100));
    const remainder = total % 100;
    return (total - remainder) / 100 * percent + Math.floor(remainder * percent / 100);
}

function requestGroup(w: Workload, n: number, rates: TokenRates) {
    return perMillion(n * w.inputTokens, rates.inputUsdPerMillion)
        + perMillion(n * w.outputTokens, rates.outputUsdPerMillion);
}

// Split the traffic first. Never stack batch with cache unless the provider allows it.
export function quote(w: Workload, model: ModelPricing, settings: Scenario, n = w.requestsPerMonth) {
    const { standard, batch, cache } = ratesFor(model, w.inputTokens, settings.offPeak);
    const list = requestGroup(w, n, standard);
    const eligible = batch ? portion(n, w.batchPercent) : 0;
    const batchSaving = batch && eligible
        ? requestGroup(w, eligible, standard) - requestGroup(w, eligible, batch) : 0;
    const block = model.provider === "Mistral" ? 64 : 1;
    const prefix = Math.floor(w.inputTokens * w.prefixPercent / (100 * block)) * block;

    function cacheSaving(count: number) {
        if (!cache || cache.minTokens === null || prefix < cache.minTokens || count < 2) return 0;
        // At least one initial write. The hit share is a scenario, not an observed cache metric.
        const hits = Math.min(count - 1, portion(count, settings.hitPercent));
        const regular = perMillion(count * prefix, standard.inputUsdPerMillion);
        const stored = perMillion(hits * prefix, cache.readUsdPerMillion)
            + perMillion((count - hits) * prefix, cache.writeUsdPerMillion);
        return Math.max(0, regular - stored);
    }

    const cacheOnly = cacheSaving(n);
    const batchRatio = cache?.stacksWithBatch && batch && standard.inputUsdPerMillion > 0
        ? batch.inputUsdPerMillion / standard.inputUsdPerMillion : 0;
    const splitCache = cacheSaving(n - eligible) + cacheSaving(eligible) * batchRatio;
    const useBatch = batchSaving > 0 && batchSaving + splitCache > cacheOnly;
    const batchDelta = useBatch ? batchSaving : 0;
    const cacheDelta = useBatch ? splitCache : cacheOnly;
    const cost = Math.max(0, list - batchDelta - cacheDelta);
    return { model, standard, list, cost, cache: cacheDelta, batch: batchDelta,
        tier: model.tiers[w.task] };
}

type BaselineLine = ReturnType<typeof calculateBaseline>["lines"][number];
type Quote = ReturnType<typeof quote>;

// Measure routing alone against the same primary with batch/cache already priced.
// Each group gets its own whole-request counts and initial cache writes.
function compareRouting(w: Workload, primary: Quote, candidates: Quote[], settings: Scenario) {
    const easy = portion(w.requestsPerMonth, settings.routePercent);
    const retained = w.requestsPerMonth - easy;
    if (w.quality !== "balanced" || primary.tier < minTier.balanced || !easy || !retained) return null;

    const retainedCost = quote(w, primary.model, settings, retained).cost;
    let cost = primary.cost;
    let route: ModelPricing | undefined;
    for (const option of candidates) {
        if (option.tier !== 1) continue;
        const total = retainedCost + quote(w, option.model, settings, easy).cost;
        if (cheaper(total, cost)) {
            route = option.model;
            cost = total;
        }
    }
    return { route, easy, retained, before: primary.cost, cost, saved: primary.cost - cost };
}

function optimizeLine(base: BaselineLine, settings: Scenario) {
    const { workload: w, model: current, monthlyUsd } = base;
    const floor = minTier[w.quality];
    const candidates = pricingCatalogue
        .filter(model => fits(model, w.inputTokens, w.outputTokens))
        .map(model => quote(w, model, settings))
        .sort((a, b) => a.cost - b.cost || a.list - b.list || b.tier - a.tier);
    const eligible = candidates.filter(option => option.tier >= floor);
    const incumbent = quote(w, current, settings);
    // Keep the signed list-price change even if a higher list price wins after discounts.
    const best = eligible[0];
    const chosen = best && (cheaper(best.cost, incumbent.cost) ||
        (incumbent.tier < floor && best.cost <= incumbent.cost)) ? best : incumbent;
    const meetsQuality = chosen.tier >= floor;
    const incumbentRouting = compareRouting(w, incumbent, candidates, settings);
    // Only the split on the chosen primary contributes to the combined plan.
    const combined = chosen === incumbent ? incumbentRouting : compareRouting(w, chosen, candidates, settings);
    const afterRouting = combined?.cost ?? chosen.cost;
    const potentialCredit = afterRouting * 0.20;
    const savings: Savings = {
        model: monthlyUsd - chosen.list,
        cache: chosen.cache,
        batch: chosen.batch,
        routing: chosen.cost - afterRouting,
        commitment: settings.committed ? potentialCredit : 0,
    };
    const optimized = afterRouting - savings.commitment;
    const alternatives = eligible.filter(option => option.model !== current).slice(0, 3);
    return { ...base, chosen, meetsQuality, incumbentRouting, route: combined?.route, alternatives, potentialCredit,
        routedRequests: combined?.route ? combined.easy : 0, optimized, savings, saved: monthlyUsd - optimized };
}

export function optimize(value: unknown, settings: Scenario = defaultScenario) {
    for (const share of [settings.hitPercent, settings.routePercent]) {
        if (!Number.isFinite(share) || share < 0 || share > 100) {
            throw new RangeError("Scenario shares must be between 0 and 100%.");
        }
    }
    if (settings.routePercent >= 100) throw new RangeError("Routing must retain some primary traffic.");
    if (typeof settings.committed !== "boolean" || typeof settings.offPeak !== "boolean") {
        throw new TypeError("Select a valid price scenario.");
    }
    const base = calculateBaseline(value, settings.offPeak);
    const lines = base.lines.map(line => optimizeLine(line, settings));
    const savings: Savings = { model: 0, cache: 0, batch: 0, routing: 0, commitment: 0 };
    let optimized = 0;
    let potentialCredit = 0;
    for (const line of lines) {
        for (const key of levers) savings[key] += line.savings[key];
        optimized += line.optimized;
        potentialCredit += line.potentialCredit;
    }
    const saved = base.monthlyUsd - optimized;
    return { lines, monthlyUsd: base.monthlyUsd, optimized, saved, annualSaved: saved * 12,
        savings, potentialCredit };
}

export type Report = ReturnType<typeof optimize>;
