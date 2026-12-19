import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { getCategories, getSiteSettings } from "@/lib/store-data";
import { StoreShell } from "@/components/StoreShell";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PACKPERFECT AUTOMATION | Industrial Packaging Machinery Manufacturer & Supplier",
  description:
    "Packperfect Automation — Manufacturer, supplier, and exporter of filling, sealing, vacuum, strapping, labelling, and inkjet packaging machinery in Mumbai, Vasai & Pan-India.",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [{ settings }, categories] = await Promise.all([
    getSiteSettings(),
    getCategories(),
  ]);

  return (
    // <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
    //   <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
    //     <StoreShell categories={categories} settings={settings}>
    //       {children}
    //     </StoreShell>
    //   </body>
    // </html>


    <html
  lang="en"
  className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
  suppressHydrationWarning
>
  <body
    className="min-h-full flex flex-col bg-slate-50 text-slate-900"
    suppressHydrationWarning
  >
    <StoreShell categories={categories} settings={settings}>
      {children}
    </StoreShell>
  </body>
</html>
  );
}
