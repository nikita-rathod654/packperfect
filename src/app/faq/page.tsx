import React from "react";

const FAQS = [
  {
    q: "Do you supply and install machines all over India?",
    a: "Yes. From our Vasai-East (Mumbai/Palghar, Maharashtra) facility, we dispatch machines safely across all 28 Indian states and provide on-site or remote video commissioning & operator training.",
  },
  {
    q: "How can I buy a machine online vs. requesting a quotation?",
    a: "Machines with a fixed online price can be added directly to your Cart and paid securely via Razorpay (UPI, Cards, Netbanking). For custom voltage/nozzle configurations or bulk industrial lines, click Request Quote to receive a formal GST proforma quotation.",
  },
  {
    q: "What warranty and spare parts support do you provide?",
    a: "All Packperfect Automation machines come with a 1-year manufacturing warranty against defects, plus ready availability of heating elements, Teflon belts, cartridges, sensors, and wear parts.",
  },
  {
    q: "Do you provide a GST Tax Invoice for B2B purchases?",
    a: "Yes. Enter your Company Name and 15-digit GSTIN during checkout or in your Customer Account profile. Your downloadable GST Invoice (18% GST breakup) is generated automatically for every order.",
  },
];

export default function FaqPage() {
  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 py-10 space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <p className="text-xs font-bold uppercase tracking-widest text-orange-600">Help Center</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#152c4e] mt-1">
          Frequently Asked Questions
        </h1>
      </div>

      <div className="space-y-4">
        {FAQS.map((item) => (
          <div key={item.q} className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-base font-bold text-[#152c4e]">{item.q}</h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
