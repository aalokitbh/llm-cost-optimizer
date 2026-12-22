import { describe, it, expect } from "vitest";
import { calculateTokenCost } from "./token-cost";

describe("calculateTokenCost", () => {
    it("calculates the cost of 250,000 tokens correctly", () => {
        const result = calculateTokenCost(250_000, 2);

        expect(result).toBe(0.5);
    });

    it("returns zero for zero tokens", () => {
        expect(calculateTokenCost(0, 2)).toBe(0);
    });

    it("returns zero for an explicitly zero price", () => {
        expect(calculateTokenCost(500_000, 0)).toBe(0);
    });

    it.each([-1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1])(
        "rejects invalid token count: %s",
        (tokens) => {
            expect(() => calculateTokenCost(tokens, 2)).toThrow(RangeError);
        }
    );

    it.each([-1, NaN, Infinity, -Infinity])(
        "rejects invalid price: %s",
        (pricePerMillionUsd) => {
            expect(() =>
                calculateTokenCost(100, pricePerMillionUsd)
            ).toThrow(RangeError);
        }
    );

    it("preserves precision for very small token costs", () => {
        const result = calculateTokenCost(1, 0.25);

        expect(result).toBeCloseTo(0.00000025, 12);
    });

    it("avoids intermediate multiplication overflow", () => {
        expect(
            calculateTokenCost(1_000_000, Number.MAX_VALUE)
        ).toBe(Number.MAX_VALUE);
    });

    it("rejects a calculated cost that exceeds the numeric range", () => {
        expect(() =>
            calculateTokenCost(2_000_000, Number.MAX_VALUE)
        ).toThrow(RangeError);
    });
});

