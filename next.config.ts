import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: { viewTransition: true },
  output: "standalone",
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
