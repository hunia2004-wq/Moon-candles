import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
  },
  images: {
    unoptimized: process.env.NODE_ENV === "development",
    formats: ["image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 365,
    // The image optimizer only accepts widths from this list (plus the default screen
    // sizes like 640, 750, 828, 1080, 1200...). Any other width, such as w=160, is
    // refused with a 400. 160 is the one the cart thumbnails ask for.
    imageSizes: [16, 32, 48, 64, 80, 96, 128, 160, 192, 256, 320, 384],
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