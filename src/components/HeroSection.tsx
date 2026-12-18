"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Target,
  Zap,
  Wrench,
  ArrowRight,
  Package,
  Printer,
  Shield,
  Cog,
  Layers,
  Tag,
  Box,
  Gauge,
} from "lucide-react";
import type { CategoryDTO, HeroBannerDTO } from "@/types/store";

const CATEGORY_ICONS = [Gauge, Shield, Package, Tag, Printer, Box, Layers, Cog];

export function HeroSection({
  categories,
  banners,
}: {
  categories: CategoryDTO[];
  banners: HeroBannerDTO[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  const slides: HeroBannerDTO[] =
    banners.length > 0
      ? banners
      : [
          {
            id: "default-1",
            badgeText: "COMPLETE PACKAGING SOLUTIONS",
            title: "Automatic Filling & Sealing Machines",
            subtitle: "High-Performance | Precise Filling | Reliable Industrial Operation",
            ctaText: "Explore Filling Machines",
            ctaLink: "/products?category=filler",
            imageUrl: "/images/site/about-hero.jpg",
            highlights: ["Accurate & Consistent", "High Efficiency", "Low Maintenance"],
            sortOrder: 1,
            isActive: true,
          },
        ];

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const active = slides[activeIndex % slides.length];
  const sidebarCategories = categories.slice(0, 8);

  return (
    <section className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 pt-4">
      <div className="flex flex-col lg:flex-row gap-4 items-stretch">
        {/* Left Category Sidebar */}
        <aside className="hidden lg:flex w-72 xl:w-80 shrink-0 flex-col rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="divide-y divide-slate-100 flex-1 flex flex-col justify-between">
            {sidebarCategories.map((cat, idx) => {
              const Icon = CATEGORY_ICONS[idx % CATEGORY_ICONS.length];
              return (
                <Link
                  key={cat.id}
                  href={`/products?category=${cat.slug}`}
                  className="flex items-center justify-between gap-2 px-4 py-2.5 text-sm font-semibold text-[#152c4e] hover:bg-orange-50 hover:text-orange-600 transition"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-slate-500 shrink-0" />
                    <span className="leading-snug">{cat.name}</span>
                  </span>
                  <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
                </Link>
              );
            })}
            <Link
              href="/products"
              className="flex items-center justify-between px-4 py-2.5 text-sm font-bold text-orange-600 bg-orange-50/50 hover:bg-orange-100/60 transition"
            >
              <span className="flex items-center gap-2.5">
                <Cog className="h-4 w-4 shrink-0" />
                <span>Other Machinery ({categories.length})</span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0" />
            </Link>
          </div>
        </aside>

        {/* Right Hero Slider */}
        <div className="flex-1 min-w-0 relative rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 via-white to-blue-50/70 overflow-hidden shadow-xs min-h-[340px] sm:min-h-[390px] flex items-center">
          {/* Diagonal blue/orange industrial accent matching mockup */}
          <div
            className="pointer-events-none absolute right-0 top-0 bottom-0 w-2/5 bg-gradient-to-bl from-[#152c4e] via-[#1b467a] to-[#152c4e] opacity-95 hidden md:block"
            style={{ clipPath: "polygon(28% 0, 100% 0, 100% 100%, 0% 100%)" }}
          />
          <div
            className="pointer-events-none absolute right-[28%] bottom-0 h-28 w-4 bg-orange-500 rotate-[18deg] opacity-90 hidden md:block"
          />

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center w-full px-4 sm:px-8 lg:px-10 py-7 sm:py-9">
            <div className="md:col-span-7 space-y-4">
              {active.badgeText && (
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#152c4e]/80">
                  {active.badgeText}
                </p>
              )}
              <h1 className="text-2xl sm:text-4xl font-extrabold text-[#152c4e] leading-tight">
                {active.title}
              </h1>
              {active.subtitle && (
                <p className="text-sm sm:text-base font-medium text-slate-600">
                  {active.subtitle}
                </p>
              )}

              {active.highlights && active.highlights.length > 0 && (
                <div className="flex flex-wrap gap-3 pt-1">
                  {active.highlights.slice(0, 3).map((hl, i) => {
                    const HIcon = i === 0 ? Target : i === 1 ? Zap : Wrench;
                    return (
                      <div
                        key={hl}
                        className="flex items-center gap-2 rounded-lg bg-white/95 border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#152c4e] shadow-2xs"
                      >
                        <HIcon className="h-4 w-4 text-orange-500" />
                        <span>{hl}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  href={active.ctaLink || "/products"}
                  className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-orange-600 transition"
                >
                  <span>{active.ctaText || "Explore Machines"}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-[#152c4e] hover:border-[#152c4e] transition"
                >
                  View All 90+ Machines
                </Link>
              </div>
            </div>

            <div className="md:col-span-5 flex items-center justify-center">
              <div className="relative h-56 sm:h-72 w-full max-w-xs sm:max-w-sm rounded-2xl bg-white/95 p-4 shadow-xl border border-white/60 flex items-center justify-center">
                <img
                  src={active.imageUrl}
                  alt={active.title}
                  className="h-full w-full object-contain"
                />
              </div>
            </div>
          </div>

          {/* Slider Arrows & Dots */}
          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length)
                }
                className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 rounded-full bg-white/90 p-2 text-[#152c4e] shadow hover:bg-orange-500 hover:text-white transition cursor-pointer"
                aria-label="Previous banner"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => (prev + 1) % slides.length)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 rounded-full bg-white/90 p-2 text-[#152c4e] shadow hover:bg-orange-500 hover:text-white transition cursor-pointer"
                aria-label="Next banner"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex gap-2">
                {slides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`h-2.5 rounded-full transition cursor-pointer ${
                      idx === activeIndex ? "w-6 bg-orange-500" : "w-2.5 bg-slate-300"
                    }`}
                    aria-label={`Slide ${idx + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
