import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const quotes = await prisma.quoteRequest.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    quotes: quotes.map((q) => ({
      ...q,
      quotedPrice: q.quotedPrice !== null ? Number(q.quotedPrice) : null,
    })),
  });
}

export async function PATCH(req: Request) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const id = String(body.id || "");
  if (!id) return NextResponse.json({ error: "Quote id required" }, { status: 400 });

  const updated = await prisma.quoteRequest.update({
    where: { id },
    data: {
      ...(body.status ? { status: body.status } : {}),
      ...(body.adminResponse !== undefined ? { adminResponse: body.adminResponse } : {}),
      ...(body.quotedPrice !== undefined
        ? { quotedPrice: body.quotedPrice ? Number(body.quotedPrice) : null }
        : {}),
    },
  });

  return NextResponse.json({
    quote: {
      ...updated,
      quotedPrice: updated.quotedPrice !== null ? Number(updated.quotedPrice) : null,
    },
  });
}
