"use client";

import React, { useMemo, useState } from "react";
import * as XLSX from "xlsx";
import {
  Plus,
  Trash2,
  Edit3,
  Upload,
  Download,
  Save,
  Search,
  FileSpreadsheet,
  X,
  CheckSquare,
  ImagePlus,
} from "lucide-react";
import { formatExactINR } from "@/lib/format";
import type { CategoryDTO, ProductDTO } from "@/types/store";

interface AdminProductsPanelProps {
  products: ProductDTO[];
  categories: CategoryDTO[];
  onRefresh: () => Promise<void>;
  notify: (msg: string) => void;
}

interface BulkAddRow {
  name: string;
  sku: string;
  price: string;
  stock: string;
  category: string;
  primaryImage: string;
  shortDesc: string;
}

export function AdminProductsPanel({
  products,
  categories,
  onRefresh,
  notify,
}: AdminProductsPanelProps) {
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Inline Spreadsheet Edit Mode
  const [gridEditMode, setGridEditMode] = useState(false);
  const [rowEdits, setRowEdits] = useState<
    Record<string, { name: string; sku: string; price: string; stock: string; isVisible: boolean }>
  >({});

  // Bulk Update Action Controls
  const [bulkPrice, setBulkPrice] = useState("");
  const [bulkPercent, setBulkPercent] = useState("");
  const [bulkStock, setBulkStock] = useState("");
  const [bulkCatId, setBulkCatId] = useState("");

  // Single Product Create/Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState("");
  const [formSku, setFormSku] = useState("");
  const [formModel, setFormModel] = useState("");
  const [formPrice, setFormPrice] = useState("0");
  const [formStock, setFormStock] = useState("10");
  const [formShortDesc, setFormShortDesc] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formPrimaryImg, setFormPrimaryImg] = useState("");
  const [formExtraImgs, setFormExtraImgs] = useState<string[]>([]);
  const [formCatIds, setFormCatIds] = useState<string[]>([]);
  const [formVisible, setFormVisible] = useState(true);
  const [formFeatured, setFormFeatured] = useState(false);
  const [uploadingImgs, setUploadingImgs] = useState(false);

  // Bulk Add / Excel Import Modal
  const [bulkAddOpen, setBulkAddOpen] = useState(false);
  const [bulkRows, setBulkRows] = useState<BulkAddRow[]>([
    { name: "", sku: "", price: "0", stock: "10", category: "filler", primaryImage: "", shortDesc: "" },
  ]);
  const [busy, setBusy] = useState(false);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchSearch =
        !search.trim() ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        (p.sku || "").toLowerCase().includes(search.toLowerCase());
      const matchCat =
        catFilter === "all" || p.categories.some((c) => c.id === catFilter);
      return matchSearch && matchCat;
    });
  }, [products, search, catFilter]);

  function toggleSelectAll() {
    if (selectedIds.length === filtered.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map((p) => p.id));
    }
  }

  function toggleSelect(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function openCreateModal() {
    setEditingId(null);
    setFormName("");
    setFormSku("");
    setFormModel("");
    setFormPrice("0");
    setFormStock("10");
    setFormShortDesc("");
    setFormDesc("");
    setFormPrimaryImg("");
    setFormExtraImgs([]);
    setFormCatIds(categories[0] ? [categories[0].id] : []);
    setFormVisible(true);
    setFormFeatured(false);
    setModalOpen(true);
  }

  function openEditModal(p: ProductDTO) {
    setEditingId(p.id);
    setFormName(p.name);
    setFormSku(p.sku || "");
    setFormModel(p.modelCode || "");
    setFormPrice(String(p.price));
    setFormStock(String(p.stock));
    setFormShortDesc(p.shortDesc || "");
    setFormDesc(p.description || "");
    setFormPrimaryImg(p.primaryImage);
    setFormExtraImgs(p.images.map((im) => im.url));
    setFormCatIds(p.categories.map((c) => c.id));
    setFormVisible(p.isVisible);
    setFormFeatured(p.isFeatured);
    setModalOpen(true);
  }

  async function handleImageFilesUpload(files: FileList | null, targetRowIdx?: number) {
    if (!files || files.length === 0) return;
    setUploadingImgs(true);
    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append("files", f));
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Upload failed");
        return;
      }
      const urls: string[] = data.urls || [];
      if (targetRowIdx !== undefined) {
        setBulkRows((prev) =>
          prev.map((r, idx) =>
            idx === targetRowIdx ? { ...r, primaryImage: urls[0] || r.primaryImage } : r
          )
        );
      } else {
        setFormExtraImgs((prev) => [...new Set([...prev, ...urls])]);
        if (!formPrimaryImg && urls[0]) setFormPrimaryImg(urls[0]);
      }
      notify(`Uploaded ${urls.length} image(s)`);
    } finally {
      setUploadingImgs(false);
    }
  }

  async function saveSingleProduct(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const allImgs = [...new Set([formPrimaryImg, ...formExtraImgs].filter(Boolean))].map(
        (url, idx) => ({ url, alt: formName, sortOrder: idx })
      );
      const payload = {
        name: formName,
        sku: formSku,
        modelCode: formModel,
        price: Number(formPrice || 0),
        stock: Number(formStock || 0),
        shortDesc: formShortDesc,
        description: formDesc || `<p>${formShortDesc || formName}</p>`,
        primaryImage: formPrimaryImg || allImgs[0]?.url || "/images/site/packperfect-logo.png",
        images: allImgs,
        categoryIds: formCatIds,
        isVisible: formVisible,
        isFeatured: formFeatured,
      };

      const url = editingId ? `/api/admin/products/${editingId}` : "/api/admin/products";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        notify(editingId ? "Product updated!" : "Product created!");
        setModalOpen(false);
        await onRefresh();
      } else {
        const d = await res.json();
        notify(d.error || "Failed to save product");
      }
    } finally {
      setBusy(false);
    }
  }

  async function deleteSingleProduct(id: string, name: string) {
    if (!confirm(`Delete "${name}"?`)) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      notify("Product deleted");
      await onRefresh();
    }
  }

  async function handleBulkDelete() {
    if (selectedIds.length === 0) return;
    if (!confirm(`Permanently delete ${selectedIds.length} selected product(s)?`)) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/products/bulk", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: selectedIds }),
      });
      if (res.ok) {
        notify(`Deleted ${selectedIds.length} product(s)`);
        setSelectedIds([]);
        await onRefresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleBulkBatchUpdate() {
    if (selectedIds.length === 0) return;
    setBusy(true);
    try {
      const payload: Record<string, unknown> = { ids: selectedIds };
      if (bulkPrice !== "") payload.price = Number(bulkPrice);
      if (bulkPercent !== "") payload.pricePercentDelta = Number(bulkPercent);
      if (bulkStock !== "") payload.stock = Number(bulkStock);
      if (bulkCatId !== "") payload.assignCategoryId = bulkCatId;

      const res = await fetch("/api/admin/products/bulk", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        notify(`Bulk updated ${selectedIds.length} product(s)`);
        setBulkPrice("");
        setBulkPercent("");
        setBulkStock("");
        setBulkCatId("");
        await onRefresh();
      }
    } finally {
      setBusy(false);
    }
  }

  function enterGridEditMode() {
    const map: Record<
      string,
      { name: string; sku: string; price: string; stock: string; isVisible: boolean }
    > = {};
    for (const p of products) {
      map[p.id] = {
        name: p.name,
        sku: p.sku || "",
        price: String(p.price),
        stock: String(p.stock),
        isVisible: p.isVisible,
      };
    }
    setRowEdits(map);
    setGridEditMode(true);
  }

  async function saveGridEdits() {
    setBusy(true);
    try {
      const updates = Object.entries(rowEdits).map(([id, val]) => ({
        id,
        name: val.name,
        sku: val.sku,
        price: Number(val.price || 0),
        stock: Number(val.stock || 0),
        isVisible: val.isVisible,
      }));
      const res = await fetch("/api/admin/products/bulk", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates }),
      });
      if (res.ok) {
        notify(`Saved ${updates.length} product rows!`);
        setGridEditMode(false);
        await onRefresh();
      }
    } finally {
      setBusy(false);
    }
  }

  function handleSpreadsheetFile(file: File | undefined) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const data = new Uint8Array(ev.target?.result as ArrayBuffer);
      const wb = XLSX.read(data, { type: "array" });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet);
      const mapped: BulkAddRow[] = json.map((r) => ({
        name: String(r.name || r.Name || "").trim(),
        sku: String(r.sku || r.SKU || ""),
        price: String(r.price ?? r.Price ?? 0),
        stock: String(r.stock ?? r.Stock ?? 10),
        category: String(r.category || r.Category || "filler"),
        primaryImage: String(r.primaryImage || r.image || r.Image || ""),
        shortDesc: String(r.shortDesc || r.description || ""),
      }));
      if (mapped.length > 0) {
        setBulkRows(mapped);
        notify(`Loaded ${mapped.length} rows from ${file.name}`);
      }
    };
    reader.readAsArrayBuffer(file);
  }

  async function submitBulkImport() {
    const validRows = bulkRows.filter((r) => r.name.trim());
    if (validRows.length === 0) {
      notify("Enter at least one product name.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/admin/products/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ products: validRows }),
      });
      const data = await res.json();
      if (res.ok) {
        notify(
          `Bulk import complete: ${data.createdCount} added, ${data.updatedCount} updated!`
        );
        setBulkAddOpen(false);
        setBulkRows([
          { name: "", sku: "", price: "0", stock: "10", category: "filler", primaryImage: "", shortDesc: "" },
        ]);
        await onRefresh();
      } else {
        notify(data.error || "Bulk import failed");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[260px]">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search machine or SKU..."
              className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-xs focus:border-orange-500 focus:outline-none"
            />
          </div>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-[#152c4e]"
          >
            <option value="all">All Categories ({products.length})</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-orange-600 cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Add Product
          </button>
          <button
            type="button"
            onClick={() => setBulkAddOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#152c4e] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0e1e38] cursor-pointer"
          >
            <FileSpreadsheet className="h-4 w-4" /> Bulk Add / CSV-Excel Import
          </button>
          {!gridEditMode ? (
            <button
              type="button"
              onClick={enterGridEditMode}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-[#152c4e] hover:border-orange-400 cursor-pointer"
            >
              <Edit3 className="h-4 w-4" /> Inline Bulk Edit
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={busy}
                onClick={saveGridEdits}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
              >
                <Save className="h-4 w-4" /> Save All Rows
              </button>
              <button
                type="button"
                onClick={() => setGridEditMode(false)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              window.location.href = "/api/admin/products/export?format=xlsx";
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <Download className="h-4 w-4" /> Export Excel
          </button>
        </div>
      </div>

      {/* Multi-Select Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-orange-300 bg-orange-50 p-3.5 text-xs">
          <span className="inline-flex items-center gap-1.5 font-extrabold text-[#152c4e]">
            <CheckSquare className="h-4 w-4 text-orange-600" />
            {selectedIds.length} Selected:
          </span>

          <input
            type="number"
            value={bulkPrice}
            onChange={(e) => setBulkPrice(e.target.value)}
            placeholder="Set Fixed Price ₹"
            className="w-32 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
          />
          <input
            type="number"
            value={bulkPercent}
            onChange={(e) => setBulkPercent(e.target.value)}
            placeholder="Adjust Price %"
            className="w-28 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
          />
          <input
            type="number"
            value={bulkStock}
            onChange={(e) => setBulkStock(e.target.value)}
            placeholder="Set Stock"
            className="w-24 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
          />
          <select
            value={bulkCatId}
            onChange={(e) => setBulkCatId(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
          >
            <option value="">+ Assign Category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={busy}
            onClick={handleBulkBatchUpdate}
            className="rounded-lg bg-[#152c4e] px-3.5 py-1.5 font-bold text-white hover:bg-orange-500 cursor-pointer"
          >
            Apply Bulk Update
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={handleBulkDelete}
            className="ml-auto inline-flex items-center gap-1 rounded-lg bg-red-600 px-3.5 py-1.5 font-bold text-white hover:bg-red-700 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" /> Bulk Delete ({selectedIds.length})
          </button>
        </div>
      )}

      {/* Products Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full min-w-[820px] text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase">
            <tr>
              <th className="p-3 text-left w-10">
                <input
                  type="checkbox"
                  checked={filtered.length > 0 && selectedIds.length === filtered.length}
                  onChange={toggleSelectAll}
                />
              </th>
              <th className="p-3 text-left">Machine</th>
              <th className="p-3 text-left">SKU</th>
              <th className="p-3 text-left">Category</th>
              <th className="p-3 text-right">Price (₹)</th>
              <th className="p-3 text-center">Stock</th>
              <th className="p-3 text-center">Visible</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((p) => {
              const edit = rowEdits[p.id];
              return (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="p-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(p.id)}
                      onChange={() => toggleSelect(p.id)}
                    />
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.primaryImage}
                        alt={p.name}
                        className="h-10 w-10 rounded border border-slate-200 object-contain bg-white p-0.5 shrink-0"
                      />
                      {gridEditMode && edit ? (
                        <input
                          value={edit.name}
                          onChange={(e) =>
                            setRowEdits((prev) => ({
                              ...prev,
                              [p.id]: { ...edit, name: e.target.value },
                            }))
                          }
                          className="w-56 rounded border border-slate-300 px-2 py-1 text-xs font-semibold"
                        />
                      ) : (
                        <span className="font-bold text-[#152c4e] line-clamp-1 max-w-xs">
                          {p.name}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="p-3 font-mono text-slate-500">
                    {gridEditMode && edit ? (
                      <input
                        value={edit.sku}
                        onChange={(e) =>
                          setRowEdits((prev) => ({
                            ...prev,
                            [p.id]: { ...edit, sku: e.target.value },
                          }))
                        }
                        className="w-28 rounded border border-slate-300 px-2 py-1 text-xs"
                      />
                    ) : (
                      p.sku || "-"
                    )}
                  </td>
                  <td className="p-3 text-slate-600">
                    {p.categories.map((c) => c.name).join(", ") || "Uncategorized"}
                  </td>
                  <td className="p-3 text-right font-bold text-[#152c4e]">
                    {gridEditMode && edit ? (
                      <input
                        type="number"
                        value={edit.price}
                        onChange={(e) =>
                          setRowEdits((prev) => ({
                            ...prev,
                            [p.id]: { ...edit, price: e.target.value },
                          }))
                        }
                        className="w-28 rounded border border-slate-300 px-2 py-1 text-right"
                      />
                    ) : p.price > 0 ? (
                      formatExactINR(p.price)
                    ) : (
                      <span className="text-orange-600">Quote Only</span>
                    )}
                  </td>
                  <td className="p-3 text-center">
                    {gridEditMode && edit ? (
                      <input
                        type="number"
                        value={edit.stock}
                        onChange={(e) =>
                          setRowEdits((prev) => ({
                            ...prev,
                            [p.id]: { ...edit, stock: e.target.value },
                          }))
                        }
                        className="w-16 rounded border border-slate-300 px-2 py-1 text-center"
                      />
                    ) : (
                      <span
                        className={`rounded-full px-2 py-0.5 font-bold ${
                          p.stock <= 3
                            ? "bg-red-50 text-red-600"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {p.stock}
                      </span>
                    )}
                  </td>
                  <td className="p-3 text-center">
                    {gridEditMode && edit ? (
                      <input
                        type="checkbox"
                        checked={edit.isVisible}
                        onChange={(e) =>
                          setRowEdits((prev) => ({
                            ...prev,
                            [p.id]: { ...edit, isVisible: e.target.checked },
                          }))
                        }
                      />
                    ) : (
                      <span
                        className={`rounded-full px-2 py-0.5 font-semibold ${
                          p.isVisible
                            ? "bg-blue-50 text-[#152c4e]"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {p.isVisible ? "Live" : "Hidden"}
                      </span>
                    )}
                  </td>
                  <td className="p-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(p)}
                        className="rounded border border-slate-200 p-1.5 text-[#152c4e] hover:border-orange-400 cursor-pointer"
                        title="Edit"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSingleProduct(p.id, p.name)}
                        className="rounded border border-slate-200 p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Single Product Modal with Image Upload */}
      {modalOpen && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-slate-900/60 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-8">
            <div className="flex items-center justify-between bg-[#152c4e] px-6 py-4 text-white">
              <h3 className="font-bold text-base">
                {editingId ? "Edit Packaging Machine" : "Add New Packaging Machine"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded p-1 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={saveSingleProduct} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Machine Name *
                  </label>
                  <input
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">SKU</label>
                  <input
                    value={formSku}
                    onChange={(e) => setFormSku(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Model Code</label>
                  <input
                    value={formModel}
                    onChange={(e) => setFormModel(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Price ₹ (0 = Quote Only)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Stock Qty</label>
                  <input
                    type="number"
                    min={0}
                    value={formStock}
                    onChange={(e) => setFormStock(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Product Images (Upload Local Files or Paste URL)
                </label>
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  <label className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 border border-slate-300 px-3 py-2 text-xs font-bold text-[#152c4e] hover:bg-slate-200 cursor-pointer">
                    <ImagePlus className="h-4 w-4 text-orange-500" />
                    {uploadingImgs ? "Uploading..." : "Upload Product Images"}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => handleImageFilesUpload(e.target.files)}
                    />
                  </label>
                  <input
                    value={formPrimaryImg}
                    onChange={(e) => setFormPrimaryImg(e.target.value)}
                    placeholder="Or paste primary image URL (/images/...)"
                    className="flex-1 min-w-[200px] rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
                {formExtraImgs.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formExtraImgs.map((u) => (
                      <div key={u} className="relative h-14 w-14 rounded border p-1 bg-white">
                        <img src={u} alt="" className="h-full w-full object-contain" />
                        <button
                          type="button"
                          onClick={() => {
                            setFormExtraImgs((prev) => prev.filter((x) => x !== u));
                            if (formPrimaryImg === u) setFormPrimaryImg("");
                          }}
                          className="absolute -right-1.5 -top-1.5 rounded-full bg-red-600 px-1 text-[10px] text-white"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Categories</label>
                <div className="flex flex-wrap gap-2 max-h-28 overflow-y-auto p-2 border border-slate-200 rounded-lg">
                  {categories.map((c) => (
                    <label key={c.id} className="inline-flex items-center gap-1.5 text-xs">
                      <input
                        type="checkbox"
                        checked={formCatIds.includes(c.id)}
                        onChange={(e) =>
                          setFormCatIds((prev) =>
                            e.target.checked
                              ? [...prev, c.id]
                              : prev.filter((id) => id !== c.id)
                          )
                        }
                      />
                      {c.name}
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Short Summary
                </label>
                <input
                  value={formShortDesc}
                  onChange={(e) => setFormShortDesc(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Description (HTML or Plain Text)
                </label>
                <textarea
                  rows={4}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex gap-6 text-xs font-bold text-[#152c4e]">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formVisible}
                    onChange={(e) => setFormVisible(e.target.checked)}
                  />
                  Visible on Storefront
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formFeatured}
                    onChange={(e) => setFormFeatured(e.target.checked)}
                  />
                  Featured on Homepage
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-lg bg-orange-500 px-5 py-2 text-xs font-bold text-white hover:bg-orange-600 cursor-pointer"
                >
                  {busy ? "Saving..." : editingId ? "Update Machine" : "Create Machine"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Add / CSV-Excel Import Modal */}
      {bulkAddOpen && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-5xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between bg-[#152c4e] px-6 py-4 text-white">
              <div>
                <h3 className="font-bold text-base">Bulk Add Products & Excel/CSV Import</h3>
                <p className="text-xs text-slate-300">
                  Upload a .xlsx / .csv file or enter multiple machines + images in the grid below
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBulkAddOpen(false)}
                className="rounded p-1 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[78vh] overflow-y-auto">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-orange-300 bg-orange-50/50 p-4">
                <label className="inline-flex items-center gap-2 rounded-lg bg-[#152c4e] px-4 py-2 text-xs font-bold text-white hover:bg-orange-500 cursor-pointer">
                  <Upload className="h-4 w-4" />
                  Upload CSV or Excel (.xlsx)
                  <input
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    className="hidden"
                    onChange={(e) => handleSpreadsheetFile(e.target.files?.[0])}
                  />
                </label>
                <div className="flex items-center gap-3 text-xs">
                  <span className="text-slate-600">
                    Columns: <code>name, sku, price, stock, category, primaryImage, shortDesc</code>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setBulkRows((prev) => [
                        ...prev,
                        {
                          name: "",
                          sku: "",
                          price: "0",
                          stock: "10",
                          category: "filler",
                          primaryImage: "",
                          shortDesc: "",
                        },
                      ])
                    }
                    className="rounded-lg border border-[#152c4e] px-3 py-1.5 font-bold text-[#152c4e] hover:bg-slate-100 cursor-pointer"
                  >
                    + Add Row
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full min-w-[760px] text-xs">
                  <thead className="bg-slate-50 border-b text-slate-600">
                    <tr>
                      <th className="p-2 text-left">Name *</th>
                      <th className="p-2 text-left">SKU</th>
                      <th className="p-2 text-left">Category Slug</th>
                      <th className="p-2 text-right">Price ₹</th>
                      <th className="p-2 text-center">Stock</th>
                      <th className="p-2 text-left">Image (URL or Upload)</th>
                      <th className="p-2 text-center">Del</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {bulkRows.map((row, idx) => (
                      <tr key={idx}>
                        <td className="p-2">
                          <input
                            value={row.name}
                            onChange={(e) =>
                              setBulkRows((prev) =>
                                prev.map((r, i) => (i === idx ? { ...r, name: e.target.value } : r))
                              )
                            }
                            placeholder="Machine Name"
                            className="w-full rounded border border-slate-300 px-2 py-1"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            value={row.sku}
                            onChange={(e) =>
                              setBulkRows((prev) =>
                                prev.map((r, i) => (i === idx ? { ...r, sku: e.target.value } : r))
                              )
                            }
                            placeholder="PA-101"
                            className="w-24 rounded border border-slate-300 px-2 py-1"
                          />
                        </td>
                        <td className="p-2">
                          <select
                            value={row.category}
                            onChange={(e) =>
                              setBulkRows((prev) =>
                                prev.map((r, i) =>
                                  i === idx ? { ...r, category: e.target.value } : r
                                )
                              )
                            }
                            className="rounded border border-slate-300 px-2 py-1"
                          >
                            {categories.map((c) => (
                              <option key={c.id} value={c.slug}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="p-2">
                          <input
                            type="number"
                            value={row.price}
                            onChange={(e) =>
                              setBulkRows((prev) =>
                                prev.map((r, i) => (i === idx ? { ...r, price: e.target.value } : r))
                              )
                            }
                            className="w-24 rounded border border-slate-300 px-2 py-1 text-right"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="number"
                            value={row.stock}
                            onChange={(e) =>
                              setBulkRows((prev) =>
                                prev.map((r, i) => (i === idx ? { ...r, stock: e.target.value } : r))
                              )
                            }
                            className="w-16 rounded border border-slate-300 px-2 py-1 text-center"
                          />
                        </td>
                        <td className="p-2">
                          <div className="flex items-center gap-1.5">
                            <input
                              value={row.primaryImage}
                              onChange={(e) =>
                                setBulkRows((prev) =>
                                  prev.map((r, i) =>
                                    i === idx ? { ...r, primaryImage: e.target.value } : r
                                  )
                                )
                              }
                              placeholder="/images/..."
                              className="w-36 rounded border border-slate-300 px-2 py-1"
                            />
                            <label className="rounded bg-slate-100 px-2 py-1 font-bold text-[#152c4e] cursor-pointer hover:bg-slate-200">
                              Upload
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => handleImageFilesUpload(e.target.files, idx)}
                              />
                            </label>
                          </div>
                        </td>
                        <td className="p-2 text-center">
                          <button
                            type="button"
                            onClick={() =>
                              setBulkRows((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="text-red-500 hover:text-red-700"
                          >
                            ✕
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setBulkAddOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={submitBulkImport}
                  className="rounded-lg bg-orange-500 px-6 py-2 text-xs font-bold text-white hover:bg-orange-600 cursor-pointer"
                >
                  {busy ? "Importing..." : `Import ${bulkRows.filter((r) => r.name.trim()).length} Machine(s)`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
