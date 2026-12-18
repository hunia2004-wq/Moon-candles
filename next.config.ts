import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
  },
  images: {
    unoptimized: process.env.NODE_ENV === "development",
    formats: ["image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 365,
    // The image optimizer only accepts widths from these two lists. Any other width is
    // refused with a 400 (the broken pictures were asking for w=160 and w=800).
    imageSizes: [16, 32, 48, 64, 80, 96, 128, 160, 192, 256, 320, 384, 480],
    deviceSizes: [640, 750, 800, 828, 960, 1080, 1200, 1440, 1600, 1920, 2048, 2560, 3840],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cbfwattzctamumezvreo.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;