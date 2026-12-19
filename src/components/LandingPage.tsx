"use client";

import React from "react";
import Link from "next/link";
import {
  Factory,
  ShieldCheck,
  Wrench,
  Truck,
  Headset,
  ArrowRight,
  Award,
  Users,
  MapPin,
  Building2,
  Lock,
  LogIn,
  CheckCircle2,
  Eye,
  Target,
  Utensils,
  Pill,
  Droplets,
  Sparkles,
  PackageCheck,
  MessageSquareQuote,
} from "lucide-react";
import { useStore } from "./StoreProvider";
import type { BlogPostDTO, CategoryDTO, ClientLogoDTO, SiteSettingsDTO } from "@/types/store";

interface LandingPageProps {
  settings: SiteSettingsDTO;
  categories: CategoryDTO[];
  clients: ClientLogoDTO[];
  blogs: BlogPostDTO[];
  dbOnline: boolean;
}

const INDUSTRIES = [
  {
    icon: Utensils,
    name: "Food, Spices & FMCG",
    desc: "FFS pouch packing, continuous band sealers, chamber vacuum machines, and nitrogen-flush systems for snacks, grains, and dry fruits.",
    slug: "automatic",
  },
  {
    icon: Pill,
    name: "Pharmaceuticals & Healthcare",
    desc: "Precision liquid filling, induction cap sealing for tamper-evident bottles, ROPP capping, and high-resolution TIJ batch printers.",
    slug: "induction-sealer",
  },
  {
    icon: Droplets,
    name: "Beverages, Oils & Dairy",
    desc: "Pneumatic and electric liquid fillers, cup sealing machines, and shrink tunnel labelling lines.",
    slug: "filler",
  },
  {
    icon: Sparkles,
    name: "Cosmetics & Personal Care",
    desc: "Viscous paste and cream piston fillers, flat & round bottle labelling machines, and batch coders.",
    slug: "labelling",
  },
  {
    icon: PackageCheck,
    name: "Logistics, Cartons & E-Commerce",
    desc: "Automatic carton sealers, semi-auto & automatic box strapping, and pallet stretch wrappers.",
    slug: "carton-machine",
  },
  {
    icon: Factory,
    name: "Industrial & Hardware",
    desc: "Heavy-duty automatic L-sealers, shrink tunnels, check-weighers, and SS304 belt conveyors.",
    slug: "conveyor",
  },
];

