import { ImageResponse } from "next/og";
import { readReport } from "../../../../lib/reports/server";
import { usd } from "../../../../lib/reports/shared";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const report = await readReport((await params).id);
        if (!report) return new Response(null, { status: 404 });
        const amount = usd(report.saved);
        return new ImageResponse(<div style={{ display: "flex", flexDirection: "column", width: "100%",
            height: "100%", background: "#211944", color: "white", padding: 80, fontSize: 38,
            justifyContent: "space-between" }}>
            <div>Tokenfold / LLM cost estimate</div>
            <div style={{ color: "#aaffe1", fontSize: Math.min(140, 1550 / amount.length) }}>{amount}</div>
            <div>Estimated savings per month</div>
            <div style={{ fontSize: 28 }}>{"Annual estimate · " + usd(report.annualSaved)}</div>
        </div>, { width: 1200, height: 630 });
    } catch { return new Response(null, { status: 503 }); }
}
