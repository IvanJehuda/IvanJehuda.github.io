import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* GitHub Pages serves static files only, so export a plain HTML/CSS/JS bundle. */
  output: "export",
  /* next/image optimization needs a server; on export the sources ship as-is. */
  images: { unoptimized: true },
};

export default nextConfig;
