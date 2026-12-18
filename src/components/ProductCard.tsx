"use client";

import React from "react";
import Link from "next/link";
import { Heart, ShoppingCart, MessageSquareQuote, Scale, Eye } from "lucide-react";
import { useStore } from "./StoreProvider";
import { formatINR } from "@/lib/format";
import type { ProductDTO } from "@/types/store";

export function ProductCard({ product }: { product: ProductDTO }) {
  const { addToCart, wishlistIds, toggleWishlist, compareIds, toggleCompare, openQuoteModal } =
    useStore();

  const isWishlisted = wishlistIds.includes(product.id);
  const isCompared = compareIds.includes(product.id);
  const hasPrice = product.price > 0;

  return (
    <div className="group flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-lg hover:border-orange-300 transition duration-200">
      {/* Image area */}
      <div className="relative aspect-square bg-white p-4 flex items-center justify-center overflow-hidden border-b border-slate-100">
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <img
            src={product.primaryImage}
            alt={product.name}
            className="h-full w-full object-contain group-hover:scale-105 transition duration-300"
          />
        </Link>

        {/* Top badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-1">
          {product.ribbon && (
            <span className="rounded bg-orange-500 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
              {product.ribbon}
            </span>
          )}
          {!hasPrice && (
            <span className="rounded bg-[#152c4e] px-2 py-0.5 text-[10px] font-semibold text-white">
              Quote Available
            </span>
          )}
        </div>

        {/* Quick icon actions */}
        <div className="absolute right-2.5 top-2.5 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            className={`rounded-full p-2 shadow-sm border transition cursor-pointer ${
              isWishlisted
                ? "bg-orange-500 border-orange-500 text-white"
                : "bg-white border-slate-200 text-slate-500 hover:text-orange-500"
            }`}
            title="Save to Wishlist"
            aria-label="Toggle wishlist"
          >
            <Heart className={`h-4 w-4 ${isWishlisted ? "fill-white" : ""}`} />
          </button>
          <button
            type="button"
            onClick={() => toggleCompare(product.id)}
            className={`rounded-full p-2 shadow-sm border transition cursor-pointer ${
              isCompared
                ? "bg-[#152c4e] border-[#152c4e] text-white"
                : "bg-white border-slate-200 text-slate-500 hover:text-[#152c4e]"
            }`}
            title="Compare Machine"
            aria-label="Toggle compare"
          >
            <Scale className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        {product.categories[0] && (
          <span className="text-[11px] font-semibold uppercase tracking-wider text-orange-600">
            {product.categories[0].name}
          </span>
        )}
        <Link
          href={`/products/${product.slug}`}
          className="mt-1 text-sm font-bold text-[#152c4e] hover:text-orange-600 line-clamp-2 min-h-[2.5rem]"
        >
          {product.name}
        </Link>

        {product.shortDesc && (
          <p className="mt-1.5 text-xs text-slate-500 line-clamp-2">{product.shortDesc}</p>
        )}

        <div className="mt-auto pt-3">
          <div className="flex items-baseline justify-between mb-3">
            <div>
              <span
                className={`text-base font-extrabold ${
                  hasPrice ? "text-[#152c4e]" : "text-slate-600 text-sm"
                }`}
              >
                {formatINR(product.price)}
              </span>
              {product.comparePrice && product.comparePrice > product.price && (
                <span className="ml-2 text-xs text-slate-400 line-through">
                  {formatINR(product.comparePrice)}
                </span>
              )}
            </div>
            <Link
              href={`/products/${product.slug}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#152c4e]"
            >
              <Eye className="h-3.5 w-3.5" /> Details
            </Link>
          </div>

          <div className="flex gap-2">
            {hasPrice ? (
              <>
                <button
                  type="button"
                  onClick={() =>
                    addToCart({
                      productId: product.id,
                      slug: product.slug,
                      name: product.name,
                      price: product.price,
                      primaryImage: product.primaryImage,
                      sku: product.sku,
                    })
                  }
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#152c4e] px-3 py-2 text-xs font-bold text-white hover:bg-orange-500 transition cursor-pointer"
                >
                  <ShoppingCart className="h-3.5 w-3.5" />
                  Add to Cart
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openQuoteModal({ productId: product.id, productName: product.name })
                  }
                  className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs font-semibold text-[#152c4e] hover:border-orange-500 hover:text-orange-600 transition cursor-pointer"
                  title="Request Bulk / Custom Quote"
                >
                  Quote
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() =>
                  openQuoteModal({ productId: product.id, productName: product.name })
                }
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-orange-500 px-3 py-2 text-xs font-bold text-white hover:bg-orange-600 transition cursor-pointer"
              >
                <MessageSquareQuote className="h-3.5 w-3.5" />
                Request Best Price
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
