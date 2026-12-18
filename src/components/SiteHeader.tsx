"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Phone,
  Mail,
  MessageSquareText,
  Search,
  User,
  Heart,
  ShoppingCart,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  Tag,
  Scale,
  ShieldCheck,
  LogIn,
  LogOut,
  Lock,
} from "lucide-react";
import { useStore } from "./StoreProvider";
import { formatExactINR } from "@/lib/format";
import type { CategoryDTO, SiteSettingsDTO } from "@/types/store";

interface SiteHeaderProps {
  categories: CategoryDTO[];
  settings: SiteSettingsDTO;
}

export function SiteHeader({ categories, settings }: SiteHeaderProps) {
  const router = useRouter();
  const {
    user,
    refreshUser,
    cartCount,
    cartTotal,
    setCartOpen,
    wishlistIds,
    compareIds,
    openQuoteModal,
    showToast,
  } = useStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [catMenuOpen, setCatMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isSignedIn = Boolean(user);
  const isAdmin = user?.role === "ADMIN";

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    const dest = q ? `/products?q=${encodeURIComponent(q)}` : "/products";
    router.push(isSignedIn ? dest : `/login?next=${encodeURIComponent(dest)}`);
    setMobileMenuOpen(false);
  }

  async function handleSignOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    await refreshUser();
    showToast("Signed out successfully");
    setMobileMenuOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="no-print sticky top-0 z-50 w-full bg-white shadow-sm">
      {/* Top Navy Info Bar */}
      <div className="bg-[#152c4e] text-white text-xs">
        <div className="flex w-full flex-wrap items-center justify-between gap-2 px-3 sm:px-6 lg:px-8 xl:px-10 py-2">
          <div className="flex items-center gap-2 font-medium text-slate-200 min-w-0">
            <span className="inline-block h-2 w-2 rounded-full bg-orange-500 shrink-0" />
            <span className="truncate">{settings.tagline}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 sm:gap-x-5 gap-y-1">
            <a
              href={`tel:${settings.phone.split("/")[0].replace(/[^+\d]/g, "")}`}
              className="flex items-center gap-1.5 hover:text-orange-400 transition"
            >
              <Phone className="h-3.5 w-3.5 text-orange-400 shrink-0" />
              <span className="hidden sm:inline">{settings.phone.split("/")[0].trim()}</span>
              <span className="sm:hidden">Call</span>
            </a>
            <a
              href={`mailto:${settings.email}`}
              className="hidden md:flex items-center gap-1.5 hover:text-orange-400 transition"
            >
              <Mail className="h-3.5 w-3.5 text-orange-400 shrink-0" />
              <span>{settings.email}</span>
            </a>
            <button
              type="button"
              onClick={() => openQuoteModal()}
              className="flex items-center gap-1.5 hover:text-orange-400 transition cursor-pointer"
            >
              <MessageSquareText className="h-3.5 w-3.5 text-orange-400 shrink-0" />
              <span className="hidden xs:inline sm:inline">Request a Quote</span>
              <span className="sm:hidden">Quote</span>
            </button>
            {isAdmin && (
              <Link
                href="/admin"
                className="flex items-center gap-1 rounded bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-orange-300 hover:bg-orange-500 hover:text-white transition"
              >
                <ShieldCheck className="h-3 w-3 shrink-0" />
                <span>Admin Dashboard</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="border-b border-slate-200 bg-white">
        <div className="flex w-full items-center justify-between gap-3 sm:gap-4 px-3 sm:px-6 lg:px-8 xl:px-10 py-2.5 sm:py-3">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center shrink-0">
            <img
              src="/images/site/packperfect-logo.png"
              alt="PackPerfect Automation"
              className="h-11 sm:h-12 md:h-14 w-auto max-w-[175px] sm:max-w-[210px] object-contain"
            />
          </Link>

          {/* Desktop Search Bar (shown when signed in) */}
          {isSignedIn && (
            <form onSubmit={handleSearch} className="hidden lg:flex flex-1 max-w-2xl mx-4">
              <div className="flex w-full overflow-hidden rounded-lg border border-slate-300 bg-slate-50 focus-within:border-[#152c4e] focus-within:bg-white transition">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for machines, models, or applications..."
                  className="w-full bg-transparent px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="bg-[#152c4e] px-5 text-white hover:bg-[#0e1e38] transition cursor-pointer"
                  aria-label="Search products"
                >
                  <Search className="h-4 w-4" />
                </button>
              </div>
            </form>
          )}

          {/* User Actions */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            {isSignedIn ? (
              <>
                <Link
                  href={isAdmin ? "/admin" : "/account"}
                  className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-100 transition"
                >
                  <User className="h-5 w-5 text-[#152c4e]" />
                  <div className="hidden sm:block text-left leading-tight">
                    <span className="block text-[11px] text-slate-500">
                      Hi, {user?.username}
                    </span>
                    <span className="block text-xs font-bold text-[#152c4e]">
                      {isAdmin ? "Admin Workspace" : "My Account"}
                    </span>
                  </div>
                </Link>

                <Link
                  href="/wishlist"
                  className="relative flex items-center gap-1.5 rounded-lg px-2 py-1.5 hover:bg-slate-100 transition"
                  title="Wishlist"
                >
                  <Heart className="h-5 w-5 text-[#152c4e]" />
                  {wishlistIds.length > 0 && (
                    <span className="absolute -top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-bold text-white">
                      {wishlistIds.length}
                    </span>
                  )}
                  <span className="hidden xl:inline text-xs font-semibold text-[#152c4e]">
                    Wishlist
                  </span>
                </Link>

                <Link
                  href="/compare"
                  className="relative hidden sm:flex items-center gap-1.5 rounded-lg px-2 py-1.5 hover:bg-slate-100 transition"
                  title="Compare Machines"
                >
                  <Scale className="h-5 w-5 text-[#152c4e]" />
                  {compareIds.length > 0 && (
                    <span className="absolute -top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#152c4e] px-1 text-[10px] font-bold text-white">
                      {compareIds.length}
                    </span>
                  )}
                  <span className="hidden xl:inline text-xs font-semibold text-[#152c4e]">
                    Compare
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={() => setCartOpen(true)}
                  className="relative flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 hover:border-orange-400 hover:bg-orange-50/40 transition cursor-pointer"
                >
                  <div className="relative">
                    <ShoppingCart className="h-5 w-5 text-[#152c4e]" />
                    <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-bold text-white">
                      {cartCount}
                    </span>
                  </div>
                  <div className="hidden sm:block text-left leading-tight">
                    <span className="block text-[11px] text-slate-500">Cart</span>
                    <span className="block text-xs font-bold text-[#152c4e]">
                      {formatExactINR(cartTotal)}
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-semibold text-slate-600 hover:border-red-300 hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
                  title="Sign Out"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden xl:inline">Sign Out</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#152c4e] px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-orange-500 transition"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Sign In</span>
                </Link>
                <Link
                  href="/login?tab=register"
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-bold text-[#152c4e] hover:border-orange-500 hover:text-orange-600 transition"
                >
                  <span>Register</span>
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden rounded-lg border border-slate-200 p-2 text-[#152c4e] hover:bg-slate-100"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar (shown when signed in) */}
        {isSignedIn && (
          <div className="px-3 sm:px-6 pb-3 lg:hidden">
            <form
              onSubmit={handleSearch}
              className="flex w-full overflow-hidden rounded-lg border border-slate-300 bg-slate-50"
            >
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for machines, models..."
                className="w-full bg-transparent px-3 py-2 text-sm text-slate-800 focus:outline-none"
              />
              <button
                type="submit"
                className="bg-[#152c4e] px-4 text-white"
                aria-label="Search"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Desktop Navigation Strip */}
      <div className="hidden lg:block border-b border-slate-200 bg-white">
        <div className="flex w-full items-center justify-between gap-4 px-3 sm:px-6 lg:px-8 xl:px-10">
          <div className="flex items-center gap-5 xl:gap-7">
            {isSignedIn ? (
              <div
                className="relative"
                onMouseEnter={() => setCatMenuOpen(true)}
                onMouseLeave={() => setCatMenuOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setCatMenuOpen((v) => !v)}
                  className="flex items-center gap-2.5 bg-orange-500 px-5 py-3 text-sm font-bold text-white hover:bg-orange-600 transition cursor-pointer min-w-[260px] xl:min-w-[290px] justify-between"
                >
                  <span className="flex items-center gap-2">
                    <Menu className="h-4 w-4" />
                    All Categories
                  </span>
                  <ChevronDown className="h-4 w-4" />
                </button>

                {catMenuOpen && (
                  <div className="absolute left-0 top-full z-50 w-80 rounded-b-xl border border-slate-200 bg-white shadow-2xl py-2 max-h-[70vh] overflow-y-auto">
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/products?category=${cat.slug}`}
                        onClick={() => setCatMenuOpen(false)}
                        className="flex items-center justify-between px-4 py-2.5 text-sm font-medium text-[#152c4e] hover:bg-orange-50 hover:text-orange-600 transition"
                      >
                        <span>{cat.name}</span>
                        <ChevronRight className="h-4 w-4 text-slate-400" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login?next=/products"
                className="flex items-center gap-2 bg-[#152c4e] px-5 py-3 text-sm font-bold text-white hover:bg-orange-500 transition"
              >
                <Lock className="h-4 w-4 text-orange-400" />
                <span>Sign In to View Products</span>
              </Link>
            )}

            <nav className="flex items-center gap-5 xl:gap-6 text-sm font-semibold text-[#152c4e]">
              <Link href="/" className="hover:text-orange-600 transition whitespace-nowrap">
                Home
              </Link>
              <Link href="/about" className="hover:text-orange-600 transition whitespace-nowrap">
                About Us
              </Link>
              <Link
                href={isSignedIn ? "/products" : "/login?next=/products"}
                className="hover:text-orange-600 transition whitespace-nowrap inline-flex items-center gap-1"
              >
                Products
                {!isSignedIn && <Lock className="h-3 w-3 text-orange-500" />}
              </Link>
              <Link href="/industries" className="hover:text-orange-600 transition whitespace-nowrap">
                Industries
              </Link>
              <Link href="/gallery" className="hover:text-orange-600 transition whitespace-nowrap">
                Gallery
              </Link>
              <Link href="/blog" className="hover:text-orange-600 transition whitespace-nowrap">
                Blog
              </Link>
              <Link href="/contact" className="hover:text-orange-600 transition whitespace-nowrap">
                Contact Us
              </Link>
            </nav>
          </div>

          <button
            type="button"
            onClick={() => openQuoteModal()}
            className="my-1.5 flex items-center gap-2 rounded-lg bg-gradient-to-r from-orange-500 to-orange-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:from-orange-600 hover:to-orange-700 transition cursor-pointer shrink-0"
          >
            <Tag className="h-4 w-4" />
            <div className="text-left leading-tight">
              <span className="block text-[10px] font-medium opacity-90">Get Best Price</span>
              <span className="block">Request a Quote →</span>
            </div>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-slate-200 bg-white px-4 py-4 space-y-4 max-h-[80vh] overflow-y-auto">
          <nav className="grid grid-cols-2 gap-2 text-sm font-semibold text-[#152c4e]">
            {[
              { href: "/", label: "Home" },
              {
                href: isSignedIn ? "/products" : "/login?next=/products",
                label: isSignedIn ? "All Products" : "Products (Sign In)",
              },
              { href: "/about", label: "About Us" },
              { href: "/industries", label: "Industries" },
              { href: "/gallery", label: "Our Gallery" },
              { href: "/blog", label: "Blog" },
              ...(isSignedIn ? [{ href: "/compare", label: "Compare" }] : []),
              { href: "/contact", label: "Contact Us" },
              { href: "/faq", label: "FAQ" },
              {
                href: isSignedIn ? (isAdmin ? "/admin" : "/account") : "/login",
                label: isSignedIn ? (isAdmin ? "Admin Panel" : "My Account") : "Customer Login",
              },
            ].map((item) => (
              <Link
                key={item.href + item.label}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg border border-slate-200 px-3 py-2 hover:bg-orange-50 hover:text-orange-600"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {isSignedIn && (
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Machine Categories
              </p>
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/products?category=${cat.slug}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-[#152c4e] hover:bg-orange-500 hover:text-white"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openQuoteModal();
              }}
              className="w-full rounded-lg bg-orange-500 py-2.5 text-sm font-bold text-white"
            >
              Get Best Price — Request a Quote →
            </button>
            {isSignedIn && (
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full rounded-lg border border-red-200 bg-red-50 py-2 text-xs font-bold text-red-600"
              >
                Sign Out
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
