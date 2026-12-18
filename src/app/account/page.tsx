"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  Package,
  MessageSquareQuote,
  Heart,
  LogOut,
  FileText,
  Save,
  KeyRound,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { formatExactINR } from "@/lib/format";

interface OrderRecord {
  id: string;
  orderNumber: string;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  razorpayPaymentId: string | null;
  createdAt: string;
  items: { id: string; productName: string; quantity: number; lineTotal: number }[];
}

interface QuoteRecord {
  id: string;
  quoteNumber: string;
  productName: string | null;
  quantity: number;
  status: string;
  quotedPrice: number | null;
  adminResponse: string | null;
  createdAt: string;
}

export default function AccountPage() {
  const router = useRouter();
  const { user, authLoading, refreshUser, showToast } = useStore();
  const [tab, setTab] = useState<"orders" | "quotes" | "profile">("orders");
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [quotes, setQuotes] = useState<QuoteRecord[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  const [usernameInput, setUsernameInput] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [gstin, setGstin] = useState("");
  const [address, setAddress] = useState("");
  const [saving, setSaving] = useState(false);
  const [profileError, setProfileError] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }

    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      setUsernameInput(user.username || "");
      setFullName(user.fullName || "");
      setPhone(user.phone || "");
      setEmail(user.email || "");
      setCompanyName(user.companyName || "");
      setGstin(user.gstin || "");
      setAddress(user.address || "");
      setLoadingData(true);
    });

    Promise.all([
      fetch("/api/orders", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/quotes", { cache: "no-store" }).then((r) => r.json()),
    ])
      .then(([ordData, qData]) => {
        if (!active) return;
        setOrders(ordData.orders || []);
        setQuotes(qData.quotes || []);
      })
      .finally(() => {
        if (active) setLoadingData(false);
      });
    return () => {
      active = false;
    };
  }, [user, authLoading, router]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    await refreshUser();
    router.push("/");
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setProfileError("");
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: usernameInput,
          fullName,
          phone,
          email,
          companyName,
          gstin,
          address,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setProfileError(data.error || "Failed to update profile.");
      } else {
        await refreshUser();
        showToast("Profile & username updated!");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordError("");
    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }
    setSavingPassword(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPasswordError(data.error || "Failed to update password.");
      } else {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        showToast("Password changed successfully!");
      }
    } finally {
      setSavingPassword(false);
    }
  }

  if (authLoading || !user) {
    return (
      <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 py-16 text-center text-slate-500">
        Loading your workspace...
      </div>
    );
  }

  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 py-8 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-[#152c4e] p-6 text-white">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-orange-500 text-white font-extrabold text-xl">
            {user.fullName.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-orange-300">
              Customer Panel (@{user.username})
            </p>
            <h1 className="text-2xl font-extrabold">{user.fullName}</h1>
            {user.companyName && <p className="text-xs text-slate-300">{user.companyName}</p>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 rounded-lg bg-white text-[#152c4e] px-4 py-2 text-xs font-bold hover:bg-orange-50"
          >
            <Package className="h-4 w-4 text-orange-500" /> Browse Products
          </Link>
          <Link
            href="/wishlist"
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-4 py-2 text-xs font-bold hover:bg-white/20"
          >
            <Heart className="h-4 w-4 text-orange-400" /> Wishlist
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500 px-4 py-2 text-xs font-bold text-white hover:bg-orange-600 cursor-pointer"
          >
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </div>

      {/* Workspace Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: "orders", label: `My Orders (${orders.length})`, icon: Package },
          { id: "quotes", label: `Quote Requests (${quotes.length})`, icon: MessageSquareQuote },
          { id: "profile", label: "Company & Billing Profile", icon: User },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as "orders" | "quotes" | "profile")}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition cursor-pointer ${
                tab === t.id
                  ? "bg-[#152c4e] text-white"
                  : "bg-white border border-slate-200 text-slate-700 hover:border-orange-400"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === "orders" && (
        <div className="space-y-4">
          {loadingData ? (
            <p className="text-sm text-slate-500">Loading orders...</p>
          ) : orders.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <Package className="mx-auto h-12 w-12 text-slate-300" />
              <h2 className="mt-3 text-lg font-bold text-[#152c4e]">No orders placed yet</h2>
              <p className="mt-1 text-sm text-slate-500">
                Add machines to your cart and pay securely with Razorpay.
              </p>
              <Link
                href="/products"
                className="mt-4 inline-block rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-bold text-white"
              >
                Browse Machinery
              </Link>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <span className="font-mono text-sm font-extrabold text-[#152c4e]">
                      {order.orderNumber}
                    </span>
                    <span className="ml-3 text-xs text-slate-500">
                      {new Date(order.createdAt).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        order.paymentStatus === "PAID"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      Payment: {order.paymentStatus}
                    </span>
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-[#152c4e]">
                      Order: {order.status}
                    </span>
                    <Link
                      href={`/orders/${order.id}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#152c4e] px-3 py-1.5 text-xs font-bold text-white hover:bg-orange-500"
                    >
                      <FileText className="h-3.5 w-3.5" /> Track / GST Invoice
                    </Link>
                  </div>
                </div>
                <div className="space-y-1 text-sm">
                  {order.items.map((it) => (
                    <div key={it.id} className="flex justify-between text-slate-700">
                      <span>
                        {it.productName} × {it.quantity}
                      </span>
                      <span className="font-semibold">{formatExactINR(it.lineTotal)}</span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-sm font-bold text-[#152c4e]">
                  <span className="text-xs font-normal text-slate-500">
                    {order.razorpayPaymentId ? `Razorpay ID: ${order.razorpayPaymentId}` : ""}
                  </span>
                  <span>Total (incl. GST): {formatExactINR(order.totalAmount)}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "quotes" && (
        <div className="space-y-4">
          {quotes.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
              You have not submitted any quote requests yet.
            </div>
          ) : (
            quotes.map((q) => (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-sm font-bold text-orange-600">
                    {q.quoteNumber}
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-0.5 text-xs font-bold text-[#152c4e]">
                    {q.status}
                  </span>
                </div>
                <h3 className="font-bold text-[#152c4e]">
                  {q.productName || "General Inquiry"} (Qty: {q.quantity})
                </h3>
                {q.quotedPrice !== null && (
                  <p className="text-sm font-bold text-emerald-700">
                    Quoted Price: {formatExactINR(q.quotedPrice)}
                  </p>
                )}
                {q.adminResponse && (
                  <div className="rounded-lg bg-blue-50 border border-blue-200 p-3 text-xs text-[#152c4e]">
                    <strong>Packperfect Sales Response:</strong> {q.adminResponse}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === "profile" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveProfile}
            className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs"
          >
            <h2 className="text-lg font-extrabold text-[#152c4e]">
              Account Username &amp; Billing Details
            </h2>
            {profileError && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                {profileError}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Username *</label>
                <input
                  required
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Company Name</label>
                <input
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  GSTIN (for B2B Invoice)
                </label>
                <input
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value)}
                  placeholder="27XXXXX0000X1Z5"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Default Shipping Address
              </label>
              <textarea
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-[#152c4e] px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-500 transition cursor-pointer"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Profile & Username"}
            </button>
          </form>

          <form
            onSubmit={handleChangePassword}
            className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs"
          >
            <h2 className="text-lg font-extrabold text-[#152c4e] flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-orange-500" />
              Change Password
            </h2>
            {passwordError && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                {passwordError}
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Current Password *
              </label>
              <input
                required
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                New Password * (min 6 chars)
              </label>
              <input
                required
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Confirm New Password *
              </label>
              <input
                required
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={savingPassword}
              className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-600 transition cursor-pointer"
            >
              <KeyRound className="h-4 w-4" />
              {savingPassword ? "Updating..." : "Update Password"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
