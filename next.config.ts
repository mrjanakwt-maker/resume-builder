import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // pdf-parse pulls in pdfjs-dist; bundling it for the server breaks at runtime (defineProperty on non-object).
  serverExternalPackages: ["pdf-parse", "pdfjs-dist"],
};

export default nextConfig;
