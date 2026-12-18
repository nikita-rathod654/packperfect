"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";

export function WhatsAppButton({ whatsapp }: { whatsapp?: string }) {
  const pathname = usePathname();
  const digits = (whatsapp || "918433550162").replace(/[^\d]/g, "");
  const formattedNumber = digits.length === 10 ? `91${digits}` : digits || "918433550162";

  const productSlug = pathname.startsWith("/products/")
    ? pathname.replace("/products/", "").replace(/-/g, " ")
    : "";

  const text = productSlug
    ? `Hello PackPerfect Automation, I would like a quick quote / details for: ${productSlug}.`
    : "Hello PackPerfect Automation, I would like to inquire about your packaging machinery.";

  const href = `https://wa.me/${formattedNumber}?text=${encodeURIComponent(text)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp Quick Inquiry"
      title="Chat on WhatsApp (+91 8433550162)"
      className="no-print fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[75] flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-white shadow-xl hover:bg-[#1ebe5d] hover:scale-105 transition duration-200"
    >
      <MessageCircle className="h-5 w-5 fill-white text-white shrink-0" />
      <span className="hidden sm:inline text-xs font-extrabold tracking-wide">
        WhatsApp Inquiry
      </span>
    </a>
  );
}
