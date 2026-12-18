"use client";

import React from "react";
import Link from "next/link";
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, ShieldCheck, Lock } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { formatExactINR } from "@/lib/format";

export default function CartPage() {
  const { user, authLoading, cart, cartTotal, updateCartQty, removeFromCart } = useStore();
  const gst = Math.round(cartTotal * 0.18 * 100) / 100;
  const total = cartTotal + gst;

  if (!authLoading && !user) {
    return (
      <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 py-14">
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center max-w-lg mx-auto shadow-xs">
          <Lock className="mx-auto h-12 w-12 text-orange-500" />
          <h1 className="mt-3 text-xl font-extrabold text-[#152c4e]">Sign In Required</h1>
          <p className="mt-1 text-sm text-slate-500">
            Please sign in to view your machinery cart and proceed to Razorpay checkout.
          </p>
          <Link
            href="/login?next=/cart"
            className="mt-5 inline-block rounded-lg bg-orange-500 px-6 py-2.5 text-sm font-bold text-white hover:bg-orange-600"
          >
            Sign In to Continue
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 py-10">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#152c4e] mb-6">
        Shopping Cart
      </h1>

      {cart.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <ShoppingBag className="mx-auto h-14 w-14 text-slate-300" />
          <h2 className="mt-3 text-lg font-bold text-[#152c4e]">Your cart is empty</h2>
          <p className="mt-1 text-sm text-slate-500">
            Browse our industrial packaging machinery and add items to proceed to Razorpay checkout.
          </p>
          <Link
            href="/products"
            className="mt-5 inline-block rounded-lg bg-orange-500 px-6 py-2.5 text-sm font-bold text-white"
          >
            Explore Machines
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-4">
            {cart.map((item) => (
              <div
                key={item.productId}
                className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
              >
                <img
                  src={item.primaryImage}
                  alt={item.name}
                  className="h-24 w-24 rounded-lg object-contain border border-slate-100 p-1 bg-white shrink-0"
                />
                <div className="flex-1">
                  <Link
                    href={`/products/${item.slug}`}
                    className="text-base font-bold text-[#152c4e] hover:text-orange-600"
                  >
                    {item.name}
                  </Link>
                  <p className="text-sm font-bold text-orange-600 mt-1">
                    {formatExactINR(item.price)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 sm:gap-4">
                  <div className="inline-flex items-center rounded-lg border border-slate-300">
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.productId, item.quantity - 1)}
                      className="px-2.5 py-1.5 hover:bg-slate-100 cursor-pointer"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="px-3 text-sm font-bold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.productId, item.quantity + 1)}
                      className="px-2.5 py-1.5 hover:bg-slate-100 cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="w-28 text-right font-extrabold text-[#152c4e]">
                    {formatExactINR(item.price * item.quantity)}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.productId)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
              <h2 className="text-lg font-extrabold text-[#152c4e]">Order Summary</h2>
              <div className="space-y-2 text-sm border-b border-slate-100 pb-4">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>{formatExactINR(cartTotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>GST (18%)</span>
                  <span>{formatExactINR(gst)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Shipping</span>
                  <span className="text-emerald-600 font-semibold">Calculated / Free</span>
                </div>
              </div>
              <div className="flex justify-between text-lg font-extrabold text-[#152c4e]">
                <span>Total Payable</span>
                <span>{formatExactINR(total)}</span>
              </div>
              <Link
                href="/checkout"
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-500 py-3 text-sm font-bold text-white hover:bg-orange-600 transition"
              >
                Proceed to Razorpay Checkout <ArrowRight className="h-4 w-4" />
              </Link>
              <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Secured by Razorpay (UPI, Cards, NetBanking)
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
