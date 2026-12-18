"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Printer, CheckCircle2, ArrowLeft } from "lucide-react";
import { formatExactINR } from "@/lib/format";

interface OrderDetail {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  companyName: string | null;
  gstin: string | null;
  shippingAddress: string;
  city: string;
  state: string;
  pincode: string;
  subtotal: number;
  gstAmount: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  createdAt: string;
  items: {
    id: string;
    productName: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }[];
}

export default function OrderInvoicePage() {
  const params = useParams<{ id: string }>();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!params?.id) return;
    fetch(`/api/orders/${params.id}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => setOrder(data?.order || null))
      .finally(() => setLoading(false));
  }, [params?.id]);

  if (loading) {
    return <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 py-16 text-center text-slate-500">Loading invoice...</div>;
  }

  if (!order) {
    return (
      <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 py-16 text-center">
        <p className="text-lg font-bold text-[#152c4e]">Order not found or unauthorized.</p>
        <Link href="/account" className="mt-4 inline-block text-sm font-bold text-orange-600">
          ← Back to Account
        </Link>
      </div>
    );
  }

  const steps = ["PENDING", "PAID", "PROCESSING", "SHIPPED", "DELIVERED"];
  const activeStep = steps.indexOf(order.status);

  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 py-8 space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/account"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#152c4e] hover:text-orange-600"
        >
          <ArrowLeft className="h-4 w-4" /> Back to My Orders
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg bg-[#152c4e] px-4 py-2 text-xs font-bold text-white hover:bg-orange-500 cursor-pointer"
        >
          <Printer className="h-4 w-4" /> Print / Save PDF Invoice
        </button>
      </div>

      {/* Order Tracking Progress */}
      <div className="no-print rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm mb-4">
          <CheckCircle2 className="h-5 w-5" />
          <span>Order Status: {order.status} (Payment: {order.paymentStatus})</span>
        </div>
        <div className="grid grid-cols-5 gap-2 text-center text-[11px] font-bold">
          {steps.map((s, idx) => (
            <div key={s} className="space-y-1.5">
              <div
                className={`h-2 rounded-full ${
                  idx <= activeStep ? "bg-orange-500" : "bg-slate-200"
                }`}
              />
              <span className={idx <= activeStep ? "text-[#152c4e]" : "text-slate-400"}>{s}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Printable Tax Invoice */}
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <h1 className="text-2xl font-extrabold text-[#152c4e]">PACKPERFECT AUTOMATION</h1>
            <p className="text-xs text-slate-600 mt-1 max-w-sm">
              U 8, Gala no. 6, Ed Estate, Sagpada, Near Bhajanlal Dairy, Vasai - East, Dist - Palghar,
              Maharashtra - 401208
            </p>
            <p className="text-xs text-slate-600 mt-0.5">
              Phone: +91 9172856677 | Email: salepackperfect@gmail.com
            </p>
          </div>
          <div className="sm:text-right">
            <span className="inline-block rounded bg-orange-500 px-2.5 py-1 text-xs font-bold text-white uppercase">
              Tax Invoice
            </span>
            <p className="mt-2 font-mono text-sm font-bold text-[#152c4e]">{order.orderNumber}</p>
            <p className="text-xs text-slate-500">
              Date: {new Date(order.createdAt).toLocaleDateString("en-IN")}
            </p>
            {order.razorpayPaymentId && (
              <p className="text-[11px] font-mono text-slate-500 mt-1">
                Razorpay ID: {order.razorpayPaymentId}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
          <div>
            <p className="font-bold uppercase tracking-wider text-slate-400 mb-1">Billed & Shipped To</p>
            <p className="text-sm font-bold text-[#152c4e]">{order.customerName}</p>
            {order.companyName && <p className="font-semibold">{order.companyName}</p>}
            {order.gstin && <p className="font-mono">GSTIN: {order.gstin}</p>}
            <p className="text-slate-600 mt-1">
              {order.shippingAddress}, {order.city}, {order.state} - {order.pincode}
            </p>
            <p className="text-slate-600">Phone: {order.customerPhone}</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-slate-200">
            <thead className="bg-slate-50 text-xs uppercase text-slate-600">
              <tr>
                <th className="p-3 text-left border-b">Machinery Description</th>
                <th className="p-3 text-right border-b">Unit Price</th>
                <th className="p-3 text-center border-b">Qty</th>
                <th className="p-3 text-right border-b">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {order.items.map((it) => (
                <tr key={it.id}>
                  <td className="p-3 font-medium text-[#152c4e]">{it.productName}</td>
                  <td className="p-3 text-right">{formatExactINR(it.unitPrice)}</td>
                  <td className="p-3 text-center">{it.quantity}</td>
                  <td className="p-3 text-right font-semibold">{formatExactINR(it.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end">
          <div className="w-full sm:w-72 space-y-1.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Taxable Subtotal</span>
              <span>{formatExactINR(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>GST (18%)</span>
              <span>{formatExactINR(order.gstAmount)}</span>
            </div>
            <div className="flex justify-between text-base font-extrabold text-[#152c4e] border-t border-slate-200 pt-2">
              <span>Grand Total</span>
              <span>{formatExactINR(order.totalAmount)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
