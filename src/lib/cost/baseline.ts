import { findModelPricing, ratesFor } from "../pricing/catalogue";
import { validateLines } from "../workload";
import { calculateTokenCost } from "./token-cost";

// The baseline is standard on-demand usage. Keep USD unrounded until display.
export function calculateBaseline(value: unknown, offPeak = false) {
    const lines = validateLines(value).map(workload => {
        const model = findModelPricing(workload.provider, workload.modelId);
        if (!model) throw new RangeError("No rate card for this workload.");
        const { requestsPerMonth, inputTokens, outputTokens } = workload;
        const rates = ratesFor(model, inputTokens, offPeak).standard;
        const inputUsd = calculateTokenCost(requestsPerMonth * inputTokens, rates.inputUsdPerMillion);
        const outputUsd = calculateTokenCost(requestsPerMonth * outputTokens, rates.outputUsdPerMillion);
        const monthlyUsd = inputUsd + outputUsd;
        return { workload, model, inputUsd, outputUsd, monthlyUsd, annualUsd: monthlyUsd * 12 };
    });
    const monthlyUsd = lines.reduce((total, line) => total + line.monthlyUsd, 0);
    const annualUsd = monthlyUsd * 12;
    if (!Number.isFinite(annualUsd)) throw new RangeError("Combined spend exceeds numeric range.");
    return { lines, monthlyUsd, annualUsd };
}
