import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAnySession } from "@/lib/auth";

export async function GET() {
  const session = await getAnySession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orders = await prisma.order.findMany({
    where: { userId: session.userId },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    orders: orders.map((o) => ({
      ...o,
      subtotal: Number(o.subtotal),
      gstAmount: Number(o.gstAmount),
      totalAmount: Number(o.totalAmount),
      items: o.items.map((it) => ({
        ...it,
        unitPrice: Number(it.unitPrice),
        lineTotal: Number(it.lineTotal),
      })),
    })),
  });
}