export function LandingPage({
  settings,
  categories,
  clients,
  blogs,
  dbOnline,
}: LandingPageProps) {
  const { openQuoteModal } = useStore();
  const showcaseCategories = categories.slice(0, 12);

  return (
    <div className="w-full space-y-12 pb-6">
      {!dbOnline && (
        <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 pt-4">
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            <strong>Database Setup Pending:</strong> Ensure MySQL is running and seeded via{" "}
            <code>npm run db:push &amp;&amp; npm run db:seed</code>.
          </div>
        </div>
      )}

      {/* Full-Width Hero Section inspired by packperfectautomation.com */}
      <section className="relative w-full bg-gradient-to-br from-[#0e1e38] via-[#152c4e] to-[#1b3a66] text-white overflow-hidden">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-orange-500/15 blur-3xl" />
        <div className="pointer-events-none absolute left-1/3 bottom-0 h-72 w-72 rounded-full bg-blue-400/10 blur-3xl" />

        <div className="relative z-10 w-full px-3 sm:px-6 lg:px-8 xl:px-10 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-orange-400/40 bg-orange-500/15 px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-orange-300">
                <span className="h-2 w-2 rounded-full bg-orange-400" />
                Technology Integration in Modern Business
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight tracking-tight">
                High-Performance Industrial Packaging &amp; Automation Machinery
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-slate-200 max-w-3xl leading-relaxed">
                Welcome to <strong className="text-white">PackPerfect Automation</strong> —
                manufacturer, supplier, and trader in Vasai-East, Maharashtra. We deliver precision
                filling, sealing, pouch packing, vacuum, strapping, labelling, and coding systems
                trusted by {settings.customersCount}+ businesses across {settings.indiaInstallations}{" "}
                Indian states.
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/login?next=/products"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg hover:bg-orange-600 transition"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Sign In to View Products &amp; Pricing</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  href="/login?tab=register&next=/products"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3.5 text-sm font-bold text-white hover:bg-white/20 transition"
                >
                  <span>Create Account</span>
                </Link>

                <button
                  type="button"
                  onClick={() => openQuoteModal()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-orange-400/50 bg-transparent px-5 py-3.5 text-sm font-bold text-orange-300 hover:bg-orange-500/20 transition cursor-pointer"
                >
                  <MessageSquareQuote className="h-4 w-4" />
                  <span>Request a Quote</span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3 sm:gap-5 pt-4 border-t border-white/15 max-w-xl">
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold text-orange-400">
                    {settings.productRangeCount}+
                  </p>
                  <p className="text-[11px] sm:text-xs text-slate-300">Machine Models</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold text-orange-400">
                    {settings.machinesInstalled}+
                  </p>
                  <p className="text-[11px] sm:text-xs text-slate-300">Machines Installed</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold text-orange-400">
                    {settings.mncCount}+
                  </p>
                  <p className="text-[11px] sm:text-xs text-slate-300">MNC Clients</p>
                </div>
              </div>
            </div>

            {/* Right Visual Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-3 sm:p-4 backdrop-blur-xs shadow-2xl space-y-3">
                <div className="overflow-hidden rounded-xl bg-white">
                  <img
                    src="/images/site/about-banners.png"
                    alt="PackPerfect Industrial Packaging Machinery"
                    className="h-56 sm:h-68 w-full object-cover"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-[#0e1e38]/90 border border-white/10 p-3">
                    <p className="text-xs font-bold text-orange-400">Member Catalog</p>
                    <p className="text-[11px] text-slate-200 mt-0.5">
                      Sign in to unlock specs, pricing &amp; Razorpay checkout
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#0e1e38]/90 border border-white/10 p-3">
                    <p className="text-xs font-bold text-orange-400">Pan-India Service</p>
                    <p className="text-[11px] text-slate-200 mt-0.5">
                      Vasai-East manufacturing &amp; on-site installation
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5-Column Trust Bar */}
      <section className="w-full px-3 sm:px-6 lg:px-8 xl:px-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          {[
            {
              icon: Factory,
              title: "Wide Range of Machines",
              desc: "Filling, Sealing, Packing & More",
            },
            {
              icon: ShieldCheck,
              title: "Quality & Reliability",
              desc: "SS304 Industrial Grade Build",
            },
            {
              icon: Wrench,
              title: "Installation & Support",
              desc: "Pan-India Service Network",
            },
            {
              icon: Truck,
              title: "Secure Shipping",
              desc: "Safe & Timely Factory Dispatch",
            },
            {
              icon: Headset,
              title: "Expert Assistance",
              desc: "Tailored Packaging Consultation",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#152c4e]">
                  <Icon className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#152c4e]">{item.title}</p>
                  <p className="text-xs text-slate-500">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* About PackPerfect Automation (modeled after packperfectautomation.com) */}
      <section className="w-full px-3 sm:px-6 lg:px-8 xl:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 lg:p-10 shadow-xs">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-block rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-xs font-bold uppercase tracking-wider text-orange-600">
              About PackPerfect Automation
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#152c4e] leading-tight">
              Engineering Precision Packaging Systems for Modern Industry
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Based in Vasai-East, Palghar (Mumbai Metropolitan Region), PackPerfect Automation is a
              dedicated manufacturer, supplier, and trader of high-performance packaging machinery.
              We specialize in delivering cost-effective, operator-friendly automation solutions
              that boost production throughput and ensure airtight, consistent packaging quality.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="rounded-xl bg-[#152c4e] p-5 text-white">
                <Eye className="h-6 w-6 text-orange-400 mb-2" />
                <h3 className="font-bold text-base">Our Vision</h3>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                  To be a globally recognized provider of durable, high-precision, and cost-effective
                  packaging and sealing machinery for modern industries.
                </p>
              </div>
              <div className="rounded-xl border border-orange-200 bg-orange-50 p-5 text-[#152c4e]">
                <Target className="h-6 w-6 text-orange-500 mb-2" />
                <h3 className="font-bold text-base">Our Mission</h3>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  Drive packaging productivity through smart controls, rugged raw materials,
                  tailored line layouts, and responsive after-sales service.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <img
              src="/images/site/about-banner.png"
              alt="PackPerfect Packaging Lines"
              className="col-span-2 h-44 sm:h-52 w-full rounded-xl object-cover border border-slate-200"
            />
            <img
              src="/images/site/about-workshop.jpg"
              alt="PackPerfect Vasai Workshop"
              className="h-32 sm:h-40 w-full rounded-xl object-cover border border-slate-200"
            />
            <img
              src="/images/site/contact-banner.jpg"
              alt="PackPerfect Technical Support"
              className="h-32 sm:h-40 w-full rounded-xl object-cover border border-slate-200"
            />
          </div>
        </div>
      </section>

      {/* Solution Categories Overview (Sign-in gated catalog) */}
      <section className="w-full px-3 sm:px-6 lg:px-8 xl:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
              Complete Packaging Portfolio
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#152c4e] mt-0.5">
              Explore Our Machinery Categories
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Sign in with your account to unlock full machine specifications, prices, and online
              ordering.
            </p>
          </div>
          <Link
            href="/login?next=/products"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#152c4e] px-4 py-2.5 text-xs font-bold text-white hover:bg-orange-500 transition self-start sm:self-auto"
          >
            <Lock className="h-3.5 w-3.5 text-orange-400" />
            Sign In to View All {settings.productRangeCount}+ Machines
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {showcaseCategories.map((cat) => (
            <Link
              key={cat.id}
              href={`/login?next=${encodeURIComponent(`/products?category=${cat.slug}`)}`}
              className="group flex flex-col items-center rounded-xl border border-slate-200 bg-white p-4 text-center shadow-xs hover:border-orange-400 hover:shadow-md transition"
            >
              <div className="h-24 w-full flex items-center justify-center mb-3 overflow-hidden">
                <img
                  src={cat.imageUrl || "/images/site/packperfect-logo.png"}
                  alt={cat.name}
                  className="h-full w-full object-contain group-hover:scale-105 transition"
                />
              </div>
              <h3 className="text-xs sm:text-sm font-bold text-[#152c4e] group-hover:text-orange-600 line-clamp-2">
                {cat.name}
              </h3>
              <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-orange-600">
                <Lock className="h-3 w-3" /> Sign in to view
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Industries We Serve */}
      <section className="w-full px-3 sm:px-6 lg:px-8 xl:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
              Tailored Automation Lines
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#152c4e]">
              Industries We Serve
            </h2>
          </div>
          <Link
            href="/industries"
            className="inline-flex items-center gap-1 text-sm font-bold text-orange-600 hover:text-orange-700"
          >
            View All Industries <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {INDUSTRIES.map((ind) => {
            const Icon = ind.icon;
            return (
              <div
                key={ind.name}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:border-orange-300 hover:shadow-md transition"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600 mb-3">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[#152c4e]">{ind.name}</h3>
                <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed flex-1">
                  {ind.desc}
                </p>
                <Link
                  href={`/login?next=${encodeURIComponent(`/products?category=${ind.slug}`)}`}
                  className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-orange-600 hover:text-orange-700"
                >
                  Sign In to Explore Machines <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* Why Choose PackPerfect Automation & Impact Stats Band */}
      <section className="w-full bg-[#152c4e] py-12 text-white">
        <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 space-y-10">
          <div className="text-center max-w-3xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-widest text-orange-400">
              Trusted Across India
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold">
              Why Choose PackPerfect Automation
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Tailored packaging layouts, cutting-edge automation controls, robust SS304 fabrication,
              and dedicated installation &amp; after-sales engineering support.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                title: "Tailored Line Solutions",
                desc: "Custom-configured automation layouts engineered for your specific pouch, bottle, or carton workflow.",
              },
              {
                title: "Cutting-Edge Controls",
                desc: "Digital PLC, PID temperature control, and servo precision for high speed with minimal wastage.",
              },
              {
                title: "Robust Build Quality",
                desc: "Heavy-duty SS304 & industrial components built for continuous shift operation and low upkeep.",
              },
              {
                title: "End-to-End Support",
                desc: "From trial runs and operator training to pan-India spare parts and technical assistance.",
              },
            ].map((point) => (
              <div
                key={point.title}
                className="rounded-xl border border-white/10 bg-white/5 p-5 space-y-2"
              >
                <CheckCircle2 className="h-6 w-6 text-orange-400" />
                <h3 className="text-sm sm:text-base font-bold">{point.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{point.desc}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              { icon: Users, value: `${settings.customersCount}+`, label: "Customers" },
              {
                icon: Factory,
                value: `${settings.machinesInstalled}+`,
                label: "Machines Installed",
              },
              { icon: Award, value: `${settings.productRangeCount}+`, label: "Product Range" },
              {
                icon: MapPin,
                value: `${settings.indiaInstallations} States`,
                label: "All Over India Installation",
              },
              { icon: Building2, value: `${settings.mncCount}+`, label: "MNC Companies" },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="rounded-xl border border-white/10 bg-white/5 p-5 text-center backdrop-blur-xs"
                >
                  <Icon className="mx-auto h-7 w-7 text-orange-400 mb-2" />
                  <p className="text-2xl font-extrabold text-white">{stat.value}</p>
                  <p className="mt-1 text-xs font-medium text-slate-300">{stat.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Our Valued Clients */}
      {clients.length > 0 && (
        <section className="w-full px-3 sm:px-6 lg:px-8 xl:px-10">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-extrabold text-[#152c4e]">Our Valued Clients</h2>
            <p className="text-sm text-slate-500 mt-1">
              Powering packaging lines for leading FMCG, pharma, food, and industrial brands
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-4">
            {clients.map((client) => (
              <div
                key={client.id}
                className="flex h-20 items-center justify-center rounded-xl border border-slate-200 bg-white p-3 shadow-2xs hover:border-orange-300 transition"
              >
                <img
                  src={client.imageUrl}
                  alt={client.name}
                  className="max-h-14 max-w-full object-contain"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Member Portal Access Banner */}
      <section className="w-full px-3 sm:px-6 lg:px-8 xl:px-10">
        <div className="rounded-2xl border border-orange-200 bg-gradient-to-br from-orange-50 via-white to-slate-50 p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-xs">
          <div className="max-w-3xl">
            <span className="inline-block rounded-full bg-orange-500 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
              PackPerfect Member Portal
            </span>
            <h3 className="mt-3 text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#152c4e]">
              Sign In to Unlock Full Machinery Catalog, Pricing &amp; Portal
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Sign in or create an account to browse all {settings.productRangeCount}+ packaging
              machines, compare technical specifications side-by-side, save wishlists, pay securely
              via Razorpay, or manage your orders and RFQs.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/login?next=/products"
              className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3.5 text-sm font-bold text-white hover:bg-orange-600 transition shadow-sm"
            >
              <LogIn className="h-4 w-4" /> Sign In
            </Link>
            <Link
              href="/login?tab=register&next=/products"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-bold text-[#152c4e] hover:border-orange-500 transition"
            >
              Create Account
            </Link>
          </div>
        </div>
      </section>

      {/* Blog / Engineering Insights */}
      {blogs.length > 0 && (
        <section className="w-full px-3 sm:px-6 lg:px-8 xl:px-10">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <div>
              <h2 className="text-2xl font-extrabold text-[#152c4e]">
                Packaging Guides &amp; Insights
              </h2>
              <p className="text-sm text-slate-500">
                Expert tips on selecting and maintaining industrial packaging lines
              </p>
            </div>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1 text-sm font-bold text-orange-600 hover:text-orange-700"
            >
              Read All Articles <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {blogs.slice(0, 3).map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-md transition flex flex-col"
              >
                <div className="h-44 bg-slate-100 p-4 flex items-center justify-center">
                  <img
                    src={post.coverImage || "/images/site/about-hero.jpg"}
                    alt={post.title}
                    className="h-full w-full object-contain group-hover:scale-105 transition"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="text-base font-bold text-[#152c4e] group-hover:text-orange-600 line-clamp-2">
                    {post.title}
                  </h3>
                  <p className="mt-2 text-xs text-slate-600 line-clamp-3 flex-1">{post.excerpt}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-orange-600">
                    Read Guide <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
