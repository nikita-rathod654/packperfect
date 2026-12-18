"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, Save, ImagePlus } from "lucide-react";
import type { BlogPostDTO, CategoryDTO, GalleryItemDTO, HeroBannerDTO, SiteSettingsDTO } from "@/types/store";

export function AdminCategoriesPanel({
  categories,
  onRefresh,
  notify,
}: {
  categories: CategoryDTO[];
  onRefresh: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const [name, setName] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [sortOrder, setSortOrder] = useState("19");

  async function addCategory(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, imageUrl, sortOrder: Number(sortOrder || 0), isFeatured: true }),
    });
    if (res.ok) {
      notify("Category added!");
      setName("");
      setImageUrl("");
      await onRefresh();
    }
  }

  async function deleteCategory(id: string) {
    if (!confirm("Delete this category?")) return;
    const res = await fetch(`/api/admin/categories?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      notify("Category deleted");
      await onRefresh();
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={addCategory}
        className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4"
      >
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-bold text-slate-700 mb-1">Category Name *</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Pallet Wrappers"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
        </div>
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-bold text-slate-700 mb-1">Image URL</label>
          <input
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="/images/products/..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
        </div>
        <div className="w-24">
          <label className="block text-xs font-bold text-slate-700 mb-1">Order</label>
          <input
            type="number"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500 px-4 py-2 text-xs font-bold text-white hover:bg-orange-600 cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Category
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {categories.map((c) => (
          <div
            key={c.id}
            className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={c.imageUrl || "/images/site/packperfect-logo.png"}
                alt={c.name}
                className="h-11 w-11 rounded border object-contain p-0.5 bg-white shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#152c4e] truncate">{c.name}</p>
                <p className="text-[11px] text-slate-400">
                  /{c.slug} • {c.productCount ?? 0} machines
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => deleteCategory(c.id)}
              className="rounded p-1.5 text-red-500 hover:bg-red-50 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminCmsPanel({ notify }: { notify: (msg: string) => void }) {
  const [banners, setBanners] = useState<HeroBannerDTO[]>([]);
  const [gallery, setGallery] = useState<GalleryItemDTO[]>([]);
  const [blogs, setBlogs] = useState<BlogPostDTO[]>([]);
  const [settings, setSettings] = useState<SiteSettingsDTO | null>(null);

  // Forms
  const [bTitle, setBTitle] = useState("");
  const bBadge = "COMPLETE PACKAGING SOLUTIONS";
  const [bSub, setBSub] = useState("");
  const [bImage, setBImage] = useState("");
  const [bLink, setBLink] = useState("/products");

  const [gTitle, setGTitle] = useState("");
  const [gCat, setGCat] = useState("Filling & Packing");
  const [gImage, setGImage] = useState("");

  const [pTitle, setPTitle] = useState("");
  const [pExcerpt, setPExcerpt] = useState("");
  const [pContent, setPContent] = useState("");
  const [pImage, setPImage] = useState("");

  const loadCms = React.useCallback(async () => {
    const res = await fetch("/api/admin/cms", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setBanners(data.banners || []);
      setGallery(data.gallery || []);
      setBlogs(data.blogs || []);
      setSettings(data.settings || null);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/cms", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setBanners(data.banners || []);
        setGallery(data.gallery || []);
        setBlogs(data.blogs || []);
        setSettings(data.settings || null);
      });
    return () => {
      active = false;
    };
  }, []);

  async function uploadSingle(file: File | undefined, setter: (url: string) => void) {
    if (!file) return;
    const fd = new FormData();
    fd.append("files", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (data.urls?.[0]) {
      setter(data.urls[0]);
      notify("Image uploaded!");
    }
  }

  async function addBanner(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/cms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        section: "banner",
        title: bTitle,
        badgeText: bBadge,
        subtitle: bSub,
        imageUrl: bImage || "/images/site/about-hero.jpg",
        ctaLink: bLink,
        highlights: ["Industrial Grade", "Pan-India Support", "1-Year Warranty"],
      }),
    });
    if (res.ok) {
      notify("Hero banner added!");
      setBTitle("");
      setBSub("");
      setBImage("");
      loadCms();
    }
  }

  async function addGallery(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/cms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        section: "gallery",
        title: gTitle,
        category: gCat,
        imageUrl: gImage || "/images/site/about-hero.jpg",
      }),
    });
    if (res.ok) {
      notify("Gallery item added!");
      setGTitle("");
      setGImage("");
      loadCms();
    }
  }

  async function addBlog(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/cms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        section: "blog",
        title: pTitle,
        excerpt: pExcerpt,
        content: pContent,
        coverImage: pImage || "/images/site/about-hero.jpg",
      }),
    });
    if (res.ok) {
      notify("Blog article published!");
      setPTitle("");
      setPExcerpt("");
      setPContent("");
      setPImage("");
      loadCms();
    }
  }

  async function deleteCms(section: string, id: string) {
    const res = await fetch(`/api/admin/cms?section=${section}&id=${id}`, { method: "DELETE" });
    if (res.ok) {
      notify("Deleted");
      loadCms();
    }
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    const res = await fetch("/api/admin/cms", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ section: "settings", ...settings }),
    });
    if (res.ok) notify("Site settings updated!");
  }

  return (
    <div className="space-y-8">
      {/* Hero Banners CMS */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <h3 className="text-base font-extrabold text-[#152c4e]">Homepage Hero Banners</h3>
        <form onSubmit={addBanner} className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <input
            required
            value={bTitle}
            onChange={(e) => setBTitle(e.target.value)}
            placeholder="Banner Headline *"
            className="rounded-lg border border-slate-300 px-3 py-2"
          />
          <input
            value={bSub}
            onChange={(e) => setBSub(e.target.value)}
            placeholder="Subtitle"
            className="rounded-lg border border-slate-300 px-3 py-2"
          />
          <input
            value={bLink}
            onChange={(e) => setBLink(e.target.value)}
            placeholder="CTA Link (/products?category=...)"
            className="rounded-lg border border-slate-300 px-3 py-2"
          />
          <div className="flex gap-2 md:col-span-2">
            <input
              value={bImage}
              onChange={(e) => setBImage(e.target.value)}
              placeholder="Banner Image URL"
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2"
            />
            <label className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-2 font-bold text-[#152c4e] cursor-pointer">
              <ImagePlus className="h-4 w-4 text-orange-500" /> Upload
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => uploadSingle(e.target.files?.[0], setBImage)}
              />
            </label>
          </div>
          <button
            type="submit"
            className="rounded-lg bg-orange-500 px-4 py-2 font-bold text-white hover:bg-orange-600 cursor-pointer"
          >
            + Add Hero Slide
          </button>
        </form>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {banners.map((b) => (
            <div key={b.id} className="rounded-lg border p-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <img src={b.imageUrl} alt={b.title} className="h-12 w-12 object-contain shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#152c4e] truncate">{b.title}</p>
                  <p className="text-[11px] text-slate-400 truncate">{b.ctaLink}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => deleteCms("banner", b.id)}
                className="text-red-500 p-1 hover:bg-red-50 rounded"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Gallery CMS */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <h3 className="text-base font-extrabold text-[#152c4e]">
          Gallery Manager ({gallery.length} photos)
        </h3>
        <form onSubmit={addGallery} className="flex flex-wrap gap-3 text-xs">
          <input
            required
            value={gTitle}
            onChange={(e) => setGTitle(e.target.value)}
            placeholder="Photo Title *"
            className="flex-1 min-w-[160px] rounded-lg border border-slate-300 px-3 py-2"
          />
          <input
            value={gCat}
            onChange={(e) => setGCat(e.target.value)}
            placeholder="Category"
            className="w-40 rounded-lg border border-slate-300 px-3 py-2"
          />
          <input
            value={gImage}
            onChange={(e) => setGImage(e.target.value)}
            placeholder="Image URL"
            className="flex-1 min-w-[160px] rounded-lg border border-slate-300 px-3 py-2"
          />
          <label className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-2 font-bold text-[#152c4e] cursor-pointer">
            <ImagePlus className="h-4 w-4 text-orange-500" /> Upload
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => uploadSingle(e.target.files?.[0], setGImage)}
            />
          </label>
          <button
            type="submit"
            className="rounded-lg bg-[#152c4e] px-4 py-2 font-bold text-white hover:bg-orange-500 cursor-pointer"
          >
            + Add Photo
          </button>
        </form>
        <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-8 gap-2.5">
          {gallery.map((g) => (
            <div key={g.id} className="relative rounded-lg border p-1.5 bg-slate-50">
              <img src={g.imageUrl} alt={g.title} className="h-16 w-full object-contain" />
              <button
                type="button"
                onClick={() => deleteCms("gallery", g.id)}
                className="absolute -right-1 -top-1 rounded-full bg-red-600 px-1.5 text-[10px] text-white"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Blog CMS */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <h3 className="text-base font-extrabold text-[#152c4e]">Blog Articles CMS</h3>
        <form onSubmit={addBlog} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              required
              value={pTitle}
              onChange={(e) => setPTitle(e.target.value)}
              placeholder="Article Title *"
              className="rounded-lg border border-slate-300 px-3 py-2"
            />
            <div className="flex gap-2">
              <input
                value={pImage}
                onChange={(e) => setPImage(e.target.value)}
                placeholder="Cover Image URL"
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2"
              />
              <label className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-2 font-bold cursor-pointer">
                Upload
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => uploadSingle(e.target.files?.[0], setPImage)}
                />
              </label>
            </div>
          </div>
          <input
            required
            value={pExcerpt}
            onChange={(e) => setPExcerpt(e.target.value)}
            placeholder="Short Excerpt *"
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
          <textarea
            required
            rows={3}
            value={pContent}
            onChange={(e) => setPContent(e.target.value)}
            placeholder="Full Article Content *"
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
          <button
            type="submit"
            className="rounded-lg bg-orange-500 px-5 py-2 font-bold text-white hover:bg-orange-600 cursor-pointer"
          >
            Publish Article
          </button>
        </form>
        <div className="space-y-2">
          {blogs.map((b) => (
            <div
              key={b.id}
              className="flex items-center justify-between rounded-lg border p-3 text-xs"
            >
              <div>
                <p className="font-bold text-[#152c4e]">{b.title}</p>
                <p className="text-slate-500">/{b.slug}</p>
              </div>
              <button
                type="button"
                onClick={() => deleteCms("blog", b.id)}
                className="text-red-500 p-1 hover:bg-red-50 rounded"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Site Settings */}
      {settings && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <h3 className="text-base font-extrabold text-[#152c4e]">
            Company Contact & Storefront Settings
          </h3>
          <form onSubmit={saveSettings} className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-bold text-slate-600 mb-1">Phone Numbers</label>
              <input
                value={settings.phone}
                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">Contact Email</label>
              <input
                value={settings.email}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block font-bold text-slate-600 mb-1">Facility Address</label>
              <input
                value={settings.address}
                onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div className="md:col-span-2 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#152c4e] px-5 py-2 font-bold text-white hover:bg-orange-500 cursor-pointer"
              >
                <Save className="h-4 w-4" /> Save Site Settings
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
