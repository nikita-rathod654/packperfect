"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, Lock } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { ProductCard } from "@/components/ProductCard";
import type { ProductDTO } from "@/types/store";

export default function WishlistPage() {
  const { user, authLoading, wishlistIds } = useStore();
  const [items, setItems] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    if (!user) return;
    Promise.resolve()
      .then(() => {
        if (active) setLoading(true);
        return fetch("/api/wishlist", { cache: "no-store" });
      })
      .then((r) => r.json())
      .then((data) => {
        if (active) setItems((data.items || []).map((w: { product: ProductDTO }) => w.product));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, wishlistIds]);

  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 py-8">
      <div className="border-b border-slate-200 pb-5 mb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-orange-600">
          Saved Machinery
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#152c4e] flex items-center gap-2.5">
          <Heart className="h-7 w-7 text-orange-500" />
          My Wishlist
        </h1>
      </div>

      {authLoading || loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-slate-500">
          Loading wishlist...
        </div>
      ) : !user ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center max-w-lg mx-auto">
          <Lock className="mx-auto h-12 w-12 text-slate-300" />
          <h2 className="mt-3 text-lg font-bold text-[#152c4e]">Sign in to view your Wishlist</h2>
          <p className="mt-1 text-sm text-slate-500">
            Save packaging machines to your customer account and revisit them anytime.
          </p>
          <Link
            href="/login?next=/wishlist"
            className="mt-5 inline-block rounded-lg bg-[#152c4e] px-6 py-2.5 text-sm font-bold text-white hover:bg-orange-500 transition"
          >
            Login / Register
          </Link>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <Heart className="mx-auto h-12 w-12 text-slate-300" />
          <h2 className="mt-3 text-lg font-bold text-[#152c4e]">Your wishlist is empty</h2>
          <p className="mt-1 text-sm text-slate-500">
            Explore our packaging machinery catalog and tap the heart icon to save machines.
          </p>
          <Link
            href="/products"
            className="mt-5 inline-block rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-bold text-white"
          >
            Browse Machines
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
