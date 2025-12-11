import type { NextConfig } from "next";

/**
 * VULNERABILITY: Source Maps Enabled in Production (STAGE 1)
 *
 * This configuration exposes source maps in production builds,
 * allowing attackers to view the un-minified source code.
 *
 * Attackers can:
 * 1. Access /_next/static/chunks/*.js.map files
 * 2. View original TypeScript/JavaScript source
 * 3. Discover hidden API parameters and logic
 *
 * In this CTF, the source maps reveal:
 * - Hidden properties in LoanApplication interface (store.ts)
 * - internalReviewerStatus, adminOverride, debugMode fields
 * - The flawed sanitization logic
 */
const nextConfig: NextConfig = {
  // VULNERABLE: Enable source maps in production
  productionBrowserSourceMaps: true,

  // Additional settings for the CTF
  typescript: {
    // Allow build even with TypeScript errors (for CTF flexibility)
    ignoreBuildErrors: false,
  },

  eslint: {
    // Allow build even with ESLint errors
    ignoreDuringBuilds: true,
  },

  // Externalize native modules for server-side
  serverExternalPackages: ["better-sqlite3", "puppeteer"],

  // Webpack configuration for sql.js and source maps
  webpack: (config, { isServer }) => {
    // Handle sql.js WASM file
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        crypto: false,
      };
    }

    // Force source map generation in production client builds
    if (!isServer) {
      config.devtool = "source-map";
    }

    return config;
  },

  // Allow loading WASM from sql.js CDN
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin",
          },
          {
            key: "Cross-Origin-Embedder-Policy",
            value: "require-corp",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
