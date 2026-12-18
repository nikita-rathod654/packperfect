import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Filter, RotateCcw } from "lucide-react";
import { getCategories, getProducts } from "@/lib/store-data";
import { getAnySession } from "@/lib/auth";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; sort?: string; mode?: string }>;
}) {
  const sp = await searchParams;
  const session = await getAnySession();
  if (!session) {
    const qs = new URLSearchParams();
    if (sp.category) qs.set("category", sp.category);
    if (sp.q) qs.set("q", sp.q);
    if (sp.sort) qs.set("sort", sp.sort);
    if (sp.mode) qs.set("mode", sp.mode);
    const target = `/products${qs.toString() ? `?${qs.toString()}` : ""}`;
    redirect(`/login?next=${encodeURIComponent(target)}`);
  }

  const activeCategory = sp.category || "all";
  const query = sp.q || "";
  const sort = (sp.sort as "newest" | "price_asc" | "price_desc" | "name") || "newest";
  const mode = sp.mode || "all";

  const [categories, rawProducts] = await Promise.all([
    getCategories(),
    getProducts({
      categorySlug: activeCategory,
      query,
      pricedOnly: mode === "priced",
      sort,
    }),
  ]);

  const products =
    mode === "quote" ? rawProducts.filter((p) => p.price <= 0) : rawProducts;

  const activeCatObj = categories.find((c) => c.slug === activeCategory);

  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 py-8">
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-orange-600">
            PackPerfect Automation Catalog
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#152c4e] mt-1">
            {activeCatObj ? activeCatObj.name : "All Packaging Machinery"}
          </h1>
          {query && (
            <p className="text-sm text-slate-600 mt-1">
              Showing results for <span className="font-bold text-[#152c4e]">&ldquo;{query}&rdquo;</span>
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-500 mr-1">
            {products.length} machine{products.length === 1 ? "" : "s"} found
          </span>
          {[
            { label: "All", val: "all" },
            { label: "Buy Online (Razorpay)", val: "priced" },
            { label: "Quote Only", val: "quote" },
          ].map((m) => (
            <Link
              key={m.val}
              href={`/products?category=${activeCategory}&q=${encodeURIComponent(query)}&sort=${sort}&mode=${m.val}`}
              className={`rounded-lg px-3 py-1.5 font-semibold border transition ${
                mode === m.val
                  ? "bg-[#152c4e] border-[#152c4e] text-white"
                  : "bg-white border-slate-300 text-slate-700 hover:border-orange-400"
              }`}
            >
              {m.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Mobile & Tablet Horizontal Category Filter + Sort */}
      <div className="lg:hidden mb-5 space-y-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          <Link
            href={`/products?q=${encodeURIComponent(query)}&sort=${sort}&mode=${mode}`}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold border transition ${
              activeCategory === "all"
                ? "bg-orange-500 border-orange-500 text-white"
                : "bg-white border-slate-300 text-[#152c4e]"
            }`}
          >
            All Machines
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?category=${cat.slug}&q=${encodeURIComponent(query)}&sort=${sort}&mode=${mode}`}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition ${
                activeCategory === cat.slug
                  ? "bg-orange-500 border-orange-500 text-white"
                  : "bg-white border-slate-300 text-[#152c4e]"
              }`}
            >
              {cat.name} ({cat.productCount ?? 0})
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="font-bold text-slate-500 shrink-0">Sort:</span>
          {[
            { val: "newest", label: "Latest" },
            { val: "price_asc", label: "Price ↑" },
            { val: "price_desc", label: "Price ↓" },
            { val: "name", label: "A-Z" },
          ].map((s) => (
            <Link
              key={s.val}
              href={`/products?category=${activeCategory}&q=${encodeURIComponent(query)}&sort=${s.val}&mode=${mode}`}
              className={`shrink-0 rounded-lg px-3 py-1.5 font-semibold border transition ${
                sort === s.val
                  ? "bg-[#152c4e] border-[#152c4e] text-white"
                  : "bg-white border-slate-200 text-slate-700"
              }`}
            >
              {s.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="lg:flex lg:items-start lg:gap-6">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:block w-72 xl:w-80 shrink-0 space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#152c4e]">
                <Filter className="h-4 w-4 text-orange-500" />
                Categories
              </h2>
              {(activeCategory !== "all" || query || mode !== "all") && (
                <Link
                  href="/products"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600 hover:underline"
                >
                  <RotateCcw className="h-3 w-3" /> Reset
                </Link>
              )}
            </div>

            <div className="space-y-1 max-h-[540px] overflow-y-auto pr-1">
              <Link
                href={`/products?q=${encodeURIComponent(query)}&sort=${sort}&mode=${mode}`}
                className={`flex items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  activeCategory === "all"
                    ? "bg-orange-500 text-white"
                    : "text-[#152c4e] hover:bg-slate-100"
                }`}
              >
                <span>All Machines</span>
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/products?category=${cat.slug}&q=${encodeURIComponent(query)}&sort=${sort}&mode=${mode}`}
                  className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                    activeCategory === cat.slug
                      ? "bg-orange-500 text-white"
                      : "text-[#152c4e] hover:bg-slate-100"
                  }`}
                >
                  <span className="leading-snug">{cat.name}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] shrink-0 ${
                      activeCategory === cat.slug
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {cat.productCount ?? 0}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <h3 className="text-sm font-extrabold text-[#152c4e] mb-3">Sort By</h3>
            <div className="grid grid-cols-1 gap-1.5 text-xs">
              {[
                { val: "newest", label: "Featured / Latest" },
                { val: "price_asc", label: "Price: Low to High" },
                { val: "price_desc", label: "Price: High to Low" },
                { val: "name", label: "Alphabetical (A-Z)" },
              ].map((s) => (
                <Link
                  key={s.val}
                  href={`/products?category=${activeCategory}&q=${encodeURIComponent(query)}&sort=${s.val}&mode=${mode}`}
                  className={`rounded-lg px-3 py-2 font-semibold transition ${
                    sort === s.val
                      ? "bg-[#152c4e] text-white"
                      : "bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {s.label}
                </Link>
              ))}
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1 min-w-0">
          {products.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <p className="text-lg font-bold text-[#152c4e]">No matching machines found</p>
              <p className="mt-1 text-sm text-slate-500">
                Try clearing filters or search keywords to view all packaging machines.
              </p>
              <Link
                href="/products"
                className="mt-5 inline-block rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-bold text-white"
              >
                Show All Machines
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
