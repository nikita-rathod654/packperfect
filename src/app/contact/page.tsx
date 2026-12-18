import React from "react";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { getSiteSettings } from "@/lib/store-data";
import { ContactFormClient } from "@/components/ContactFormClient";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const { settings } = await getSiteSettings();

  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 py-10 space-y-10">
      <div className="border-b border-slate-200 pb-5">
        <p className="text-xs font-bold uppercase tracking-widest text-orange-600">
          Get In Touch
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#152c4e] mt-1">
          Contact Packperfect Automation
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl bg-[#152c4e] p-6 text-white space-y-5">
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-orange-400 shrink-0 mt-1" />
              <div>
                <h2 className="font-bold text-sm uppercase tracking-wider text-orange-300">
                  Registered Facility Address
                </h2>
                <p className="mt-1 text-sm text-slate-200 leading-relaxed">{settings.address}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="h-5 w-5 text-orange-400 shrink-0 mt-1" />
              <div>
                <h2 className="font-bold text-sm uppercase tracking-wider text-orange-300">
                  Call Us
                </h2>
                <p className="mt-1 text-sm text-slate-200">{settings.phone}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="h-5 w-5 text-orange-400 shrink-0 mt-1" />
              <div>
                <h2 className="font-bold text-sm uppercase tracking-wider text-orange-300">
                  Mail Id
                </h2>
                <p className="mt-1 text-sm text-slate-200">{settings.email}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-orange-400 shrink-0 mt-1" />
              <div>
                <h2 className="font-bold text-sm uppercase tracking-wider text-orange-300">
                  Business Hours
                </h2>
                <p className="mt-1 text-sm text-slate-200">Mon – Sat: 9:30 AM – 6:30 PM IST</p>
              </div>
            </div>
          </div>

          <img
            src="/images/site/contact-banner.jpg"
            alt="Packperfect Automation Support"
            className="w-full h-48 rounded-2xl object-cover border border-slate-200"
          />
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
          <h2 className="text-xl font-extrabold text-[#152c4e] mb-1">Send Us an Inquiry</h2>
          <p className="text-sm text-slate-500 mb-6">
            All inquiries are stored in our system and routed directly to the Admin Quote Inbox.
          </p>
          <ContactFormClient />
        </div>
      </div>
    </div>
  );
}
