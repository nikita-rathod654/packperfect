import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAnySession } from "@/lib/auth";

export async function GET() {
  const session = await getAnySession();
  if (!session) return NextResponse.json({ items: [] });

  const items = await prisma.cartItem.findMany({
    where: { userId: session.userId },
    include: { product: true },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({
    items: items.map((c) => ({
      productId: c.productId,
      slug: c.product.slug,
      name: c.product.name,
      price: Number(c.product.price),
      primaryImage: c.product.primaryImage,
      quantity: c.quantity,
      sku: c.product.sku,
    })),
  });
}

export async function POST(req: Request) {
  const session = await getAnySession();
  if (!session) return NextResponse.json({ ok: true, guestOnly: true });

  const body = await req.json();
  // Support syncing multiple items or adding single item
  if (Array.isArray(body.syncItems)) {
    for (const item of body.syncItems) {
      if (!item.productId) continue;
      const qty = Math.max(1, Number(item.quantity || 1));
      await prisma.cartItem.upsert({
        where: { userId_productId: { userId: session.userId, productId: item.productId } },
        update: { quantity: qty },
        create: { userId: session.userId, productId: item.productId, quantity: qty },
      });
    }
    return NextResponse.json({ ok: true });
  }

  const productId = String(body.productId || "");
  const quantity = Math.max(1, Number(body.quantity || 1));
  if (!productId) {
    return NextResponse.json({ error: "productId required" }, { status: 400 });
  }

  const existing = await prisma.cartItem.findUnique({
    where: { userId_productId: { userId: session.userId, productId } },
  });
  if (existing) {
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: existing.quantity + quantity },
    });
  } else {
    await prisma.cartItem.create({
      data: { userId: session.userId, productId, quantity },
    });
  }
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: Request) {
  const session = await getAnySession();
  if (!session) return NextResponse.json({ ok: true, guestOnly: true });

  const { productId, quantity } = await req.json();
  if (!productId) return NextResponse.json({ error: "productId required" }, { status: 400 });

  if (Number(quantity) <= 0) {
    await prisma.cartItem.deleteMany({
      where: { userId: session.userId, productId },
    });
  } else {
    await prisma.cartItem.upsert({
      where: { userId_productId: { userId: session.userId, productId } },
      update: { quantity: Number(quantity) },
      create: { userId: session.userId, productId, quantity: Number(quantity) },
    });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const session = await getAnySession();
  if (!session) return NextResponse.json({ ok: true });

  const { searchParams } = new URL(req.url);
  const productId = searchParams.get("productId");
  if (productId) {
    await prisma.cartItem.deleteMany({
      where: { userId: session.userId, productId },
    });
  } else {
    await prisma.cartItem.deleteMany({ where: { userId: session.userId } });
  }
  return NextResponse.json({ ok: true });
}
