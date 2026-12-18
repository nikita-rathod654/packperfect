import { NextResponse } from "next/server";
import { getProducts } from "@/lib/store-data";
import { prisma } from "@/lib/prisma";
import { getAnySession } from "@/lib/auth";

export async function GET(req: Request) {
  const session = await getAnySession();
  if (!session) {
    return NextResponse.json(
      { error: "Authentication required to access products." },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(req.url);
  const ids = searchParams.get("ids");
  if (ids) {
    const idList = ids.split(",").map((s) => s.trim()).filter(Boolean);
    const rows = await prisma.product.findMany({
      where: { id: { in: idList } },
      include: {
        categories: {
          include: { category: { select: { id: true, name: true, slug: true } } },
        },
      },
    });
    return NextResponse.json({
      products: rows.map((p) => ({
        ...p,
        price: Number(p.price),
        comparePrice: p.comparePrice !== null ? Number(p.comparePrice) : null,
        categories: p.categories.map((c) => c.category),
      })),
    });
  }

  const category = searchParams.get("category") || undefined;
  const q = searchParams.get("q") || undefined;
  const sort = (searchParams.get("sort") as "newest" | "price_asc" | "price_desc" | "name") || "newest";
  const products = await getProducts({ categorySlug: category, query: q, sort });
  return NextResponse.json({ products });
}
