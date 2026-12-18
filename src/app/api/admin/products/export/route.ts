import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function GET(req: Request) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const format = searchParams.get("format") === "csv" ? "csv" : "xlsx";

  const products = await prisma.product.findMany({
    orderBy: { name: "asc" },
    include: {
      categories: { include: { category: { select: { slug: true } } } },
    },
  });

  const rows = products.map((p) => ({
    id: p.id,
    name: p.name,
    sku: p.sku || "",
    modelCode: p.modelCode || "",
    price: Number(p.price),
    comparePrice: p.comparePrice ? Number(p.comparePrice) : "",
    stock: p.stock,
    inStock: p.inStock,
    isVisible: p.isVisible,
    isFeatured: p.isFeatured,
    category: p.categories.map((c) => c.category.slug).join(", "),
    primaryImage: p.primaryImage,
    shortDesc: p.shortDesc || "",
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Products");

  if (format === "csv") {
    const csv = XLSX.utils.sheet_to_csv(ws);
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="packperfect-products.csv"',
      },
    });
  }

  const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
  return new NextResponse(buf, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="packperfect-products.xlsx"',
    },
  });
}
