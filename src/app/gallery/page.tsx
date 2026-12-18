import React from "react";
import { getGalleryItems } from "@/lib/store-data";
import { GalleryClient } from "@/components/GalleryClient";

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const items = await getGalleryItems();

  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 py-10 space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <p className="text-xs font-bold uppercase tracking-widest text-orange-600">
          Machinery Showcase
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#152c4e] mt-1">
          Our Gallery
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Browse real machines from Packperfect Automation (managed dynamically in Admin CMS)
        </p>
      </div>

      <GalleryClient items={items} />
    </div>
  );
}
