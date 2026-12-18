"use client";

import React from "react";
import Link from "next/link";
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from "lucide-react";
import { useStore } from "./StoreProvider";
import { formatExactINR } from "@/lib/format";

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, cartTotal, updateCartQty, removeFromCart } = useStore();

  if (!cartOpen) return null;

  const gst = Math.round(cartTotal * 0.18 * 100) / 100;
  const grandTotal = cartTotal + gst;

  return (
    <div className="no-print fixed inset-0 z-[85] flex justify-end bg-slate-900/50 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-[#152c4e] px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-orange-400" />
            <h3 className="font-bold text-base">Your Machinery Cart</h3>
          </div>
          <button
            onClick={() => setCartOpen(false)}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="py-16 text-center">
              <ShoppingBag className="mx-auto h-12 w-12 text-slate-300" />
              <p className="mt-3 font-semibold text-slate-700">Your cart is empty</p>
              <p className="mt-1 text-sm text-slate-500">
                Browse our industrial packaging machines and add items to pay securely via Razorpay.
              </p>
              <Link
                href="/products"
                onClick={() => setCartOpen(false)}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
              >
                Browse Machines
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.productId}
                className="flex gap-3.5 rounded-xl border border-slate-200 p-3 bg-slate-50/50"
              >
                <img
                  src={item.primaryImage}
                  alt={item.name}
                  className="h-20 w-20 rounded-lg object-contain bg-white border border-slate-100 p-1 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={() => setCartOpen(false)}
                    className="block text-sm font-bold text-[#152c4e] hover:text-orange-600 line-clamp-2"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-1 text-sm font-bold text-orange-600">
                    {formatExactINR(item.price)}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white">
                      <button
                        onClick={() => updateCartQty(item.productId, item.quantity - 1)}
                        className="px-2 py-1 text-slate-600 hover:bg-slate-100"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="px-3 text-xs font-bold">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQty(item.productId, item.quantity + 1)}
                        className="px-2 py-1 text-slate-600 hover:bg-slate-100"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.productId)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-slate-200 bg-slate-50 p-5 space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatExactINR(cartTotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Estimated GST (18%)</span>
                <span>{formatExactINR(gst)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#152c4e] pt-1 border-t border-slate-200">
                <span>Total Payable</span>
                <span>{formatExactINR(grandTotal)}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/cart"
                onClick={() => setCartOpen(false)}
                className="flex items-center justify-center rounded-lg border border-[#152c4e] px-4 py-2.5 text-sm font-bold text-[#152c4e] hover:bg-slate-100"
              >
                View Cart
              </Link>
              <Link
                href="/checkout"
                onClick={() => setCartOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-orange-600"
              >
                Pay via Razorpay
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
