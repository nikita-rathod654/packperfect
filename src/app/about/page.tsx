import React from "react";
import Link from "next/link";
import { CheckCircle2, Target, Eye, Award, ArrowRight } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 py-10 space-y-12">
      {/* Intro Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 shadow-xs">
        <div className="lg:col-span-7 space-y-4">
          <span className="inline-block rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-xs font-bold uppercase tracking-wider text-orange-600">
            Welcome to Packperfect Automation
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#152c4e] leading-tight">
            Packperfect — Technology Integration in Modern Business
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Packperfect is a leading innovator in the design, manufacturing, and supply of
            high-performance packaging machinery. With a commitment to excellence, we specialize
            in delivering cutting-edge solutions that enhance efficiency, precision, and
            sustainability in packaging processes.
          </p>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Our diverse range of advanced machinery caters to industries worldwide, offering robust,
            reliable, and customizable options for various packaging needs. Whether you are looking
            for shrink tunnels, labeling systems, vacuum chambers, or automated packaging lines,
            Packperfect delivers unparalleled quality and innovation, helping businesses streamline
            operations and achieve superior packaging results.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-600 transition"
            >
              Explore Our Machines <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-lg border border-[#152c4e] px-5 py-2.5 text-sm font-bold text-[#152c4e] hover:bg-slate-50 transition"
            >
              Contact Vasai Facility
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 grid grid-cols-2 gap-3">
          <img
            src="/images/site/about-hero.jpg"
            alt="Packperfect Automation Machinery"
            className="col-span-2 h-52 w-full rounded-xl object-cover border border-slate-200"
          />
          <img
            src="/images/site/about-banner.png"
            alt="Packperfect Packaging Systems"
            className="h-36 w-full rounded-xl object-cover border border-slate-200"
          />
          <img
            src="/images/site/about-workshop.jpg"
            alt="Packperfect Engineering Facility"
            className="h-36 w-full rounded-xl object-cover border border-slate-200"
          />
        </div>
      </section>

      {/* Why Choose Us */}
      <section>
        <div className="text-center max-w-2xl mx-auto mb-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#152c4e]">Why Choose Us</h2>
          <p className="mt-2 text-sm text-slate-500">
            Engineered in Vasai-East, Maharashtra for reliability across demanding factory lines
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              title: "Industry Experience",
              desc: "With years of experience in packaging machinery, we design and manufacture cutting-edge solutions that enhance efficiency and precision.",
            },
            {
              title: "Durable Engineering",
              desc: "Our machines are built with durable materials and advanced technology to ensure long-lasting performance and minimal maintenance.",
            },
            {
              title: "Best Investment Value",
              desc: "We provide reliable and high-performance machines at competitive prices, ensuring the best value for your investment.",
            },
            {
              title: "Operator-Friendly",
              desc: "Our packaging machinery is designed for ease of use, ensuring seamless operations and boosting productivity.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <CheckCircle2 className="h-8 w-8 text-orange-500 mb-3" />
              <h3 className="text-base font-bold text-[#152c4e]">{item.title}</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-[#152c4e] p-8 text-white">
          <Eye className="h-9 w-9 text-orange-400 mb-3" />
          <h2 className="text-2xl font-extrabold">Our Vision</h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
            To be a leading provider of high-quality, durable, and cost-effective packaging and
            sealing machinery, ensuring efficient and secure packaging solutions for businesses and
            industries worldwide.
          </p>
        </div>
        <div className="rounded-2xl border border-orange-200 bg-orange-50 p-8 text-[#152c4e]">
          <Target className="h-9 w-9 text-orange-500 mb-3" />
          <h2 className="text-2xl font-extrabold">Our Mission</h2>
          <ul className="mt-3 space-y-2.5 text-sm sm:text-base text-slate-700">
            <li className="flex items-start gap-2">
              <Award className="h-5 w-5 text-orange-500 shrink-0 mt-0.5" />
              <span>To provide cost-effective sealing and filling solutions that enhance packaging efficiency.</span>
            </li>
            <li className="flex items-start gap-2">
              <Award className="h-5 w-5 text-orange-500 shrink-0 mt-0.5" />
              <span>To continuously improve product quality through innovation and customer feedback.</span>
            </li>
            <li className="flex items-start gap-2">
              <Award className="h-5 w-5 text-orange-500 shrink-0 mt-0.5" />
              <span>To ensure customer satisfaction with excellent service and technical support.</span>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
