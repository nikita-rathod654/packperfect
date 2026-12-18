"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Scale, Trash2, ShoppingCart, MessageSquareQuote, Lock } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { formatINR } from "@/lib/format";
import type { ProductDTO } from "@/types/store";

export default function ComparePage() {
  const { user, authLoading, compareIds, toggleCompare, clearCompare, addToCart, openQuoteModal } =
    useStore();
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    if (!user || compareIds.length === 0) {
      Promise.resolve().then(() => {
        if (active) setProducts([]);
      });
      return () => {
        active = false;
      };
    }
    Promise.resolve()
      .then(() => {
        if (active) setLoading(true);
        return fetch(`/api/products?ids=${encodeURIComponent(compareIds.join(","))}`);
      })
      .then((r) => r.json())
      .then((data) => {
        if (active) setProducts(data.products || []);
      })
      .catch(() => {
        if (active) setProducts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [compareIds, user]);

  if (!authLoading && !user) {
    return (
      <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 py-14">
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center max-w-lg mx-auto shadow-xs">
          <Lock className="mx-auto h-12 w-12 text-orange-500" />
          <h1 className="mt-3 text-xl font-extrabold text-[#152c4e]">Sign In Required</h1>
          <p className="mt-1 text-sm text-slate-500">
            Please sign in to compare packaging machine specifications side-by-side.
          </p>
          <Link
            href="/login?next=/compare"
            className="mt-5 inline-block rounded-lg bg-orange-500 px-6 py-2.5 text-sm font-bold text-white hover:bg-orange-600"
          >
            Sign In to Continue
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5 mb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-orange-600">
            Side-by-Side Technical Evaluation
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#152c4e] flex items-center gap-2.5">
            <Scale className="h-7 w-7 text-orange-500" />
            Compare Packaging Machines
          </h1>
        </div>
        {products.length > 0 && (
          <button
            type="button"
            onClick={clearCompare}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-600 hover:bg-red-100 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" /> Clear Compare
          </button>
        )}
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-slate-500">
          Loading machine comparison...
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <Scale className="mx-auto h-12 w-12 text-slate-300" />
          <h2 className="mt-3 text-lg font-bold text-[#152c4e]">No machines added to compare</h2>
          <p className="mt-1 text-sm text-slate-500">
            Click the Compare icon on up to 4 machines in the catalog to evaluate specifications side by side.
          </p>
          <Link
            href="/products"
            className="mt-5 inline-block rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-bold text-white"
          >
            Explore Machinery Catalog
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full min-w-[700px] text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="p-4 text-left text-xs font-bold uppercase tracking-wider text-slate-500 w-44">
                  Attribute
                </th>
                {products.map((p) => (
                  <th key={p.id} className="p-4 text-left align-top">
                    <div className="flex justify-between items-start gap-2">
                      <Link
                        href={`/products/${p.slug}`}
                        className="font-bold text-[#152c4e] hover:text-orange-600 line-clamp-2"
                      >
                        {p.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggleCompare(p.id)}
                        className="text-slate-400 hover:text-red-500 text-xs shrink-0 cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="p-4 font-semibold text-[#152c4e]">Machine Photo</td>
                {products.map((p) => (
                  <td key={p.id} className="p-4">
                    <img
                      src={p.primaryImage}
                      alt={p.name}
                      className="h-32 w-32 object-contain bg-white border border-slate-100 rounded-lg p-2"
                    />
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[#152c4e]">Price</td>
                {products.map((p) => (
                  <td key={p.id} className="p-4 font-extrabold text-orange-600 text-base">
                    {formatINR(p.price)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[#152c4e]">Category</td>
                {products.map((p) => (
                  <td key={p.id} className="p-4 text-slate-600">
                    {p.categories.map((c) => c.name).join(", ") || "Packaging Machinery"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[#152c4e]">Model / SKU</td>
                {products.map((p) => (
                  <td key={p.id} className="p-4 font-mono text-xs text-slate-600">
                    {p.modelCode || p.sku || "Standard"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[#152c4e]">Availability</td>
                {products.map((p) => (
                  <td key={p.id} className="p-4">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                      {p.inStock ? `In Stock (${p.stock})` : "Made to Order"}
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[#152c4e]">Overview</td>
                {products.map((p) => (
                  <td key={p.id} className="p-4 text-xs text-slate-600 leading-relaxed">
                    {p.shortDesc}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[#152c4e]">Action</td>
                {products.map((p) => (
                  <td key={p.id} className="p-4">
                    {p.price > 0 ? (
                      <button
                        type="button"
                        onClick={() =>
                          addToCart({
                            productId: p.id,
                            slug: p.slug,
                            name: p.name,
                            price: p.price,
                            primaryImage: p.primaryImage,
                            sku: p.sku,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#152c4e] px-3.5 py-2 text-xs font-bold text-white hover:bg-orange-500 cursor-pointer"
                      >
                        <ShoppingCart className="h-3.5 w-3.5" /> Add to Cart
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          openQuoteModal({ productId: p.id, productName: p.name })
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-orange-600 cursor-pointer"
                      >
                        <MessageSquareQuote className="h-3.5 w-3.5" /> Request Quote
                      </button>
                    )}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
