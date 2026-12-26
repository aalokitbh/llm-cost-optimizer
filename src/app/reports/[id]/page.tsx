import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { readReport, reportUrl } from "../../../lib/reports/server";
import { usd } from "../../../lib/reports/shared";

type Props = { params: Promise<{ id: string }> };
const load = cache(async (id: string) => {
    try {
        const report = await readReport(id);
        return report && { report, url: reportUrl(id) };
    } catch { return undefined; }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const data = await load((await params).id);
    const robots = { index: false, follow: false };
    if (!data) return { robots, title: "Tokenfold report unavailable" };
    const { report, url } = data;
    const title = usd(report.saved) + " estimated monthly savings · Tokenfold";
    const description = "Estimated monthly LLM costs from " + usd(report.monthlyUsd) + " to " + usd(report.optimized);
    const images = [{ url: url + "/image", width: 1200, height: 630, alt: title }];
    return { title, description, robots, openGraph: { title, description, url, images, type: "website" },
        twitter: { card: "summary_large_image", title, description, images } };
}

export default async function PublicReport({ params }: Props) {
    const data = await load((await params).id);
    if (data === null) notFound();
    if (!data) return <main className="wrap"><h1>Report temporarily unavailable</h1>Please try again later.</main>;
    const { report: r } = data;
    const s = r.settings;
    return <main className="wrap report py-10">
        <Link href="/" className="link">Tokenfold · Calculate your own savings →</Link>
        <h1>Shared savings estimate</h1>
        <section className="metrics">
            <div>Current monthly cost<strong>{usd(r.monthlyUsd)}</strong></div>
            <div>Optimized monthly cost<strong>{usd(r.optimized)}</strong></div>
            <div className="highlight">Estimated monthly savings<strong>{usd(r.saved)}</strong>
                {usd(r.annualSaved)} per year</div>
        </section>
        {r.lines.map((line, i) => <section className="panel card" key={i}>
            <h2>{line.current} → {line.proposed}</h2>
            <p>{usd(line.monthlyUsd)} → {usd(line.optimized)} monthly · {line.task} · {line.quality} quality</p>
            <p>{line.requests.toLocaleString("en-US")} requests/month · {line.input} input and {line.output} output tokens/request</p>
            <p>{line.prefix}% repeated prefix · {line.batch}% batch eligible</p>
            {line.route && <p>{line.routedRequests} requests routed to {line.route}</p>}
            {!line.meetsQuality && <p className="error">Below the requested quality floor.</p>}
        </section>)}
        <section className="panel card"><h2>Assumptions</h2>
            <p>Standard uncached baseline in USD. Constant usage for 12 months. Estimates use prices at calculation time.</p>
            <p>{s.hitPercent}% cache hits after initial write · {s.routePercent}% easy balanced requests ·
                DeepSeek {s.offPeak ? "off-peak" : "peak"} pricing · {s.committed ? "Hypothetical 20% off applicable list prices with Meterline, stacking with eligible batch and cache rates" : "No commitment discount"}</p>
        </section>
    </main>;
}
