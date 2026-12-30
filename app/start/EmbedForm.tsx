"use client";

import { useEffect, useRef, useState } from "react";
import DetailsForm from "../components/DetailsForm";
import ReportSent from "../components/ReportSent";

// Inside the popup on digitalryze.com. Tells the page around it how tall it is, so the popup fits.
// Once the form is sent it just says the report is coming: the report is emailed 10 minutes later.
export default function EmbedForm({ domain }: { domain: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (window.parent === window || !ref.current) return;
    const tell = () => window.parent.postMessage({ type: "dr-analysis-height", height: ref.current?.scrollHeight ?? 0 }, "*");
    const ro = new ResizeObserver(tell);
    ro.observe(ref.current);
    tell();
    return () => ro.disconnect();
  }, []);

  return <div ref={ref}>{done ? <ReportSent /> : <DetailsForm domain={domain} onDone={() => setDone(true)} />}</div>;
}
