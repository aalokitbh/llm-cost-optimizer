const TOKENS_PER_MILLION = 1_000_000;

export function calculateTokenCost(
    tokens: number,
    pricePerMillionUsd: number
): number {
    // Implement the calculation here
    if (!Number.isSafeInteger(tokens) || tokens < 0) {
        throw new RangeError(
            "Token count must be a non-negative safe integer"
        );
    }
    if (!Number.isFinite(pricePerMillionUsd) || pricePerMillionUsd < 0) {
        throw new RangeError(
            "Price per million tokens must be a non-negative finite number"
        );
    }
    const costUsd =
        (tokens / TOKENS_PER_MILLION) * pricePerMillionUsd;

    if (!Number.isFinite(costUsd)) {
        throw new RangeError("Calculated cost exceeds the supported numeric range");
    }

    return costUsd;

}