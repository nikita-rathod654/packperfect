"use client";

import React, { useState } from "react";
import { X, ZoomIn } from "lucide-react";
import type { GalleryItemDTO } from "@/types/store";

export function GalleryClient({ items }: { items: GalleryItemDTO[] }) {
  const [filter, setFilter] = useState("All");
  const [lightbox, setLightbox] = useState<GalleryItemDTO | null>(null);

  const categories = ["All", ...Array.from(new Set(items.map((i) => i.category)))];
  const visible = filter === "All" ? items : items.filter((i) => i.category === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
              filter === cat
                ? "bg-orange-500 text-white"
                : "bg-white border border-slate-200 text-[#152c4e] hover:border-orange-400"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {visible.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setLightbox(item)}
            className="group relative aspect-square rounded-xl border border-slate-200 bg-white p-3 overflow-hidden shadow-xs hover:border-orange-400 hover:shadow-md transition cursor-pointer text-left"
          >
            <img
              src={item.imageUrl}
              alt={item.title}
              className="h-full w-full object-contain group-hover:scale-105 transition"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#152c4e]/90 to-transparent p-3 opacity-0 group-hover:opacity-100 transition flex items-center justify-between text-white">
              <span className="text-xs font-semibold truncate">{item.title}</span>
              <ZoomIn className="h-4 w-4 shrink-0" />
            </div>
          </button>
        ))}
      </div>

      {lightbox && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center bg-slate-950/80 p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative max-w-2xl w-full rounded-2xl bg-white p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              className="absolute right-3 top-3 rounded-lg bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={lightbox.imageUrl}
              alt={lightbox.title}
              className="mx-auto max-h-[65vh] object-contain"
            />
            <div className="mt-4 text-center">
              <h3 className="font-bold text-[#152c4e]">{lightbox.title}</h3>
              {lightbox.caption && (
                <p className="text-xs text-slate-500 mt-1">{lightbox.caption}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
