"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FileText, Send } from "lucide-react";
import { formatExactINR } from "@/lib/format";

export interface AdminOrderRow {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  companyName: string | null;
  gstin: string | null;
  city: string;
  state: string;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  razorpayPaymentId: string | null;
  createdAt: string;
  items: { id: string; productName: string; quantity: number }[];
}

export interface AdminQuoteRow {
  id: string;
  quoteNumber: string;
  productName: string | null;
  customerName: string;
  phone: string;
  email: string | null;
  companyName: string | null;
  quantity: number;
  message: string;
  status: string;
  quotedPrice: number | null;
  adminResponse: string | null;
  createdAt: string;
}

export function AdminOrdersPanel({
  orders,
  onRefresh,
  notify,
}: {
  orders: AdminOrderRow[];
  onRefresh: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  async function updateOrderStatus(id: string, status: string, paymentStatus?: string) {
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status, paymentStatus }),
    });
    if (res.ok) {
      notify("Order status updated");
      await onRefresh();
    }
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
      <table className="w-full min-w-[820px] text-xs">
        <thead className="bg-slate-50 border-b text-slate-600 uppercase">
          <tr>
            <th className="p-3 text-left">Order #</th>
            <th className="p-3 text-left">Buyer & GSTIN</th>
            <th className="p-3 text-left">Items</th>
            <th className="p-3 text-right">Amount</th>
            <th className="p-3 text-left">Razorpay ID</th>
            <th className="p-3 text-left">Status</th>
            <th className="p-3 text-right">Invoice</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {orders.length === 0 ? (
            <tr>
              <td colSpan={7} className="p-8 text-center text-slate-500">
                No orders yet.
              </td>
            </tr>
          ) : (
            orders.map((o) => (
              <tr key={o.id} className="hover:bg-slate-50/70">
                <td className="p-3 font-mono font-bold text-[#152c4e]">
                  {o.orderNumber}
                  <div className="text-[10px] font-sans font-normal text-slate-400">
                    {new Date(o.createdAt).toLocaleDateString("en-IN")}
                  </div>
                </td>
                <td className="p-3">
                  <div className="font-bold text-[#152c4e]">{o.customerName}</div>
                  <div className="text-slate-500">
                    {o.customerPhone} • {o.city}, {o.state}
                  </div>
                  {o.gstin && <div className="font-mono text-[10px]">GSTIN: {o.gstin}</div>}
                </td>
                <td className="p-3 text-slate-600">
                  {o.items.map((it) => `${it.productName} (×${it.quantity})`).join(", ")}
                </td>
                <td className="p-3 text-right font-extrabold text-[#152c4e]">
                  {formatExactINR(o.totalAmount)}
                  <div
                    className={`text-[10px] font-bold ${
                      o.paymentStatus === "PAID" ? "text-emerald-600" : "text-amber-600"
                    }`}
                  >
                    {o.paymentStatus}
                  </div>
                </td>
                <td className="p-3 font-mono text-[11px] text-slate-500">
                  {o.razorpayPaymentId || "-"}
                </td>
                <td className="p-3">
                  <select
                    value={o.status}
                    onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                    className="rounded border border-slate-300 px-2 py-1 font-semibold text-[#152c4e]"
                  >
                    {["PENDING", "PAID", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"].map(
                      (s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      )
                    )}
                  </select>
                </td>
                <td className="p-3 text-right">
                  <Link
                    href={`/orders/${o.id}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 rounded bg-[#152c4e] px-2.5 py-1.5 font-bold text-white hover:bg-orange-500"
                  >
                    <FileText className="h-3.5 w-3.5" /> PDF
                  </Link>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export function AdminQuotesPanel({
  quotes,
  onRefresh,
  notify,
}: {
  quotes: AdminQuoteRow[];
  onRefresh: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const [replyMap, setReplyMap] = useState<
    Record<string, { status: string; quotedPrice: string; adminResponse: string }>
  >({});

  async function saveQuote(q: AdminQuoteRow) {
    const draft = replyMap[q.id] || {
      status: q.status,
      quotedPrice: q.quotedPrice !== null ? String(q.quotedPrice) : "",
      adminResponse: q.adminResponse || "",
    };
    const res = await fetch("/api/admin/quotes", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: q.id,
        status: draft.status,
        quotedPrice: draft.quotedPrice ? Number(draft.quotedPrice) : null,
        adminResponse: draft.adminResponse,
      }),
    });
    if (res.ok) {
      notify(`Updated quote ${q.quoteNumber}`);
      await onRefresh();
    }
  }

  return (
    <div className="space-y-4">
      {quotes.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No quote requests or inquiries received yet.
        </div>
      ) : (
        quotes.map((q) => {
          const draft = replyMap[q.id] || {
            status: q.status,
            quotedPrice: q.quotedPrice !== null ? String(q.quotedPrice) : "",
            adminResponse: q.adminResponse || "",
          };
          return (
            <div
              key={q.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                <div>
                  <span className="font-mono text-xs font-extrabold text-orange-600">
                    {q.quoteNumber}
                  </span>
                  <span className="ml-3 text-sm font-bold text-[#152c4e]">
                    {q.productName || "General Inquiry"} (Qty: {q.quantity})
                  </span>
                </div>
                <span className="text-xs text-slate-500">
                  {new Date(q.createdAt).toLocaleString("en-IN")}
                </span>
              </div>
              <div className="text-xs text-slate-600">
                <strong>Customer:</strong> {q.customerName} ({q.phone})
                {q.email ? ` • ${q.email}` : ""}
                {q.companyName ? ` • ${q.companyName}` : ""}
              </div>
              <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-700">{q.message}</p>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                <div className="md:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Status</label>
                  <select
                    value={draft.status}
                    onChange={(e) =>
                      setReplyMap((p) => ({
                        ...p,
                        [q.id]: { ...draft, status: e.target.value },
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs font-semibold"
                  >
                    {["NEW", "REVIEWED", "QUOTED", "CLOSED"].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-3">
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Quoted Price (₹)
                  </label>
                  <input
                    type="number"
                    value={draft.quotedPrice}
                    onChange={(e) =>
                      setReplyMap((p) => ({
                        ...p,
                        [q.id]: { ...draft, quotedPrice: e.target.value },
                      }))
                    }
                    placeholder="e.g. 125000"
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs"
                  />
                </div>
                <div className="md:col-span-5">
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Sales Response Note
                  </label>
                  <input
                    value={draft.adminResponse}
                    onChange={(e) =>
                      setReplyMap((p) => ({
                        ...p,
                        [q.id]: { ...draft, adminResponse: e.target.value },
                      }))
                    }
                    placeholder="Delivery timeline, GST terms..."
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs"
                  />
                </div>
                <div className="md:col-span-2">
                  <button
                    type="button"
                    onClick={() => saveQuote(q)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#152c4e] py-2 text-xs font-bold text-white hover:bg-orange-500 cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" /> Save Reply
                  </button>
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
