import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  basePath: "/free-analysis",
  // Old links (already emailed) keep working.
  async redirects() {
    return [
      { source: "/", destination: "/free-analysis", basePath: false, permanent: false },
      { source: "/report/:id", destination: "/free-analysis/report/:id", basePath: false, permanent: true },
      { source: "/start", destination: "/free-analysis/start", basePath: false, permanent: false },
    ];
  },
};

export default nextConfig;
