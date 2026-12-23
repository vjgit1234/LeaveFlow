import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Do not let Next.js write agent instructions into AGENTS.md.
  // Agent instructions are governed by the constitution (§10.4); upgrades
  // require Technical Lead approval (§9.1). See specs/000-app-scaffold DEV-1.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
