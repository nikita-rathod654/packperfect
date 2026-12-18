"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingBag,
  MessageSquareQuote,
  Globe,
  LogOut,
  ExternalLink,
  IndianRupee,
  AlertTriangle,
  Users,
  KeyRound,
  Save,
} from "lucide-react";
import { formatExactINR } from "@/lib/format";
import type { CategoryDTO, ProductDTO } from "@/types/store";
import { AdminProductsPanel } from "@/components/admin/AdminProductsPanel";
import {
  AdminOrdersPanel,
  AdminQuotesPanel,
  type AdminOrderRow,
  type AdminQuoteRow,
} from "@/components/admin/AdminOrdersQuotesPanel";
import { AdminCategoriesPanel, AdminCmsPanel } from "@/components/admin/AdminCmsPanel";

type TabId = "overview" | "products" | "categories" | "orders" | "quotes" | "cms" | "security";

interface AdminKpis {
  totalProducts: number;
  pricedProducts: number;
  lowStockProducts: number;
  totalCategories: number;
  totalOrders: number;
  paidOrdersCount: number;
  totalRevenue: number;
  newQuotes: number;
  totalUsers: number;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState<{ username: string; fullName: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabId>("overview");
  const [toast, setToast] = useState<string | null>(null);

  const [kpis, setKpis] = useState<AdminKpis | null>(null);
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [quotes, setQuotes] = useState<AdminQuoteRow[]>([]);

  const [secUsername, setSecUsername] = useState("");
  const [secFullName, setSecFullName] = useState("");
  const [secCurrentPw, setSecCurrentPw] = useState("");
  const [secNewPw, setSecNewPw] = useState("");
  const [secConfirmPw, setSecConfirmPw] = useState("");
  const [secError, setSecError] = useState("");
  const [secSaving, setSecSaving] = useState(false);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((c) => (c === msg ? null : c)), 3200);
  }, []);

  const fetchAllAdminData = useCallback(async () => {
    const [statsRes, prodRes, catRes, ordRes, qRes] = await Promise.all([
      fetch("/api/admin/stats", { cache: "no-store" }),
      fetch("/api/admin/products", { cache: "no-store" }),
      fetch("/api/admin/categories", { cache: "no-store" }),
      fetch("/api/admin/orders", { cache: "no-store" }),
      fetch("/api/admin/quotes", { cache: "no-store" }),
    ]);

    if (statsRes.ok) {
      const s = await statsRes.json();
      setKpis(s.kpis);
    }
    if (prodRes.ok) {
      const p = await prodRes.json();
      setProducts(p.products || []);
    }
    if (catRes.ok) {
      const c = await catRes.json();
      setCategories(
        (c.categories || []).map((x: CategoryDTO & { _count?: { products: number } }) => ({
          ...x,
          productCount: x._count?.products ?? 0,
        }))
      );
    }
    if (ordRes.ok) {
      const o = await ordRes.json();
      setOrders(o.orders || []);
    }
    if (qRes.ok) {
      const q = await qRes.json();
      setQuotes(q.quotes || []);
    }
  }, []);

  useEffect(() => {
    fetch("/api/admin/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then(async (data) => {
        if (!data.admin) {
          router.replace("/login?next=/admin");
          return;
        }
        setAdmin(data.admin);
        setSecUsername(data.admin.username || "");
        setSecFullName(data.admin.fullName || "");
        await fetchAllAdminData();
        setLoading(false);
      });
  }, [router, fetchAllAdminData]);


