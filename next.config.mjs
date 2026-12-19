import { readFileSync } from "node:fs";

// Pages of the new design: ready-made HTML in public/stage, shown at the same addresses as before.
const stageRoutes = JSON.parse(readFileSync(new URL("./stage-routes.json", import.meta.url), "utf8"));

/** @type {import('next').NextConfig} */
const nextConfig = {
  compress: true,
  poweredByHeader: false,
  webpack(config, { dev }) {
    if (dev) {
      // Avoid Windows PackFileCacheStrategy ENOENT atomic-rename races during rapid dev rebuilds
      config.cache = { type: "memory" };
    }
    return config;
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        pathname: "/images/**",
      },
    ],
  },
  async rewrites() {
    return {
      beforeFiles: stageRoutes.map((route) => ({
        source: route,
        destination: route === "/" ? "/stage/index.html" : `/stage${route}.html`,
      })),
    };
  },
  async headers() {
    return [
      {
        // Google should only list the normal addresses, never the files behind them
        source: "/stage/:path*.html",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
      {
        source: "/:all*(svg|jpg|jpeg|png|webp|avif|ico|woff|woff2|ttf|mp4|webm)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/_next/static/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/edumove/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
