"use client";

import React, { useState } from "react";
import { X, Send, CheckCircle2 } from "lucide-react";
import { useStore } from "./StoreProvider";

function QuoteModalBody({
  productId,
  productName,
}: {
  productId?: string;
  productName?: string;
}) {
  const { closeQuoteModal, user, showToast } = useStore();
  const [customerName, setCustomerName] = useState(user?.fullName || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [email, setEmail] = useState(user?.email || "");
  const [companyName, setCompanyName] = useState(user?.companyName || "");
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState(
    productName
      ? `Please send your best quotation & delivery timeline for: ${productName}.`
      : ""
  );
  const [submitting, setSubmitting] = useState(false);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: productId || null,
          productName: productName || "General Machinery Inquiry",
          customerName,
          phone,
          email,
          companyName,
          quantity,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit quote request.");
      } else {
        setSubmittedCode(data.quote?.quoteNumber || "RFQ-SENT");
        showToast("Quote request submitted! Our team will contact you shortly.");
      }
    } catch {
      setError("Network error while sending quote request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="no-print fixed inset-0 z-[90] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between bg-[#152c4e] px-6 py-4 text-white">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-orange-400">
              Get Best Factory Price
            </p>
            <h3 className="text-lg font-bold">Request a Quote (RFQ)</h3>
          </div>
          <button
            onClick={closeQuoteModal}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submittedCode ? (
          <div className="p-8 text-center">
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
            <h4 className="mt-4 text-xl font-bold text-[#152c4e]">
              Quotation Request Received!
            </h4>
            <p className="mt-2 text-sm text-slate-600">
              Reference ID: <span className="font-mono font-bold text-orange-600">{submittedCode}</span>
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Our Vasai engineering & sales team will call or email you with pricing and technical brochures.
            </p>
            <button
              onClick={closeQuoteModal}
              className="mt-6 rounded-lg bg-[#152c4e] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0e1e38]"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {productName && (
              <div className="rounded-lg bg-orange-50 border border-orange-200 px-3.5 py-2.5 text-sm text-[#152c4e]">
                <span className="font-semibold">Machine:</span> {productName}
              </div>
            )}

            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Your Name *
                </label>
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone / WhatsApp *
                </label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Company Name
                </label>
                <input
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Optional"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Required Quantity (Units)
              </label>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                className="w-32 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Requirement / Application Details *
              </label>
              <textarea
                required
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us your product type, pouch/bottle size, output speed, or delivery city..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 py-3 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-60 transition cursor-pointer"
            >
              <Send className="h-4 w-4" />
              {submitting ? "Submitting Request..." : "Submit Quote Request"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export function QuoteModal() {
  const { quoteTarget } = useStore();
  if (!quoteTarget) return null;
  return (
    <QuoteModalBody
      key={`${quoteTarget.productId || "general"}-${quoteTarget.productName || ""}`}
      productId={quoteTarget.productId}
      productName={quoteTarget.productName}
    />
  );
}
