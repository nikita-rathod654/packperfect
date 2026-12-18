import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession, getUserSession } from "@/lib/auth";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const userSession = await getUserSession();
  const adminSession = await getAdminSession();

  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const isOwner = userSession && order.userId === userSession.userId;
  if (!adminSession && !isOwner && order.userId !== null) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({
    order: {
      ...order,
      subtotal: Number(order.subtotal),
      gstAmount: Number(order.gstAmount),
      totalAmount: Number(order.totalAmount),
      items: order.items.map((it) => ({
        ...it,
        unitPrice: Number(it.unitPrice),
        lineTotal: Number(it.lineTotal),
      })),
    },
  });
}
