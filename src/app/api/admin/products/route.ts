import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { slugify } from "@/lib/format";

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      categories: {
        include: { category: { select: { id: true, name: true, slug: true } } },
      },
    },
  });

  return NextResponse.json({
    products: products.map((p) => ({
      ...p,
      price: Number(p.price),
      comparePrice: p.comparePrice !== null ? Number(p.comparePrice) : null,
      categories: p.categories.map((c) => c.category),
    })),
  });
}

export async function POST(req: Request) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json({ error: "Product name is required." }, { status: 400 });
    }

    const baseSlug = slugify(body.slug ? String(body.slug) : name);
    const existing = await prisma.product.findUnique({ where: { slug: baseSlug } });
    const finalSlug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const imagesInput = Array.isArray(body.images) ? body.images : [];
    const primaryImage =
      String(body.primaryImage || "").trim() ||
      imagesInput[0]?.url ||
      "/images/site/packperfect-logo.png";

    const images =
      imagesInput.length > 0
        ? imagesInput
        : [{ url: primaryImage, alt: name, sortOrder: 0 }];

    const categoryIds: string[] = Array.isArray(body.categoryIds) ? body.categoryIds : [];

    const created = await prisma.product.create({
      data: {
        name,
        slug: finalSlug,
        sku: body.sku ? String(body.sku).trim() : null,
        modelCode: body.modelCode ? String(body.modelCode).trim() : null,
        shortDesc: body.shortDesc ? String(body.shortDesc).trim() : null,
        description: String(body.description || `<p>${name}</p>`),
        specifications: body.specifications || {},
        price: Number(body.price || 0),
        comparePrice: body.comparePrice ? Number(body.comparePrice) : null,
        stock: Number(body.stock ?? 10),
        inStock: body.inStock !== false,
        isVisible: body.isVisible !== false,
        isFeatured: Boolean(body.isFeatured),
        ribbon: body.ribbon ? String(body.ribbon).trim() : null,
        primaryImage,
        images,
        seoTitle: body.seoTitle || name,
        seoDescription: body.seoDescription || body.shortDesc || name,
        categories: {
          create: categoryIds.map((cid) => ({ categoryId: cid })),
        },
      },
      include: {
        categories: { include: { category: { select: { id: true, name: true, slug: true } } } },
      },
    });

    return NextResponse.json(
      {
        product: {
          ...created,
          price: Number(created.price),
          comparePrice: created.comparePrice ? Number(created.comparePrice) : null,
          categories: created.categories.map((c) => c.category),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Admin create product error:", err);
    return NextResponse.json({ error: "Failed to create product." }, { status: 500 });
  }
}
