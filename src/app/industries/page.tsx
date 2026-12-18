import React from "react";
import Link from "next/link";
import { Utensils, Pill, Sparkles, PackageCheck, Droplets, Factory, ArrowRight } from "lucide-react";

const INDUSTRIES = [
  {
    icon: Utensils,
    name: "Food, Spices & FMCG",
    desc: "Form-Fill-Seal (FFS) pouch packing, continuous band sealers, chamber vacuum machines, and nitrogen-flush packaging for snacks, grains, spices, and dry fruits.",
    categorySlug: "automatic",
  },
  {
    icon: Pill,
    name: "Pharmaceuticals & Healthcare",
    desc: "Precision liquid & syrup filling, induction cap sealing for tamper-evident bottles, ROPP capping, and high-resolution TIJ batch/expiry printers.",
    categorySlug: "induction-sealer",
  },
  {
    icon: Droplets,
    name: "Beverages, Oils & Dairy",
    desc: "Single/double-head pneumatic & electric liquid fillers, cup sealing machines, and shrink tunnel labeling systems.",
    categorySlug: "filler",
  },
  {
    icon: Sparkles,
    name: "Cosmetics & Personal Care",
    desc: "Viscous paste & cream piston fillers, flat & round bottle labeling machines, and compact pad/batch coders.",
    categorySlug: "labelling",
  },
  {
    icon: PackageCheck,
    name: "Logistics, Cartons & E-Commerce",
    desc: "Automatic carton taping/sealing machines, semi-auto & automatic box strapping, and pallet stretch wrapping equipment.",
    categorySlug: "carton-machine",
  },
  {
    icon: Factory,
    name: "Industrial & Hardware",
    desc: "Heavy-duty automatic L-sealers, shrink tunnels, weighing machines, and stainless-steel belt conveyors for end-of-line automation.",
    categorySlug: "conveyor",
  },
];

export default function IndustriesPage() {
  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 py-10 space-y-10">
      <div className="text-center max-w-3xl mx-auto">
        <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
          Tailored Automation Lines
        </span>
        <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-[#152c4e]">
          Industries We Serve
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-600">
          Packperfect Automation partners with manufacturers, co-packers, and MNC plants across
          India with purpose-built machinery for every packaging format.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {INDUSTRIES.map((ind) => {
          const Icon = ind.icon;
          return (
            <div
              key={ind.name}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:border-orange-300 hover:shadow-md transition"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-orange-600 mb-4">
                <Icon className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-bold text-[#152c4e]">{ind.name}</h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed flex-1">{ind.desc}</p>
              <Link
                href={`/products?category=${ind.categorySlug}`}
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-orange-600 hover:text-orange-700"
              >
                Explore Recommended Machines <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
