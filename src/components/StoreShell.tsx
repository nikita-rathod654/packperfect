"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { StoreProvider } from "./StoreProvider";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { CartDrawer } from "./CartDrawer";
import { QuoteModal } from "./QuoteModal";
import { WhatsAppButton } from "./WhatsAppButton";
import type { CategoryDTO, SiteSettingsDTO } from "@/types/store";

export function StoreShell({
  children,
  categories,
  settings,
}: {
  children: React.ReactNode;
  categories: CategoryDTO[];
  settings: SiteSettingsDTO;
}) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");

  return (
    <StoreProvider>
      {!isAdminRoute && <SiteHeader categories={categories} settings={settings} />}
      <main className="flex-1">{children}</main>
      {!isAdminRoute && <SiteFooter settings={settings} />}
      {!isAdminRoute && <CartDrawer />}
      {!isAdminRoute && <QuoteModal />}
      {!isAdminRoute && <WhatsAppButton whatsapp={settings.whatsapp} />}
    </StoreProvider>
  );
}
