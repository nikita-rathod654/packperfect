import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAnySession } from "@/lib/auth";

export async function GET() {
  const session = await getAnySession();
  if (!session) return NextResponse.json({ items: [] });

  const items = await prisma.wishlistItem.findMany({
    where: { userId: session.userId },
    include: {
      product: {
        include: {
          categories: { include: { category: { select: { id: true, name: true, slug: true } } } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    items: items.map((w) => ({
      id: w.id,
      productId: w.productId,
      product: {
        ...w.product,
        price: Number(w.product.price),
        comparePrice: w.product.comparePrice ? Number(w.product.comparePrice) : null,
        categories: w.product.categories.map((c) => c.category),
      },
    })),
  });
}

export async function POST(req: Request) {
  const session = await getAnySession();
  if (!session) {
    return NextResponse.json({ error: "Please login to save wishlist items." }, { status: 401 });
  }
  const { productId } = await req.json();
  if (!productId) {
    return NextResponse.json({ error: "productId is required." }, { status: 400 });
  }

  const existing = await prisma.wishlistItem.findUnique({
    where: { userId_productId: { userId: session.userId, productId } },
  });

  if (existing) {
    await prisma.wishlistItem.delete({ where: { id: existing.id } });
    return NextResponse.json({ wishlisted: false });
  }

  await prisma.wishlistItem.create({
    data: { userId: session.userId, productId },
  });
  return NextResponse.json({ wishlisted: true });
}
