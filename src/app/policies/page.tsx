import React from "react";

export default function PoliciesPage() {
  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 py-10 space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <p className="text-xs font-bold uppercase tracking-widest text-orange-600">
          Store & Shipping Policies
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#152c4e] mt-1">
          Shipping, Returns & Store Policy
        </h1>
      </div>

      <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs text-sm text-slate-700 leading-relaxed">
        <section>
          <h2 className="text-lg font-bold text-[#152c4e] mb-2">Shipping & Dispatch Policy</h2>
          <p>
            Standard stock machines are tested and dispatched within 2–5 business days from our
            Vasai-East, Maharashtra warehouse in protective packaging or wooden crates via trusted
            Pan-India transport partners. Custom-configured lines include a confirmed dispatch
            schedule on the quotation.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-[#152c4e] mb-2">Return & Warranty Policy</h2>
          <p>
            Every machine undergoes pre-dispatch QC inspection. Any transit damage or technical
            issue reported within 48 hours of delivery is prioritized for spare replacement or
            technician resolution under our 1-year manufacturer warranty.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-[#152c4e] mb-2">Payment Methods (Razorpay)</h2>
          <p>
            Online payments are processed securely via Razorpay supporting UPI, Credit/Debit Cards,
            NetBanking, and Corporate Banking. Offline NEFT/RTGS transfers are available against
            approved RFQ Proforma Invoices.
          </p>
        </section>
      </div>
    </div>
  );
}
