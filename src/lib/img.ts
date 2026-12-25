const CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const BUCKET = "/storage/v1/object/public/product-images/";

export function optimized(url: string | null | undefined, width = 640) {
  if (!url) return "";
  if (CLOUD && url.includes(BUCKET)) {
    const path = url.split(BUCKET)[1].split("?")[0];
    return `https://res.cloudinary.com/${CLOUD}/image/upload/f_auto,q_auto,c_limit,w_${width}/moon/${path}`;
  }
  if (process.env.NODE_ENV === "development") return url;
  if (!url.includes("/storage/v1/object/public/")) return url;
  return `/_next/image?url=${encodeURIComponent(url)}&w=${width}&q=75`;
}