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
  UserCheck,
  Package,
} from "lucide-react";
import {
  getBlogPosts,
  getCategories,
  getClientLogos,
  getHeroBanners,
  getProducts,
  getSiteSettings,
} from "@/lib/store-data";
import { getAnySession } from "@/lib/auth";
import { HeroSection } from "@/components/HeroSection";
import { ProductCard } from "@/components/ProductCard";
import { LandingPage } from "@/components/LandingPage";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getAnySession();

  const [{ settings, dbOnline }, categories, clients, blogs] = await Promise.all([
    getSiteSettings(),
    getCategories(),
    getClientLogos(),
    getBlogPosts(),
  ]);

  if (!session) {
    return (
      <LandingPage
        settings={settings}
        categories={categories}
        clients={clients}
        blogs={blogs}
        dbOnline={dbOnline}
      />
    );
  }

  const [banners, featuredProducts, allProducts] = await Promise.all([
    getHeroBanners(),
    getProducts({ featuredOnly: true, limit: 8 }),
    getProducts({ limit: 8 }),
  ]);

  const showcaseProducts = featuredProducts.length > 0 ? featuredProducts : allProducts;
  const topCategories = categories.slice(0, 8);
  const isAdmin = session.role === "ADMIN";

  return (
    <div className="space-y-12 w-full">
      {!dbOnline && (
        <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 pt-4">
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            <strong>MySQL Setup Pending:</strong> Update <code>DATABASE_URL</code> in{" "}
            <code>.env</code> (MySQL 8.0 detected on port <code>3307</code>) and run{" "}
            <code>npm run db:push &amp;&amp; npm run db:seed</code> to load all 90 mirrored machines
            and categories.
          </div>
        </div>
      )}

 
      {/* Signed-in Workspace Bar */}
<section className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 pt-4 -mb-1">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
          <div className="flex items-center gap-2.5 text-sm">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-50 text-orange-600 shrink-0">
              <UserCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-[#152c4e]">
                Welcome back, {session.fullName || session.username}
                <span className="ml-2 rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold uppercase text-orange-700">
                  {isAdmin ? "Admin" : "Customer"}
                </span>
              </p>
              <p className="text-xs text-slate-500">
                Full machinery catalog, live pricing, comparison, and quote tools are unlocked.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500 px-4 py-2 text-xs font-bold text-white hover:bg-orange-600 transition"
            >
              <Package className="h-3.5 w-3.5" />
              Browse All Products
            </Link>
            <Link
              href={isAdmin ? "/admin" : "/account"}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#152c4e] hover:border-[#152c4e] transition"
            >
              {isAdmin ? "Open Admin Dashboard" : "My Orders & Quotes"}
            </Link>
          </div>
        </div>
      </section>

      {/* Hero + Category Sidebar */}
      <HeroSection categories={categories} banners={banners} />

      {/* 5-Column Trust Bar */}
      <section className="w-full px-3 sm:px-6 lg:px-8 xl:px-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          {[
            {
              icon: Factory,
              title: "Wide Range of Machines",
              desc: "Filling, Sealing, Packing & More",
            },
            {
              icon: ShieldCheck,
              title: "Quality & Reliability",
              desc: "Industrial Grade Machines",
            },
            {
              icon: Wrench,
              title: "Installation & Support",
              desc: "Pan India Service Support",
            },
            {
              icon: Truck,
              title: "Secure Shipping",
              desc: "Safe & Timely Delivery",
            },
            {
              icon: Headset,
              title: "Expert Assistance",
              desc: "Get the Right Solution",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#152c4e]">
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#152c4e]">{item.title}</p>
                  <p className="text-xs text-slate-500">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Explore Our Machine Categories */}
      <section className="w-full px-3 sm:px-6 lg:px-8 xl:px-10">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
          <div>
            <h2 className="text-2xl font-extrabold text-[#152c4e]">
              Explore Our Machine Categories
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Complete industrial packaging machinery range from PackPerfect Automation
            </p>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1 text-sm font-bold text-orange-600 hover:text-orange-700"
          >
            View All Categories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-4">
          {topCategories.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?category=${cat.slug}`}
              className="group flex flex-col items-center rounded-xl border border-slate-200 bg-white p-3.5 text-center shadow-xs hover:border-orange-400 hover:shadow-md transition"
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
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Machines Grid */}
      <section className="w-full px-3 sm:px-6 lg:px-8 xl:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
              Ready to Order via Razorpay or Quote
            </span>
            <h2 className="text-2xl font-extrabold text-[#152c4e]">
              Featured Packaging Machinery
            </h2>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#152c4e] px-4 py-2 text-xs font-bold text-white hover:bg-orange-500 transition self-start sm:self-auto"
          >
            Browse Full Catalog ({settings.productRangeCount}+)
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {showcaseProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Why Choose PackPerfect Automation Stats Band */}
      <section className="w-full bg-[#152c4e] py-12 text-white">
        <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-bold uppercase tracking-widest text-orange-400">
              Trusted Across India
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold">
              Why Choose PackPerfect Automation
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              PackPerfect — Technology Integration in Modern Business. Durable engineering,
              competitive pricing, and responsive pan-India installation support.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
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
