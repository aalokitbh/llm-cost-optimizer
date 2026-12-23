import { describe, expect, it } from "vitest";
import { blank, draftOf, examples, parseDraft, restore } from "./draft";
import { optimize } from "./cost/optimize";

describe("editor drafts", () => {
    it("preserves incomplete fields and inferred labels across a reload", () => {
        const line = draftOf(parseDraft(examples()[0]), ["quality"]);
        expect(restore(JSON.stringify([blank(), line]))).toEqual([blank(), line]);
    });
    it("requires explicit numbers even when zero is allowed", () => {
        const line = examples()[0];
        for (const value of ["", " ", "1e3", "0x20", "-3", "4.2"]) {
            line.values.requestsPerMonth = value;
            expect(() => parseDraft(line)).toThrow();
        }
        line.values.requestsPerMonth = "0";
        expect(parseDraft(line).requestsPerMonth).toBe(0);
    });
    it("rejects damaged or oversized saved data", () => {
        for (const raw of ["null", "[]", "[{}]", "{", JSON.stringify(Array(11).fill(blank()))]) {
            expect(() => restore(raw)).toThrow();
        }
    });
    it("rejects stale selections and shares outside the visible slider", () => {
        for (const patch of [{ task: "deleted" }, { quality: "unset" }, { prefixPercent: "101" }, { batchPercent: "" }]) {
            const row = blank();
            Object.assign(row.values, patch);
            expect(() => restore(JSON.stringify([row]))).toThrow();
        }
    });
    it("calculates both sample workloads from the catalogue", () => {
        const report = optimize(examples().map(parseDraft));
        expect(report.lines).toHaveLength(2);
        expect(report.monthlyUsd).toBeCloseTo(1725);
    });
});
