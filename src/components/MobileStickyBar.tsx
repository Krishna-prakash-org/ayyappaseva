"use client";

import React from "react";
import Link from "next/link";
import { HeartHandshake, MapPin, MessageCircle, Calendar } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { TEMPLE_IDENTITY } from "@/lib/i18n";

export function MobileStickyBar({ whatsappNumber }: { whatsappNumber?: string }) {
  const { lang } = useLanguage();
  const cleanWa = (whatsappNumber || "").replace(/[^0-9]/g, "");
  const waHref = cleanWa
    ? `https://wa.me/${cleanWa}?text=${encodeURIComponent(
        "Swamiye Saranam Ayyappa. Enquiry regarding Ayyappa Swamy Temple, Esukathageli."
      )}`
    : "/contact";

  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#3A0A12]/95 backdrop-blur-md border-t border-[#C89B3C]/45 text-[#FAF4E8] px-2 py-1.5 no-print">
      <div className="grid grid-cols-4 gap-1 text-[11px] font-medium">
        <Link
          href="/donations"
          className="flex flex-col items-center justify-center py-1 rounded-lg bg-[#C89B3C] text-[#2B180E] font-bold"
        >
          <HeartHandshake className="w-4 h-4 mb-0.5" />
          <span>{lang === "te" ? "విరాళం" : "Donate"}</span>
        </Link>
        <Link
          href="/poojas"
          className="flex flex-col items-center justify-center py-1 rounded-lg hover:bg-white/10"
        >
          <Calendar className="w-4 h-4 mb-0.5 text-[#E6C674]" />
          <span>{lang === "te" ? "పూజలు" : "Poojas"}</span>
        </Link>
        <Link
          href={waHref}
          target={cleanWa ? "_blank" : undefined}
          rel={cleanWa ? "noopener noreferrer" : undefined}
          className="flex flex-col items-center justify-center py-1 rounded-lg hover:bg-white/10"
        >
          <MessageCircle className="w-4 h-4 mb-0.5 text-[#E6C674]" />
          <span>{lang === "te" ? "విచారణ" : "Enquiry"}</span>
        </Link>
        <a
          href={TEMPLE_IDENTITY.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center py-1 rounded-lg hover:bg-white/10"
        >
          <MapPin className="w-4 h-4 mb-0.5 text-[#E6C674]" />
          <span>{lang === "te" ? "దారి" : "Maps"}</span>
        </a>
      </div>
    </div>
  );
}
