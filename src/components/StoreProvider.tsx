"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { CartItemDTO, UserProfileDTO } from "@/types/store";

interface QuoteTarget {
  productId?: string;
  productName?: string;
}

interface StoreContextValue {
  user: UserProfileDTO | null;
  authLoading: boolean;
  refreshUser: () => Promise<void>;
  cart: CartItemDTO[];
  cartCount: number;
  cartTotal: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (item: Omit<CartItemDTO, "quantity">, qty?: number) => void;
  updateCartQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  wishlistIds: string[];
  toggleWishlist: (productId: string) => Promise<void>;
  compareIds: string[];
  toggleCompare: (productId: string) => void;
  clearCompare: () => void;
  quoteTarget: QuoteTarget | null;
  openQuoteModal: (target?: QuoteTarget) => void;
  closeQuoteModal: () => void;
  toast: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = "pp_cart_v1";
const COMPARE_STORAGE_KEY = "pp_compare_v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfileDTO | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState<CartItemDTO[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [quoteTarget, setQuoteTarget] = useState<QuoteTarget | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3200);
  }, []);

  const refreshUser = useCallback(async () => {
    setAuthLoading(true);
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      const data = await res.json();
      if (data.user) {
        setUser(data.user);
        setWishlistIds(data.user.wishlistIds || []);
        // Merge guest cart with DB cart if any
        const localRaw = localStorage.getItem(CART_STORAGE_KEY);
        const localCart: CartItemDTO[] = localRaw ? JSON.parse(localRaw) : [];
        if (localCart.length > 0) {
          await fetch("/api/cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ syncItems: localCart }),
          });
        }
        const cartRes = await fetch("/api/cart", { cache: "no-store" });
        const cartData = await cartRes.json();
        if (Array.isArray(cartData.items)) {
          setCart(cartData.items);
          localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartData.items));
        }
      } else {
        setUser(null);
        setWishlistIds([]);
      }
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => {
      try {
        const savedCart = localStorage.getItem(CART_STORAGE_KEY);
        if (savedCart) setCart(JSON.parse(savedCart));
        const savedCompare = localStorage.getItem(COMPARE_STORAGE_KEY);
        if (savedCompare) setCompareIds(JSON.parse(savedCompare));
      } catch {}
      refreshUser();
    });
  }, [refreshUser]);

  const persistCart = useCallback((next: CartItemDTO[]) => {
    setCart(next);
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }, []);

  const addToCart = useCallback(
    (item: Omit<CartItemDTO, "quantity">, qty = 1) => {
      if (item.price <= 0) {
        setQuoteTarget({ productId: item.productId, productName: item.name });
        showToast("This machine is quote-based. Submit a quick quote request!");
        return;
      }

      setCart((prev) => {
        const existing = prev.find((c) => c.productId === item.productId);
        const next = existing
          ? prev.map((c) =>
              c.productId === item.productId ? { ...c, quantity: c.quantity + qty } : c
            )
          : [...prev, { ...item, quantity: qty }];
        try {
          localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
        } catch {}
        return next;
      });

      if (user) {
        fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId: item.productId, quantity: qty }),
        }).catch(() => {});
      }

      setCartOpen(true);
      showToast(`Added "${item.name}" to cart`);
    },
    [user, showToast]
  );

  const updateCartQty = useCallback(
    (productId: string, qty: number) => {
      const next =
        qty <= 0
          ? cart.filter((c) => c.productId !== productId)
          : cart.map((c) => (c.productId === productId ? { ...c, quantity: qty } : c));
      persistCart(next);
      if (user) {
        fetch("/api/cart", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId, quantity: qty }),
        }).catch(() => {});
      }
    },
    [cart, persistCart, user]
  );

  const removeFromCart = useCallback(
    (productId: string) => {
      const next = cart.filter((c) => c.productId !== productId);
      persistCart(next);
      if (user) {
        fetch(`/api/cart?productId=${encodeURIComponent(productId)}`, {
          method: "DELETE",
        }).catch(() => {});
      }
    },
    [cart, persistCart, user]
  );

  const clearCart = useCallback(() => {
    persistCart([]);
    if (user) {
      fetch("/api/cart", { method: "DELETE" }).catch(() => {});
    }
  }, [persistCart, user]);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (!user) {
        showToast("Please login in your customer account to save wishlist items.");
        return;
      }
      try {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        });
        const data = await res.json();
        if (res.ok) {
          setWishlistIds((prev) =>
            data.wishlisted ? [...new Set([...prev, productId])] : prev.filter((id) => id !== productId)
          );
          showToast(data.wishlisted ? "Saved to Wishlist" : "Removed from Wishlist");
        }
      } catch {
        showToast("Unable to update wishlist");
      }
    },
    [user, showToast]
  );

  const toggleCompare = useCallback(
    (productId: string) => {
      setCompareIds((prev) => {
        let next: string[];
        if (prev.includes(productId)) {
          next = prev.filter((id) => id !== productId);
          showToast("Removed from Compare");
        } else {
          if (prev.length >= 4) {
            showToast("You can compare up to 4 machines at once.");
            return prev;
          }
          next = [...prev, productId];
          showToast("Added to Machine Compare");
        }
        try {
          localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(next));
        } catch {}
        return next;
      });
    },
    [showToast]
  );

  const clearCompare = useCallback(() => {
    setCompareIds([]);
    try {
      localStorage.removeItem(COMPARE_STORAGE_KEY);
    } catch {}
  }, []);

  const openQuoteModal = useCallback((target?: QuoteTarget) => {
    setQuoteTarget(target || {});
  }, []);

  const closeQuoteModal = useCallback(() => {
    setQuoteTarget(null);
  }, []);

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartTotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        user,
        authLoading,
        refreshUser,
        cart,
        cartCount,
        cartTotal,
        cartOpen,
        setCartOpen,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        wishlistIds,
        toggleWishlist,
        compareIds,
        toggleCompare,
        clearCompare,
        quoteTarget,
        openQuoteModal,
        closeQuoteModal,
        toast,
        showToast,
      }}
    >
      {children}
      {toast && (
        <div className="no-print fixed bottom-5 right-5 z-[100] rounded-xl bg-[#152c4e] px-4 py-3 text-sm font-medium text-white shadow-xl border border-orange-500/40 animate-fade-in">
          {toast}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
