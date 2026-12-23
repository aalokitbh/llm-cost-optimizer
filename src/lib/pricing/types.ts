export type TokenRates = {
    inputUsdPerMillion : number;
    outputUsdPerMillion : number;
};


export type CachePricing = {
    readUsdPerMillion : number;
    write5mUsdPerMillion : number;
    write1hUsdPerMillion : number;
};

export type ModelPricing = {
    provider : string;
    modelId : string;
    displayName : string;
    standardPrices : TokenRates;
    batchPrices? : TokenRates;
    cachePrices? : CachePricing;
    sourceUrl : string;
    checkedAt : string;
};