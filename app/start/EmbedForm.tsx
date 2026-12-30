"use client";

import { useEffect, useRef, useState } from "react";
import DetailsForm from "../components/DetailsForm";
import { BASE } from "@/lib/base";

// Inside the popup on digitalryze.com. Tells the page around it how tall it is (so the popup fits)
// and, once the form is sent, where the report is (the page then opens it). If it isn't in a
// popup, it opens the report itself.
export default function EmbedForm({ domain }: { domain: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState<string | null>(null);

  useEffect(() => {
    if (window.parent === window || !ref.current) return;
    const tell = () => window.parent.postMessage({ type: "dr-analysis-height", height: ref.current?.scrollHeight ?? 0 }, "*");
    const ro = new ResizeObserver(tell);
    ro.observe(ref.current);
    tell();
    return () => ro.disconnect();
  }, []);

  function finished(id: string) {
    const url = `${window.location.origin}${BASE}/report/${id}`;
    if (window.parent === window) { window.location.href = url; return; }
    window.parent.postMessage({ type: "dr-analysis-done", url }, "*");
    setDone(url);
  }

  return (
    <div ref={ref}>
      {done ? (
        <div className="fw-details fw-done">
          <h2>Your report is on its way</h2>
          <p>We’re analysing the website now. It takes 1–3 minutes, and we’ll email you the report too.</p>
          <a className="fw-send" href={done} target="_top">See my report</a>
        </div>
      ) : (
        <DetailsForm domain={domain} onDone={finished} />
      )}
    </div>
  );
}
