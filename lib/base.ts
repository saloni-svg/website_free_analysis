// The app lives under /free-analysis, so digitalryze.com/free-analysis can show it.
export const BASE = "/free-analysis";

// Where report links in emails point. Set PUBLIC_SITE_URL to "https://digitalryze.com/free-analysis"
// once digitalryze.com forwards /free-analysis here; until then the link uses this app's own address.
export function publicUrl(reqUrl: string) {
  return (process.env.PUBLIC_SITE_URL || `${new URL(reqUrl).origin}${BASE}`).replace(/\/$/, "");
}
