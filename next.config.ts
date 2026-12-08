import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["three"],
  // `standalone` is for Docker; disabled locally so `next start` works.
  output: process.env.DOCKER_BUILD ? "standalone" : undefined,
  webpack: (config) => {
    // Handle canvas for xterm.js in SSR
    config.externals = [...(config.externals || []), { canvas: "canvas" }];
    return config;
  },
};

export default nextConfig;
