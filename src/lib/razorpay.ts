import crypto from "node:crypto";
import Razorpay from "razorpay";

export function getRazorpayKeyId(): string {
  return (
    process.env.RAZORPAY_KEY_ID ||
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
    "rzp_test_placeholder"
  );
}

export function getRazorpaySecret(): string {
  return process.env.RAZORPAY_KEY_SECRET || "razorpay_secret_placeholder";
}

export function isRazorpayLiveConfigured(): boolean {
  const key = getRazorpayKeyId();
  const secret = getRazorpaySecret();
  return (
    Boolean(key) &&
    Boolean(secret) &&
    !key.includes("placeholder") &&
    !key.includes("xxxx") &&
    !secret.includes("placeholder") &&
    !secret.includes("xxxx")
  );
}

export async function createRazorpayGatewayOrder(params: {
  amountInRupees: number;
  receipt: string;
  notes?: Record<string, string>;
}) {
  const amountPaise = Math.round(params.amountInRupees * 100);

  if (!isRazorpayLiveConfigured()) {
    return {
      mode: "SANDBOX_DEMO" as const,
      id: `order_demo_${crypto.randomBytes(8).toString("hex")}`,
      amount: amountPaise,
      currency: "INR",
      receipt: params.receipt,
    };
  }

  const client = new Razorpay({
    key_id: getRazorpayKeyId(),
    key_secret: getRazorpaySecret(),
  });

  const order = await client.orders.create({
    amount: amountPaise,
    currency: "INR",
    receipt: params.receipt,
    notes: params.notes,
  });

  return {
    mode: "LIVE_RAZORPAY" as const,
    id: order.id,
    amount: Number(order.amount),
    currency: order.currency,
    receipt: order.receipt || params.receipt,
  };
}

export function verifyRazorpaySignature(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): boolean {
  if (!isRazorpayLiveConfigured() && params.razorpayOrderId.startsWith("order_demo_")) {
    return params.razorpaySignature === "demo_verified_signature";
  }

  const body = `${params.razorpayOrderId}|${params.razorpayPaymentId}`;
  const expected = crypto
    .createHmac("sha256", getRazorpaySecret())
    .update(body)
    .digest("hex");

  try {
    return crypto.timingSafeEqual(
      Buffer.from(expected, "utf8"),
      Buffer.from(params.razorpaySignature, "utf8")
    );
  } catch {
    return false;
  }
}
