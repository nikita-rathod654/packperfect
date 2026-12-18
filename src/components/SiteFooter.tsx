import React from "react";
import Link from "next/link";
import { MapPin, Phone, Mail, ArrowUpRight } from "lucide-react";
import type { SiteSettingsDTO } from "@/types/store";

export function SiteFooter({ settings }: { settings: SiteSettingsDTO }) {
  const displayPhone = settings.phone
    .replace(/\s*\/\s*8855097761/g, "")
    .replace(/8855097761\s*\/?\s*/g, "")
    .trim();

  return (
    <footer className="no-print bg-[#0e1e38] text-slate-300 mt-16 border-t-4 border-orange-500 w-full">
      <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Brand Info */}
        <div>
          <Link
            href="/"
            className="inline-flex items-center rounded-xl bg-white px-3 py-2 shadow-sm mb-3"
          >
            <img
              src="/images/site/packperfect-logo.png"
              alt="PackPerfect Automation"
              className="h-12 w-auto object-contain"
            />
          </Link>
          <p className="text-xs font-semibold text-orange-400 mb-3">
            Technology Integration in Modern Business
          </p>
          <p className="text-sm leading-relaxed text-slate-400">
            Leading manufacturer, supplier &amp; trader of high-performance packaging machinery in
            Vasai-East, Mumbai &amp; Pan-India — delivering reliable filling, sealing, vacuum,
            coding, and automated packaging lines.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
            Quick Links
          </h4>
          <ul className="space-y-2.5 text-sm">
            {[
              { href: "/", label: "Home" },
              { href: "/about", label: "About Us" },
              { href: "/products", label: "Our Products (Member Catalog)" },
              { href: "/industries", label: "Industries We Serve" },
              { href: "/gallery", label: "Our Gallery" },
              { href: "/blog", label: "Blog & Guides" },
              { href: "/faq", label: "FAQ" },
              { href: "/contact", label: "Contact Us" },
            ].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-orange-400 transition">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Popular Machines & Policies */}
        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
            Popular Categories
          </h4>
          <ul className="space-y-2.5 text-sm">
            {[
              { href: "/products?category=vaccum", label: "Vacuum Packaging Machines" },
              { href: "/products?category=box-strapping", label: "Box Strapping Machines" },
              { href: "/products?category=automatic-l-sealer", label: "Automatic L Sealer" },
              { href: "/products?category=inkjet-printer", label: "Online Inkjet Printers" },
              { href: "/products?category=filler", label: "Filling Machines" },
              { href: "/products?category=automatic", label: "Automatic Pouch Packing" },
              { href: "/policies", label: "Shipping, Returns & Store Policy" },
            ].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-orange-400 transition">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact Info */}
        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
            Contact Info
          </h4>
          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 text-orange-400 shrink-0 mt-1" />
              <p className="text-slate-300 leading-relaxed">{settings.address}</p>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-orange-400 shrink-0" />
              <p className="break-words">{displayPhone}</p>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-orange-400 shrink-0" />
              <a href={`mailto:${settings.email}`} className="hover:text-orange-400 break-all">
                {settings.email}
              </a>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              href="/login"
              className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-orange-500 transition"
            >
              Member Sign In <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 bg-[#091529] py-4 text-center text-xs text-slate-400">
        <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© {new Date().getFullYear()} PackPerfect Automation. All Rights Reserved.</p>
          <p>Vasai-East, Palghar, Maharashtra, India | Secure Razorpay Payments Enabled</p>
        </div>
      </div>
    </footer>
  );
}
