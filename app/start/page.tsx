import type { Metadata } from "next";
import EmbedForm from "./EmbedForm";

// The details form on its own, for the popup on digitalryze.com (loaded in an iframe):
//   /start?domain=yourwebsite.com
export const metadata: Metadata = { title: "Free website analysis | DigitalRyze", robots: { index: false, follow: false } };

export default async function StartPage({ searchParams }: { searchParams: Promise<{ domain?: string }> }) {
  const { domain } = await searchParams;
  return (
    <main className="fw-embed">
      <EmbedForm domain={typeof domain === "string" ? domain.slice(0, 200) : ""} />
    </main>
  );
}
