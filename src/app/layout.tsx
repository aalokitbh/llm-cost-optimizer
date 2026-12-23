import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
    title: "Tokenfold · LLM cost optimizer by Meterline",
    description: "Estimate monthly API spend and compare models, caching, batch processing and routing for your workloads.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
    return <html lang="en"><body>{children}</body></html>;
}
