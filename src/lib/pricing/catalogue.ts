import type { ModelPricing } from "./types";

export const claudeSonnet56: ModelPricing = {
    provider: "Anthropic",
    modelId: "claude-sonnet-5-6",
    displayName: "Claude Sonnet 5.6",

    standardPrices: {
        inputUsdPerMillion: 2,
        outputUsdPerMillion: 10,
    },

    batchPrices: {
        inputUsdPerMillion: 1,
        outputUsdPerMillion: 5,
    },

    cachePrices: {
        readUsdPerMillion: 0.10,
        write5mUsdPerMillion: 2.50,
        write1hUsdPerMillion: 4,
    },

    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    checkedAt: "2026-12-23",
};

export const pricingCatalogue: readonly ModelPricing[] = [
    claudeSonnet56,
];

export function findModelPricing(
    provider: string,
    modelId: string
): ModelPricing | undefined {
    return pricingCatalogue.find(
        (model) =>
            model.provider === provider &&
            model.modelId === modelId
    );
}