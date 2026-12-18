import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { slugify } from "@/lib/format";

interface BulkProductInput {
  id?: string;
  name: string;
  sku?: string;
  modelCode?: string;
  price?: number | string;
  comparePrice?: number | string;
  stock?: number | string;
  inStock?: boolean | string;
  isVisible?: boolean | string;
  isFeatured?: boolean | string;
  shortDesc?: string;
  description?: string;
  primaryImage?: string;
  images?: string | { url: string; alt?: string }[];
  category?: string;
  categoryId?: string;
  specifications?: Record<string, string>;
}

function parseBool(val: unknown, fallback: boolean): boolean {
  if (typeof val === "boolean") return val;
  if (typeof val === "string") {
    const v = val.trim().toLowerCase();
    if (["true", "1", "yes", "y"].includes(v)) return true;
    if (["false", "0", "no", "n"].includes(v)) return false;
  }
  return fallback;
}

export async function POST(req: Request) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const rows: BulkProductInput[] = Array.isArray(body.products) ? body.products : [];
    if (rows.length === 0) {
      return NextResponse.json({ error: "No product rows provided." }, { status: 400 });
    }

    const categories = await prisma.category.findMany();
    const catBySlug = new Map(categories.map((c) => [c.slug.toLowerCase(), c.id]));
    const catByName = new Map(categories.map((c) => [c.name.toLowerCase(), c.id]));

    let createdCount = 0;
    let updatedCount = 0;

    for (const row of rows) {
      const name = String(row.name || "").trim();
      if (!name) continue;

      const price = Math.max(0, Number(row.price || 0));
      const comparePrice = row.comparePrice ? Number(row.comparePrice) : null;
      const stock = Math.max(0, Number(row.stock ?? 10));
      const inStock = parseBool(row.inStock, true);
      const isVisible = parseBool(row.isVisible, true);
      const isFeatured = parseBool(row.isFeatured, price > 0);

      let imageList: { url: string; alt: string; sortOrder: number }[] = [];
      if (Array.isArray(row.images)) {
        imageList = row.images.map((im, idx) => ({
          url: typeof im === "string" ? im : im.url,
          alt: name,
          sortOrder: idx,
        }));
      } else if (typeof row.images === "string" && row.images.trim()) {
        imageList = row.images
          .split(/[,\n|]/)
          .map((s) => s.trim())
          .filter(Boolean)
          .map((url, idx) => ({ url, alt: name, sortOrder: idx }));
      }

      const primaryImage =
        String(row.primaryImage || "").trim() ||
        imageList[0]?.url ||
        "/images/site/packperfect-logo.png";

      if (imageList.length === 0) {
        imageList = [{ url: primaryImage, alt: name, sortOrder: 0 }];
      }

      const catIds: string[] = [];
      if (row.categoryId) {
        catIds.push(row.categoryId);
      } else if (row.category) {
        for (const part of String(row.category).split(",")) {
          const key = part.trim().toLowerCase();
          const matched = catBySlug.get(key) || catByName.get(key);
          if (matched && !catIds.includes(matched)) catIds.push(matched);
        }
      }

      const baseSlug = slugify(name);
      const existing = row.id
        ? await prisma.product.findUnique({ where: { id: row.id } })
        : await prisma.product.findUnique({ where: { slug: baseSlug } });

      if (existing) {
        await prisma.product.update({
          where: { id: existing.id },
          data: {
            name,
            sku: row.sku ? String(row.sku).trim() : existing.sku,
            modelCode: row.modelCode ? String(row.modelCode).trim() : existing.modelCode,
            price,
            comparePrice,
            stock,
            inStock,
            isVisible,
            isFeatured,
            shortDesc: row.shortDesc ? String(row.shortDesc).trim() : existing.shortDesc,
            description: row.description ? String(row.description) : existing.description,
            primaryImage,
            images: imageList,
            ...(row.specifications ? { specifications: row.specifications } : {}),
          },
        });
        if (catIds.length > 0) {
          await prisma.productCategory.deleteMany({ where: { productId: existing.id } });
          for (const cid of catIds) {
            await prisma.productCategory.create({
              data: { productId: existing.id, categoryId: cid },
            });
          }
        }
        updatedCount++;
      } else {
        await prisma.product.create({
          data: {
            name,
            slug: baseSlug,
            sku: row.sku ? String(row.sku).trim() : `PA-${baseSlug.slice(0, 8).toUpperCase()}`,
            modelCode: row.modelCode ? String(row.modelCode).trim() : null,
            price,
            comparePrice,
            stock,
            inStock,
            isVisible,
            isFeatured,
            shortDesc: row.shortDesc ? String(row.shortDesc).trim() : name,
            description: row.description ? String(row.description) : `<p>${name}</p>`,
            specifications: row.specifications || {
              "Machine Grade": "Industrial Heavy-Duty",
              Warranty: "1 Year Manufacturer Warranty",
            },
            primaryImage,
            images: imageList,
            categories: {
              create: catIds.map((cid) => ({ categoryId: cid })),
            },
          },
        });
        createdCount++;
      }
    }

    return NextResponse.json({
      ok: true,
      createdCount,
      updatedCount,
      totalProcessed: createdCount + updatedCount,
    });
  } catch (err) {
    console.error("Bulk add error:", err);
    return NextResponse.json({ error: "Bulk import failed." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();

    // Mode 1: Inline multi-row spreadsheet updates
    if (Array.isArray(body.updates)) {
      let count = 0;
      await prisma.$transaction(async (tx) => {
        for (const row of body.updates) {
          if (!row.id) continue;
          const data: Record<string, unknown> = {};
          if (row.name !== undefined) data.name = String(row.name).trim();
          if (row.sku !== undefined) data.sku = row.sku ? String(row.sku).trim() : null;
          if (row.price !== undefined) data.price = Math.max(0, Number(row.price));
          if (row.stock !== undefined) data.stock = Math.max(0, Number(row.stock));
          if (row.inStock !== undefined) data.inStock = Boolean(row.inStock);
          if (row.isVisible !== undefined) data.isVisible = Boolean(row.isVisible);
          if (row.isFeatured !== undefined) data.isFeatured = Boolean(row.isFeatured);
          if (row.primaryImage !== undefined) data.primaryImage = String(row.primaryImage);
          await tx.product.update({ where: { id: row.id }, data });
          count++;
        }
      });
      return NextResponse.json({ ok: true, updatedCount: count });
    }

    // Mode 2: Mass batch action on selected IDs
    const ids: string[] = Array.isArray(body.ids) ? body.ids : [];
    if (ids.length === 0) {
      return NextResponse.json({ error: "Select at least one product." }, { status: 400 });
    }

    const data: Record<string, unknown> = {};
    if (body.price !== undefined && body.price !== "") data.price = Number(body.price);
    if (body.stock !== undefined && body.stock !== "") data.stock = Number(body.stock);
    if (body.inStock !== undefined) data.inStock = Boolean(body.inStock);
    if (body.isVisible !== undefined) data.isVisible = Boolean(body.isVisible);
    if (body.isFeatured !== undefined) data.isFeatured = Boolean(body.isFeatured);

    await prisma.$transaction(async (tx) => {
      if (Object.keys(data).length > 0) {
        await tx.product.updateMany({
          where: { id: { in: ids } },
          data,
        });
      }

      if (body.pricePercentDelta !== undefined && Number(body.pricePercentDelta) !== 0) {
        const multiplier = 1 + Number(body.pricePercentDelta) / 100;
        const targets = await tx.product.findMany({
          where: { id: { in: ids }, price: { gt: 0 } },
          select: { id: true, price: true },
        });
        for (const t of targets) {
          const nextPrice = Math.max(0, Math.round(Number(t.price) * multiplier));
          await tx.product.update({
            where: { id: t.id },
            data: { price: nextPrice },
          });
        }
      }

      if (body.assignCategoryId) {
        for (const pid of ids) {
          await tx.productCategory.upsert({
            where: {
              productId_categoryId: {
                productId: pid,
                categoryId: String(body.assignCategoryId),
              },
            },
            update: {},
            create: { productId: pid, categoryId: String(body.assignCategoryId) },
          });
        }
      }
    });

    return NextResponse.json({ ok: true, updatedCount: ids.length });
  } catch (err) {
    console.error("Bulk update error:", err);
    return NextResponse.json({ error: "Bulk update failed." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const ids: string[] = Array.isArray(body.ids) ? body.ids : [];
    if (ids.length === 0) {
      return NextResponse.json({ error: "No product IDs selected." }, { status: 400 });
    }

    const result = await prisma.product.deleteMany({
      where: { id: { in: ids } },
    });
    return NextResponse.json({ ok: true, deletedCount: result.count });
  } catch (err) {
    console.error("Bulk delete error:", err);
    return NextResponse.json({ error: "Bulk delete failed." }, { status: 500 });
  }
}
