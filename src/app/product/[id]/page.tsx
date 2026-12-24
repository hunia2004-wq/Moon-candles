import { notFound } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import ProductDetailView from "@/app/components/ProductDetailView";
import BloomWandBuilder from "@/app/components/BloomWandBuilder";
import { productMeta } from "@/lib/seo";
import { getProductById } from "@/lib/products";

export const dynamic = "force-dynamic";

async function getCategoryAccents(): Promise<Record<string, string>> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const { data, error } = await supabase
    .from("categories")
    .select("slug, accent");

  if (error) console.error("Failed to load category accents:", error.message);

  return Object.fromEntries(
    (data ?? []).filter((c) => c.accent).map((c) => [c.slug, c.accent])
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);
  return productMeta(product, `/product/${id}`);
}

export default async function ProductDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  if (product.name === "Bloom Wand") {
    return <BloomWandBuilder product={product} />;
  }

  const categoryAccents = await getCategoryAccents();

  return (
    <ProductDetailView
      key={product.id}
      product={product}
      categoryAccents={categoryAccents}
    />
  );
}