export type DeliveryMode = "off" | "test" | "normal";

export const bands = ["Under $500", "$500–$4,999", "$5,000–$49,999", "$50,000+"];
export function offers(saved: number, monthlyUsd: number) {
    return { call: saved > 1000, alert: saved < 50 || saved <= monthlyUsd * 0.05 };
}
export function usd(n: number) {
    if (n !== 0 && Math.abs(n) < 0.005) return n < 0 ? "−<$0.01" : "<$0.01";
    return n.toLocaleString("en-US", { style: "currency", currency: "USD" });
}
