"use client";

import React, { useState } from "react";
import {
  ShoppingCart,
  Heart,
  Scale,
  MessageSquareQuote,
  CheckCircle2,
  ShieldCheck,
  Truck,
  Wrench,
  Minus,
  Plus,
} from "lucide-react";
import { useStore } from "./StoreProvider";
import { formatINR } from "@/lib/format";
import type { ProductDTO } from "@/types/store";

export function ProductDetailClient({ product }: { product: ProductDTO }) {
  const { addToCart, wishlistIds, toggleWishlist, compareIds, toggleCompare, openQuoteModal } =
    useStore();
  const [selectedImage, setSelectedImage] = useState(
    product.images[0]?.url || product.primaryImage
  );
  const [qty, setQty] = useState(1);

  const isWishlisted = wishlistIds.includes(product.id);
  const isCompared = compareIds.includes(product.id);
  const hasPrice = product.price > 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 shadow-xs">
      {/* Left Image Gallery */}
      <div className="lg:col-span-5 space-y-4">
        <div className="aspect-square rounded-xl border border-slate-200 bg-white p-6 flex items-center justify-center overflow-hidden">
          <img
            src={selectedImage}
            alt={product.name}
            className="h-full w-full object-contain"
          />
        </div>
        {product.images.length > 1 && (
          <div className="grid grid-cols-5 gap-2">
            {product.images.map((img, i) => (
              <button
                key={`${img.url}-${i}`}
                type="button"
                onClick={() => setSelectedImage(img.url)}
                className={`aspect-square rounded-lg border p-1.5 bg-white cursor-pointer ${
                  selectedImage === img.url
                    ? "border-orange-500 ring-2 ring-orange-200"
                    : "border-slate-200 hover:border-slate-400"
                }`}
              >
                <img
                  src={img.url}
                  alt={img.alt || product.name}
                  className="h-full w-full object-contain"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right Details */}
      <div className="lg:col-span-7 flex flex-col">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          {product.categories.map((c) => (
            <span
              key={c.id}
              className="rounded-full bg-orange-50 border border-orange-200 px-3 py-0.5 text-xs font-bold text-orange-700"
            >
              {c.name}
            </span>
          ))}
          {product.sku && (
            <span className="rounded-full bg-slate-100 px-3 py-0.5 text-xs font-mono text-slate-600">
              SKU: {product.sku}
            </span>
          )}
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#152c4e]">{product.name}</h1>

        <div className="mt-4 flex flex-wrap items-baseline gap-3 border-y border-slate-100 py-4">
          <span className="text-3xl font-extrabold text-[#152c4e]">
            {formatINR(product.price)}
          </span>
          {product.comparePrice && product.comparePrice > product.price && (
            <span className="text-lg text-slate-400 line-through">
              {formatINR(product.comparePrice)}
            </span>
          )}
          <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            {product.inStock ? `In Stock (${product.stock} units)` : "Made to Order"}
          </span>
        </div>

        {/* Rich HTML Description from Packperfect */}
        <div
          className="prose prose-sm max-w-none text-slate-700 mt-5 leading-relaxed"
          dangerouslySetInnerHTML={{ __html: product.description }}
        />

        {/* Quantity & Actions */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {hasPrice && (
            <>
              <div className="inline-flex items-center rounded-lg border border-slate-300 bg-slate-50">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-3 py-2.5 text-slate-700 hover:bg-slate-200 rounded-l-lg cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="px-4 text-sm font-bold text-[#152c4e]">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="px-3 py-2.5 text-slate-700 hover:bg-slate-200 rounded-r-lg cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  addToCart(
                    {
                      productId: product.id,
                      slug: product.slug,
                      name: product.name,
                      price: product.price,
                      primaryImage: product.primaryImage,
                      sku: product.sku,
                    },
                    qty
                  )
                }
                className="flex flex-1 min-w-[180px] items-center justify-center gap-2 rounded-lg bg-[#152c4e] px-6 py-3 text-sm font-bold text-white hover:bg-orange-500 transition cursor-pointer"
              >
                <ShoppingCart className="h-4 w-4" />
                Add to Cart (Razorpay Ready)
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() =>
              openQuoteModal({ productId: product.id, productName: product.name })
            }
            className={`flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-bold transition cursor-pointer ${
              hasPrice
                ? "border border-orange-500 text-orange-600 hover:bg-orange-50"
                : "flex-1 bg-orange-500 text-white hover:bg-orange-600"
            }`}
          >
            <MessageSquareQuote className="h-4 w-4" />
            {hasPrice ? "Request Bulk Quote" : "Get Best Price / Request Quote"}
          </button>

          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            className={`rounded-lg border p-3 transition cursor-pointer ${
              isWishlisted
                ? "bg-orange-500 border-orange-500 text-white"
                : "border-slate-300 text-slate-600 hover:border-orange-400 hover:text-orange-500"
            }`}
            title="Wishlist"
          >
            <Heart className={`h-4 w-4 ${isWishlisted ? "fill-white" : ""}`} />
          </button>

          <button
            type="button"
            onClick={() => toggleCompare(product.id)}
            className={`rounded-lg border p-3 transition cursor-pointer ${
              isCompared
                ? "bg-[#152c4e] border-[#152c4e] text-white"
                : "border-slate-300 text-slate-600 hover:border-[#152c4e]"
            }`}
            title="Compare Machine"
          >
            <Scale className="h-4 w-4" />
          </button>
        </div>

        {/* Technical Specifications */}
        {Object.keys(product.specifications).length > 0 && (
          <div className="mt-8">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#152c4e] mb-3">
              Technical Specifications
            </h2>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-sm">
                <tbody className="divide-y divide-slate-200">
                  {Object.entries(product.specifications).map(([key, val]) => (
                    <tr key={key} className="even:bg-slate-50">
                      <td className="px-4 py-2.5 font-semibold text-[#152c4e] w-1/3">{key}</td>
                      <td className="px-4 py-2.5 text-slate-600">{String(val)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Service Guarantees */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-2 text-slate-600">
            <ShieldCheck className="h-4 w-4 text-orange-500 shrink-0" />
            <span>1-Year Warranty</span>
          </div>
          <div className="flex items-center gap-2 text-slate-600">
            <Wrench className="h-4 w-4 text-orange-500 shrink-0" />
            <span>Pan-India Installation</span>
          </div>
          <div className="flex items-center gap-2 text-slate-600">
            <Truck className="h-4 w-4 text-orange-500 shrink-0" />
            <span>Safe Wooden Crate Dispatch</span>
          </div>
        </div>
      </div>
    </div>
  );
}
