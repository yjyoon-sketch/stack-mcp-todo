import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@teamsparta/stack-core",
    "@teamsparta/stack-tokens",
    "@teamsparta/stack-text",
    "@teamsparta/stack-flex",
    "@teamsparta/stack-input",
    "@teamsparta/stack-button",
    "@teamsparta/stack-checkbox",
    "@teamsparta/stack-icons",
  ],
};

export default nextConfig;
