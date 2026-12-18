"use client";

import React, { useEffect, useState } from "react";
import Script from "next/script";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CreditCard, Lock, ShieldCheck, AlertCircle } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { formatExactINR } from "@/lib/format";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

export default function CheckoutPage() {
  const router = useRouter();
  const { user, authLoading, cart, cartTotal, clearCart, showToast } = useStore();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [gstin, setGstin] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("Maharashtra");
  const [pincode, setPincode] = useState("");
  const [notes, setNotes] = useState("");

  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [sandboxModal, setSandboxModal] = useState<{
    orderId: string;
    orderNumber: string;
    razorpayOrderId: string;
    amountPaise: number;
  } | null>(null);

  useEffect(() => {
    if (!user) return;
    Promise.resolve().then(() => {
      setCustomerName((v) => v || user.fullName || "");
      setCustomerPhone((v) => v || user.phone || "");
      setCustomerEmail((v) => v || user.email || "");
      setCompanyName((v) => v || user.companyName || "");
      setGstin((v) => v || user.gstin || "");
      setShippingAddress((v) => v || user.address || "");
    });
  }, [user]);

  const gst = Math.round(cartTotal * 0.18 * 100) / 100;
  const grandTotal = Math.round((cartTotal + gst) * 100) / 100;

  async function verifyAndFinish(payload: {
    orderId: string;
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) {
    const verifyRes = await fetch("/api/razorpay/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const verifyData = await verifyRes.json();
    if (!verifyRes.ok) {
      setError(verifyData.error || "Payment verification failed.");
      setProcessing(false);
      return;
    }
    clearCart();
    showToast(`Order ${verifyData.orderNumber} paid successfully!`);
    router.push(`/orders/${verifyData.orderId}`);
  }

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (cart.length === 0) return;
    setError("");
    setProcessing(true);

    try {
      const res = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((c) => ({ productId: c.productId, quantity: c.quantity })),
          customerName,
          customerPhone,
          customerEmail,
          companyName,
          gstin,
          shippingAddress,
          city,
          state: stateName,
          pincode,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to initialize Razorpay order.");
        setProcessing(false);
        return;
      }

      if (data.mode === "SANDBOX_DEMO" || !window.Razorpay) {
        setSandboxModal({
          orderId: data.orderId,
          orderNumber: data.orderNumber,
          razorpayOrderId: data.razorpayOrderId,
          amountPaise: data.amount,
        });
        setProcessing(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: data.razorpayKeyId,
        amount: data.amount,
        currency: data.currency,
        name: "Packperfect Automation",
        description: `Order ${data.orderNumber}`,
        order_id: data.razorpayOrderId,
        prefill: {
          name: customerName,
          email: customerEmail,
          contact: customerPhone,
        },
        theme: { color: "#152c4e" },
        handler: async function (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) {
          await verifyAndFinish({
            orderId: data.orderId,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });
        },
        modal: {
          ondismiss: function () {
            setProcessing(false);
          },
        },
      });
      rzp.open();
    } catch {
      setError("Network error initializing Razorpay checkout.");
      setProcessing(false);
    }
  }

  if (!authLoading && !user) {
    return (
      <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 py-16 text-center">
        <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-10 shadow-xs">
          <h1 className="text-xl font-extrabold text-[#152c4e]">Sign In Required for Checkout</h1>
          <p className="mt-2 text-sm text-slate-500">
            Please sign in to your Customer or Admin account to complete your machinery order.
          </p>
          <Link
            href="/login?next=/checkout"
            className="mt-5 inline-block rounded-lg bg-orange-500 px-6 py-2.5 text-sm font-bold text-white"
          >
            Sign In to Checkout
          </Link>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 py-16 text-center">
        <h1 className="text-2xl font-extrabold text-[#152c4e]">No items in cart</h1>
        <Link
          href="/products"
          className="mt-4 inline-block rounded-lg bg-orange-500 px-6 py-2.5 text-sm font-bold text-white"
        >
          Browse Machinery
        </Link>
      </div>
    );
  }

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />

      <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 py-10">
        <div className="mb-6 flex items-center justify-between border-b border-slate-200 pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-orange-600">
              Razorpay Secure Gateway
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#152c4e]">
              Machinery Checkout
            </h1>
          </div>
          {!user && (
            <Link
              href="/login"
              className="text-xs font-bold text-orange-600 hover:underline"
            >
              Already have an account? Login →
            </Link>
          )}
        </div>

        <form onSubmit={handleCheckout} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
            <h2 className="text-lg font-extrabold text-[#152c4e]">
              Shipping & GST Billing Details
            </h2>

            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-700 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Contact Name *
                </label>
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Phone Number *
                </label>
                <input
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Company Name
                </label>
                <input
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                GSTIN (Optional for Tax Credit Invoice)
              </label>
              <input
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
                placeholder="e.g. 27AABCU9603R1ZM"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Factory / Delivery Address *
              </label>
              <textarea
                required
                rows={3}
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">City *</label>
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">State *</label>
                <input
                  required
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Pincode *</label>
                <input
                  required
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Dispatch / Technical Notes
              </label>
              <input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Voltage preference, transport instruction, etc."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
              <h2 className="text-lg font-extrabold text-[#152c4e]">Payment Summary</h2>
              <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
                {cart.map((item) => (
                  <div key={item.productId} className="py-2.5 flex justify-between gap-3 text-sm">
                    <span className="text-slate-700">
                      {item.name} × <strong>{item.quantity}</strong>
                    </span>
                    <span className="font-bold text-[#152c4e] shrink-0">
                      {formatExactINR(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="space-y-1.5 text-sm border-t border-slate-200 pt-3">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>{formatExactINR(cartTotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>GST (18%)</span>
                  <span>{formatExactINR(gst)}</span>
                </div>
                <div className="flex justify-between text-lg font-extrabold text-[#152c4e] pt-1">
                  <span>Total Payable</span>
                  <span>{formatExactINR(grandTotal)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={processing}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-500 py-3.5 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-60 transition cursor-pointer"
              >
                <CreditCard className="h-4 w-4" />
                {processing ? "Connecting to Razorpay..." : `Pay ${formatExactINR(grandTotal)} with Razorpay`}
              </button>

              <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
                <Lock className="h-3.5 w-3.5 text-emerald-600" />
                HMAC-SHA256 verified Razorpay transaction
              </p>
            </div>
          </div>
        </form>
      </div>

      {/* Built-in Razorpay Sandbox Simulator when placeholder keys are in .env */}
      {sandboxModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/70 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl overflow-hidden border border-slate-200">
            <div className="bg-[#152c4e] p-5 text-white">
              <div className="flex items-center gap-2 text-orange-400 text-xs font-bold uppercase">
                <ShieldCheck className="h-4 w-4" />
                Razorpay Sandbox Mode
              </div>
              <h3 className="text-lg font-extrabold mt-1">Packperfect Automation</h3>
              <p className="text-xs text-slate-300">
                Order {sandboxModal.orderNumber} | {formatExactINR(sandboxModal.amountPaise / 100)}
              </p>
            </div>
            <div className="p-6 space-y-4 text-sm text-slate-600">
              <p>
                Real Razorpay Checkout opens automatically once you add your{" "}
                <code>NEXT_PUBLIC_RAZORPAY_KEY_ID</code> and <code>RAZORPAY_KEY_SECRET</code> in{" "}
                <code>.env</code>.
              </p>
              <p className="text-xs bg-amber-50 border border-amber-200 rounded-lg p-3 text-amber-900">
                Since placeholder keys are currently active, you can simulate a verified Razorpay
                payment right now to test the full MySQL order & GST invoice flow.
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setSandboxModal(null)}
                  className="flex-1 rounded-lg border border-slate-300 py-2.5 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() =>
                    verifyAndFinish({
                      orderId: sandboxModal.orderId,
                      razorpay_order_id: sandboxModal.razorpayOrderId,
                      razorpay_payment_id: `pay_demo_${Date.now().toString().slice(-8)}`,
                      razorpay_signature: "demo_verified_signature",
                    })
                  }
                  className="flex-1 rounded-lg bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  Complete Test Payment →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
