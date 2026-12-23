import type { Workload } from "../workload";

export type TokenRates = {
    inputUsdPerMillion: number;
    outputUsdPerMillion: number;
};

export type CachePricing = {
    readUsdPerMillion: number;
    writeUsdPerMillion: number;
    minTokens: number | null; // Unknown eligibility must not imply a zero-token minimum.
    ttl: string;
    longWriteUsdPerMillion?: number;
    longTtl?: string;
    stacksWithBatch: boolean;
};

export type ModelPricing = {
    provider: string;
    modelId: string;
    displayName: string;
    standardPrices: TokenRates;
    batchPrices?: TokenRates;
    cachePrices?: CachePricing;
    longContext?: { above: number; inputFactor: number; outputFactor: number };
    offPeak?: TokenRates & { readUsdPerMillion: number };
    contextWindow: number;
    maxOutputTokens?: number;
    tiers: Record<Workload["task"], 1 | 2 | 3>;
    note: string;
    sourceUrl: string;
    checkedAt: string;
};
