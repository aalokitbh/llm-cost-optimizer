import type { ModelPricing } from "./types";
import { rateCards } from "./rate-cards";

export const pricingCatalogue: readonly ModelPricing[] = rateCards;

export function findModelPricing(provider: string, modelId: string): ModelPricing | undefined {
    return pricingCatalogue.find(model => model.provider === provider && model.modelId === modelId);
}

export function fits(model: ModelPricing, input: number, output: number) {
    return input + output <= model.contextWindow && output <= (model.maxOutputTokens ?? model.contextWindow);
}

// Prices depend on the request, never on the monthly sum of its tokens.
export function ratesFor(model: ModelPricing, input: number, offPeak = false) {
    if (offPeak && model.offPeak) {
        return {
            standard: model.offPeak,
            batch: model.batchPrices,
            cache: model.cachePrices && {
                ...model.cachePrices, readUsdPerMillion: model.offPeak.readUsdPerMillion,
                writeUsdPerMillion: model.offPeak.inputUsdPerMillion,
            },
        };
    }
    const band = model.longContext;
    const long = band && input > band.above;
    const inFactor = long ? band.inputFactor : 1;
    const outFactor = long ? band.outputFactor : 1;
    const scale = (rates: ModelPricing["standardPrices"]) => ({
        inputUsdPerMillion: rates.inputUsdPerMillion * inFactor,
        outputUsdPerMillion: rates.outputUsdPerMillion * outFactor,
    });
    const cache = model.cachePrices;
    return {
        standard: scale(model.standardPrices),
        batch: model.batchPrices && scale(model.batchPrices),
        cache: cache && {
            ...cache, readUsdPerMillion: cache.readUsdPerMillion * inFactor,
            writeUsdPerMillion: cache.writeUsdPerMillion * inFactor,
            longWriteUsdPerMillion: cache.longWriteUsdPerMillion === undefined
                ? undefined : cache.longWriteUsdPerMillion * inFactor,
        },
    };
}
