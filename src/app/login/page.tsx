"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { User, Lock, LogIn, UserPlus } from "lucide-react";
import { useStore } from "@/components/StoreProvider";

function sanitizeNext(nextUrl: string | null): string | null {
  if (!nextUrl || !nextUrl.startsWith("/") || nextUrl.startsWith("//")) {
    return null;
  }
  return nextUrl;
}

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, refreshUser, showToast } = useStore();
  const initialTab = searchParams.get("tab") === "register" ? "register" : "login";
  const explicitNext = sanitizeNext(searchParams.get("next"));

  const [tabOverride, setTabOverride] = useState<"login" | "register" | null>(null);
  const tab = tabOverride ?? initialTab;
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (user.role === "ADMIN") {
      router.replace(explicitNext || "/admin");
    } else {
      const safeUserNext = explicitNext && !explicitNext.startsWith("/admin") ? explicitNext : "/products";
      router.replace(safeUserNext);
    }
  }, [user, explicitNext, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = tab === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        tab === "login"
          ? { username, password }
          : { username, fullName, password, phone, email, companyName };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
      } else {
        await refreshUser();
        const role = data.user?.role;
        showToast(tab === "login" ? "Signed in successfully!" : "Account created!");
        if (role === "ADMIN") {
          router.push(explicitNext || "/admin");
        } else {
          const safeUserNext =
            explicitNext && !explicitNext.startsWith("/admin") ? explicitNext : "/products";
          router.push(safeUserNext);
        }
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 py-10 sm:py-14 flex items-center justify-center">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-lg overflow-hidden">
        <div className="bg-[#152c4e] px-6 py-6 text-white text-center">
          <div className="mx-auto inline-flex items-center justify-center rounded-xl bg-white px-4 py-2 shadow-sm mb-3">
            <img
              src="/images/site/packperfect-logo.png"
              alt="PackPerfect Automation"
              className="h-12 w-auto object-contain"
            />
          </div>
          <h1 className="text-xl font-extrabold">Sign In to PackPerfect Portal</h1>
          <p className="text-xs text-slate-300 mt-1">
            Enter your account credentials to access products, orders &amp; workspace
          </p>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50 text-sm font-bold">
          <button
            type="button"
            onClick={() => {
              setTabOverride("login");
              setError("");
            }}
            className={`py-3 flex items-center justify-center gap-2 border-b-2 transition cursor-pointer ${
              tab === "login"
                ? "border-orange-500 text-orange-600 bg-white"
                : "border-transparent text-slate-500 hover:text-[#152c4e]"
            }`}
          >
            <LogIn className="h-4 w-4" /> Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setTabOverride("register");
              setError("");
            }}
            className={`py-3 flex items-center justify-center gap-2 border-b-2 transition cursor-pointer ${
              tab === "register"
                ? "border-orange-500 text-orange-600 bg-white"
                : "border-transparent text-slate-500 hover:text-[#152c4e]"
            }`}
          >
            <UserPlus className="h-4 w-4" /> Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Username *
            </label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
              />
            </div>
          </div>

          {tab === "register" && (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phone</label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Optional"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Company Name
                </label>
                <input
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Optional"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Password *</label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-orange-500 py-2.5 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-60 transition cursor-pointer"
          >
            {loading
              ? "Please wait..."
              : tab === "login"
              ? "Sign In"
              : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function UserLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full px-4 py-16 text-center text-sm text-slate-500">
          Loading sign-in portal...
        </div>
      }
    >
      <LoginFormInner />
    </Suspense>
  );
}
