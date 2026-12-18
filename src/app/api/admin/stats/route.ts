import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [
    totalProducts,
    pricedProducts,
    lowStockProducts,
    totalCategories,
    totalOrders,
    paidOrders,
    newQuotes,
    totalUsers,
    recentOrders,
  ] = await Promise.all([
    prisma.product.count(),
    prisma.product.count({ where: { price: { gt: 0 } } }),
    prisma.product.count({ where: { stock: { lte: 3 } } }),
    prisma.category.count(),
    prisma.order.count(),
    prisma.order.findMany({ where: { paymentStatus: "PAID" }, select: { totalAmount: true } }),
    prisma.quoteRequest.count({ where: { status: "NEW" } }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        orderNumber: true,
        customerName: true,
        totalAmount: true,
        status: true,
        paymentStatus: true,
        createdAt: true,
      },
    }),
  ]);

  const totalRevenue = paidOrders.reduce((sum, o) => sum + Number(o.totalAmount), 0);

  return NextResponse.json({
    kpis: {
      totalProducts,
      pricedProducts,
      lowStockProducts,
      totalCategories,
      totalOrders,
      paidOrdersCount: paidOrders.length,
      totalRevenue,
      newQuotes,
      totalUsers,
    },
    recentOrders: recentOrders.map((o) => ({ ...o, totalAmount: Number(o.totalAmount) })),
  });
}
