import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAnySession } from "@/lib/auth";
import {
  createRazorpayGatewayOrder,
  getRazorpayKeyId,
} from "@/lib/razorpay";

export async function POST(req: Request) {
  try {
    const session = await getAnySession();
    const body = await req.json();

    const itemsInput = Array.isArray(body.items) ? body.items : [];
    if (itemsInput.length === 0) {
      return NextResponse.json({ error: "Cart is empty." }, { status: 400 });
    }

    const customerName = String(body.customerName || "").trim();
    const customerPhone = String(body.customerPhone || "").trim();
    const customerEmail = body.customerEmail ? String(body.customerEmail).trim() : null;
    const companyName = body.companyName ? String(body.companyName).trim() : null;
    const gstin = body.gstin ? String(body.gstin).trim().toUpperCase() : null;
    const shippingAddress = String(body.shippingAddress || "").trim();
    const city = String(body.city || "").trim();
    const state = String(body.state || "").trim();
    const pincode = String(body.pincode || "").trim();
    const notes = body.notes ? String(body.notes).trim() : null;

    if (!customerName || !customerPhone || !shippingAddress || !city || !state || !pincode) {
      return NextResponse.json(
        { error: "Please fill in all required shipping fields." },
        { status: 400 }
      );
    }

    const productIds = itemsInput.map((i: { productId: string }) => String(i.productId));
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });
    const productMap = new Map(dbProducts.map((p) => [p.id, p]));

    let subtotal = 0;
    const orderItemsData: {
      productId: string;
      productName: string;
      productImage: string;
      unitPrice: number;
      quantity: number;
      lineTotal: number;
    }[] = [];

    for (const row of itemsInput) {
      const prod = productMap.get(String(row.productId));
      if (!prod) continue;
      const unitPrice = Number(prod.price);
      if (unitPrice <= 0) {
        return NextResponse.json(
          {
            error: `"${prod.name}" is quote-only (no fixed online price). Please use Request Quote for this machine.`,
          },
          { status: 400 }
        );
      }
      const qty = Math.max(1, Number(row.quantity || 1));
      const lineTotal = unitPrice * qty;
      subtotal += lineTotal;
      orderItemsData.push({
        productId: prod.id,
        productName: prod.name,
        productImage: prod.primaryImage,
        unitPrice,
        quantity: qty,
        lineTotal,
      });
    }

    if (orderItemsData.length === 0 || subtotal <= 0) {
      return NextResponse.json(
        { error: "No valid priced items in cart." },
        { status: 400 }
      );
    }

    const gstAmount = Math.round(subtotal * 0.18 * 100) / 100;
    const totalAmount = Math.round((subtotal + gstAmount) * 100) / 100;
    const orderNumber = `PP-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`;

    const rzpOrder = await createRazorpayGatewayOrder({
      amountInRupees: totalAmount,
      receipt: orderNumber,
      notes: {
        customerName,
        customerPhone,
        orderNumber,
      },
    });

    const createdOrder = await prisma.order.create({
      data: {
        orderNumber,
        userId: session?.userId || null,
        customerName,
        customerPhone,
        customerEmail,
        companyName,
        gstin,
        shippingAddress,
        city,
        state,
        pincode,
        subtotal,
        gstAmount,
        totalAmount,
        status: "PENDING",
        paymentStatus: "PENDING",
        razorpayOrderId: rzpOrder.id,
        notes,
        items: {
          create: orderItemsData,
        },
      },
      include: { items: true },
    });

    return NextResponse.json({
      orderId: createdOrder.id,
      orderNumber: createdOrder.orderNumber,
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      mode: rzpOrder.mode,
      razorpayKeyId: getRazorpayKeyId(),
    });
  } catch (err) {
    console.error("Razorpay create-order error:", err);
    return NextResponse.json(
      { error: "Unable to create Razorpay payment order." },
      { status: 500 }
    );
  }
}
