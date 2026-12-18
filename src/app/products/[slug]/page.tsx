import React from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { getProductBySlug, getProducts } from "@/lib/store-data";
import { getAnySession } from "@/lib/auth";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await getAnySession();
  if (!session) {
    redirect(`/login?next=${encodeURIComponent(`/products/${slug}`)}`);
  }

  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const primaryCatSlug = product.categories[0]?.slug;
  const relatedAll = await getProducts({ categorySlug: primaryCatSlug, limit: 5 });
  const related = relatedAll.filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 py-8 space-y-12">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500">
        <Link href="/" className="hover:text-orange-600">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/products" className="hover:text-orange-600">
          Products
        </Link>
        {product.categories[0] && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link
              href={`/products?category=${product.categories[0].slug}`}
              className="hover:text-orange-600"
            >
              {product.categories[0].name}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-[#152c4e] font-bold">{product.name}</span>
      </nav>

      <ProductDetailClient product={product} />

      {related.length > 0 && (
        <section>
          <h2 className="text-xl font-extrabold text-[#152c4e] mb-5">
            Related Packaging Machines
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
