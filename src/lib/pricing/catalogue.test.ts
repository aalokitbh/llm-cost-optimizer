import { describe, expect, it } from "vitest";
import {
    findModelPricing,
    pricingCatalogue,
} from "./catalogue";

describe("findModelPricing", () => {
    it("returns pricing for a supported model", () => {
        const result = findModelPricing(
            "Anthropic",
            "claude-sonnet-5-6"
        );

        expect(result?.standardPrices).toEqual({ inputUsdPerMillion: 2, outputUsdPerMillion: 10 });
    });

    it("returns undefined for an unknown provider", () => {
        expect(
            findModelPricing("Unknown", "claude-sonnet-5-6")
        ).toBeUndefined();
    });

    it("returns undefined for an unknown model", () => {
        expect(
            findModelPricing("Anthropic", "unknown-model")
        ).toBeUndefined();
    });

    it("returns undefined for empty identifiers", () => {
        expect(findModelPricing("", "")).toBeUndefined();
    });

    it("requires an exact model identifier match", () => {
        expect(
            findModelPricing("Anthropic", "CLAUDE-SONNET-5-6")
        ).toBeUndefined();
    });
});

describe("pricingCatalogue", () => {
    it("contains unique provider and model combinations", () => {
        const identifiers = pricingCatalogue.map(
            (model) =>
                JSON.stringify([model.provider, model.modelId])
        );

        expect(new Set(identifiers).size).toBe(identifiers.length);
    });

    it("contains valid standard token prices", () => {
        for (const model of pricingCatalogue) {
            const { inputUsdPerMillion, outputUsdPerMillion } =
                model.standardPrices;

            expect(Number.isFinite(inputUsdPerMillion)).toBe(true);
            expect(Number.isFinite(outputUsdPerMillion)).toBe(true);

            expect(inputUsdPerMillion).toBeGreaterThanOrEqual(0);
            expect(outputUsdPerMillion).toBeGreaterThanOrEqual(0);
        }
    });
});