import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  try {
    const body = await req.json();
    const data: Record<string, unknown> = {};

    if (body.name !== undefined) data.name = String(body.name).trim();
    if (body.sku !== undefined) data.sku = body.sku ? String(body.sku).trim() : null;
    if (body.modelCode !== undefined)
      data.modelCode = body.modelCode ? String(body.modelCode).trim() : null;
    if (body.shortDesc !== undefined)
      data.shortDesc = body.shortDesc ? String(body.shortDesc).trim() : null;
    if (body.description !== undefined) data.description = String(body.description);
    if (body.specifications !== undefined) data.specifications = body.specifications;
    if (body.price !== undefined) data.price = Number(body.price);
    if (body.comparePrice !== undefined)
      data.comparePrice = body.comparePrice ? Number(body.comparePrice) : null;
    if (body.stock !== undefined) data.stock = Number(body.stock);
    if (body.inStock !== undefined) data.inStock = Boolean(body.inStock);
    if (body.isVisible !== undefined) data.isVisible = Boolean(body.isVisible);
    if (body.isFeatured !== undefined) data.isFeatured = Boolean(body.isFeatured);
    if (body.ribbon !== undefined) data.ribbon = body.ribbon ? String(body.ribbon).trim() : null;
    if (body.primaryImage !== undefined) data.primaryImage = String(body.primaryImage);
    if (body.images !== undefined) data.images = body.images;

    const updated = await prisma.$transaction(async (tx) => {
      if (Array.isArray(body.categoryIds)) {
        await tx.productCategory.deleteMany({ where: { productId: id } });
        for (const cid of body.categoryIds) {
          await tx.productCategory.create({ data: { productId: id, categoryId: String(cid) } });
        }
      }
      return tx.product.update({
        where: { id },
        data,
        include: {
          categories: { include: { category: { select: { id: true, name: true, slug: true } } } },
        },
      });
    });

    return NextResponse.json({
      product: {
        ...updated,
        price: Number(updated.price),
        comparePrice: updated.comparePrice ? Number(updated.comparePrice) : null,
        categories: updated.categories.map((c) => c.category),
      },
    });
  } catch (err) {
    console.error("Admin update product error:", err);
    return NextResponse.json({ error: "Failed to update product." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  try {
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("Admin delete product error:", err);
    return NextResponse.json({ error: "Failed to delete product." }, { status: 500 });
  }
}
