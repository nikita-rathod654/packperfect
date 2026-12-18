import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAnySession } from "@/lib/auth";
import { sendInquiryEmail } from "@/lib/mailer";


export async function GET() {
  const session = await getAnySession();
  if (!session) return NextResponse.json({ quotes: [] });

  const quotes = await prisma.quoteRequest.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({
    quotes: quotes.map((q) => ({
      ...q,
      quotedPrice: q.quotedPrice !== null ? Number(q.quotedPrice) : null,
    })),
  });
}

export async function POST(req: Request) {
  try {
    const session = await getAnySession();
    const body = await req.json();
    const customerName = String(body.customerName || "").trim();
    const phone = String(body.phone || "").trim();
    const email = body.email ? String(body.email).trim() : null;
    const companyName = body.companyName ? String(body.companyName).trim() : null;
    const productId = body.productId ? String(body.productId) : null;
    const productName = body.productName ? String(body.productName).trim() : null;
    const quantity = Math.max(1, Number(body.quantity || 1));
    const message = String(body.message || "").trim();

    if (!customerName || !phone || !message) {
      return NextResponse.json(
        { error: "Name, phone number, and requirement message are required." },
        { status: 400 }
      );
    }

    const quoteNumber = `RFQ-${Date.now().toString().slice(-6)}`;
    const quote = await prisma.quoteRequest.create({
      data: {
        quoteNumber,
        userId: session?.userId || null,
        productId,
        productName,
        customerName,
        phone,
        email,
        companyName,
        quantity,
        message,
        status: "NEW",
      },
    });
try {
  await sendInquiryEmail({
    quoteNumber: quote.quoteNumber,
    customerName: quote.customerName,
    email: quote.email,
    phone: quote.phone,
    productName: quote.productName,
    quantity: quote.quantity,
    message: quote.message,
  });
} catch (err) {
  console.error("Inquiry email failed:", err); // don't fail the request
}




    return NextResponse.json({ quote }, { status: 201 });
  } catch (err) {
    console.error("Create quote error:", err);
    return NextResponse.json({ error: "Failed to submit quote request." }, { status: 500 });
  }
}