useEffect(() => {
    if (loading) return;

    const refresh = () => {
      if (document.visibilityState === "visible") {
        fetchAllAdminData().catch(() => {});
      }
    };

    const id = setInterval(refresh, 30000);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);

    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [loading, fetchAllAdminData]);




  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  async function handleSaveSecurity(e: React.FormEvent) {
    e.preventDefault();
    setSecError("");
    if (secNewPw && secNewPw !== secConfirmPw) {
      setSecError("New password and confirmation do not match.");
      return;
    }
    setSecSaving(true);
    try {
      const res = await fetch("/api/admin/auth/credentials", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: secUsername,
          fullName: secFullName,
          currentPassword: secCurrentPw,
          newPassword: secNewPw,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSecError(data.error || "Failed to update credentials.");
      } else {
        setAdmin(data.admin);
        setSecCurrentPw("");
        setSecNewPw("");
        setSecConfirmPw("");
        notify("Admin username & password updated!");
      }
    } finally {
      setSecSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center text-sm font-semibold text-[#152c4e]">
        Loading Packperfect Admin Workspace...
      </div>
    );
  }

  const navItems: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "overview", label: "Dashboard", icon: LayoutDashboard },
    { id: "products", label: `Products & Bulk (${products.length})`, icon: Package },
    { id: "categories", label: `Categories (${categories.length})`, icon: FolderTree },
    { id: "orders", label: `Orders & Razorpay (${orders.length})`, icon: ShoppingBag },
    { id: "quotes", label: `Quotes & RFQs (${quotes.length})`, icon: MessageSquareQuote },
    { id: "cms", label: "Banners, Gallery & Blog", icon: Globe },
    { id: "security", label: "Account & Security", icon: KeyRound },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 bg-[#0e1e38] text-white shrink-0 flex flex-col">
        <div className="p-4 border-b border-white/10 flex flex-col gap-2">
          <div className="inline-flex items-center justify-center rounded-lg bg-white px-3 py-1.5">
            <img
              src="/images/site/packperfect-logo.png"
              alt="PackPerfect Automation"
              className="h-10 w-auto object-contain"
            />
          </div>
          <p className="text-[11px] font-bold text-orange-400 uppercase tracking-wider">
            Admin Workspace
          </p>
        </div>

        <nav className="flex lg:flex-col overflow-x-auto lg:overflow-visible p-3 gap-1.5 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                  tab === item.id
                    ? "bg-orange-500 text-white"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2 text-xs hidden lg:block">
          <p className="text-slate-400">
            Signed in as <strong className="text-white">{admin?.username}</strong>
          </p>
          <Link
            href="/products"
            className="flex items-center justify-center gap-1.5 rounded-lg bg-orange-500/20 border border-orange-400/40 py-2 font-semibold text-orange-300 hover:bg-orange-500 hover:text-white transition"
          >
            Browse Products Catalog <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/"
            className="flex items-center justify-center gap-1.5 rounded-lg bg-white/10 py-2 font-semibold hover:bg-white/20"
          >
            View Live Storefront <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-red-600/80 py-2 font-bold text-white hover:bg-red-600 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" /> Logout Admin
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-[#152c4e]">
              {navItems.find((n) => n.id === tab)?.label}
            </h1>
            <p className="text-xs text-slate-500">
              Manage Packperfect machinery catalog, bulk Excel imports, Razorpay orders & CMS
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 lg:hidden">
            <Link
              href="/products"
              className="rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-bold text-white"
            >
              Products
            </Link>
            <Link
              href="/"
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-[#152c4e]"
            >
              Storefront
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white"
            >
              Logout
            </button>
          </div>
        </header>

        <main className="p-4 sm:p-6 space-y-6 flex-1">
          {tab === "overview" && kpis && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                    <span>Razorpay Paid Revenue</span>
                    <IndianRupee className="h-4 w-4 text-emerald-600" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-[#152c4e]">
                    {formatExactINR(kpis.totalRevenue)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {kpis.paidOrdersCount} paid of {kpis.totalOrders} total orders
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                    <span>Machinery Catalog</span>
                    <Package className="h-4 w-4 text-orange-500" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-[#152c4e]">
                    {kpis.totalProducts} Machines
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {kpis.pricedProducts} priced online • {kpis.totalCategories} categories
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                    <span>Pending Quote Requests</span>
                    <MessageSquareQuote className="h-4 w-4 text-blue-600" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-orange-600">
                    {kpis.newQuotes} New RFQs
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab("quotes")}
                    className="mt-1 text-xs font-bold text-[#152c4e] hover:underline cursor-pointer"
                  >
                    Open Quote Inbox →
                  </button>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                    <span>Buyers & Low Stock</span>
                    <Users className="h-4 w-4 text-[#152c4e]" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-[#152c4e]">
                    {kpis.totalUsers} Customers
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-amber-700 font-semibold">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {kpis.lowStockProducts} low stock alerts (≤3)
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-[#152c4e]">Recent Orders</h2>
                  <button
                    type="button"
                    onClick={() => setTab("products")}
                    className="rounded-lg bg-orange-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-orange-600 cursor-pointer"
                  >
                    Open Bulk Product Manager →
                  </button>
                </div>
                <AdminOrdersPanel
                  orders={orders.slice(0, 5)}
                  onRefresh={fetchAllAdminData}
                  notify={notify}
                />
              </div>
            </div>
          )}

          {tab === "products" && (
            <AdminProductsPanel
              products={products}
              categories={categories}
              onRefresh={fetchAllAdminData}
              notify={notify}
            />
          )}

          {tab === "categories" && (
            <AdminCategoriesPanel
              categories={categories}
              onRefresh={fetchAllAdminData}
              notify={notify}
            />
          )}

          {tab === "orders" && (
            <AdminOrdersPanel
              orders={orders}
              onRefresh={fetchAllAdminData}
              notify={notify}
            />
          )}

          {tab === "quotes" && (
            <AdminQuotesPanel
              quotes={quotes}
              onRefresh={fetchAllAdminData}
              notify={notify}
            />
          )}

          {tab === "cms" && <AdminCmsPanel notify={notify} />}

          {tab === "security" && (
            <form
              onSubmit={handleSaveSecurity}
              className="max-w-xl rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs"
            >
              <div>
                <h2 className="text-lg font-extrabold text-[#152c4e] flex items-center gap-2">
                  <KeyRound className="h-5 w-5 text-orange-500" />
                  Admin Username &amp; Password Settings
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Enter your current password to update your admin username, display name, or password.
                </p>
              </div>

              {secError && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                  {secError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Admin Username *
                  </label>
                  <input
                    required
                    value={secUsername}
                    onChange={(e) => setSecUsername(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Display Name *
                  </label>
                  <input
                    required
                    value={secFullName}
                    onChange={(e) => setSecFullName(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Current Password * (required to save changes)
                </label>
                <input
                  required
                  type="password"
                  value={secCurrentPw}
                  onChange={(e) => setSecCurrentPw(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    New Password (optional)
                  </label>
                  <input
                    type="password"
                    value={secNewPw}
                    onChange={(e) => setSecNewPw(e.target.value)}
                    placeholder="Leave blank to keep current"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={secConfirmPw}
                    onChange={(e) => setSecConfirmPw(e.target.value)}
                    placeholder="Repeat new password"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={secSaving}
                className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-600 transition cursor-pointer"
              >
                <Save className="h-4 w-4" />
                {secSaving ? "Saving..." : "Update Admin Credentials"}
              </button>
            </form>
          )}
        </main>
      </div>

      {toast && (
        <div className="fixed bottom-5 right-5 z-[110] rounded-xl bg-[#152c4e] px-4 py-3 text-xs font-bold text-white shadow-xl border border-orange-500">
          {toast}
        </div>
      )}
    </div>
  );
}
