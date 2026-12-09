"use client";

import React from "react";
import Link from "next/link";
import { MapPin, Phone, Mail, ExternalLink, Shield } from "lucide-react";
import { TempleLogo } from "./TempleLogo";
import { useLanguage } from "./LanguageProvider";
import { TEMPLE_IDENTITY } from "@/lib/i18n";

export function Footer({
  contactPhone,
  contactEmail,
}: {
  contactPhone?: string;
  contactEmail?: string;
}) {
  const { lang, t } = useLanguage();

  return (
    <footer className="maroon-surface text-[#FAF4E8] border-t-2 border-[#C89B3C]/60 pb-20 md:pb-8 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Temple Identity */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <TempleLogo className="w-12 h-12 shrink-0" />
              <div>
                <h3 className="font-display text-lg font-bold text-[#F1D58D]">
                  {TEMPLE_IDENTITY.nameTe}
                </h3>
                <p className="text-xs text-[#E6C674]/90">
                  {TEMPLE_IDENTITY.nameEn}
                </p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-[#FAF4E8]/80">
              {t.motto}
            </p>
            <p className="text-xs italic text-[#E6C674]">
              &ldquo;{TEMPLE_IDENTITY.chantEn}&rdquo;
            </p>
          </div>

          {/* Quick Navigation */}
          <div>
            <h4 className="font-display text-base font-semibold text-[#E6C674] mb-4">
              {lang === "te" ? "త్వరిత లింకులు" : "Quick Navigation"}
            </h4>
            <ul className="space-y-2 text-sm text-[#FAF4E8]/85">
              <li>
                <Link href="/about" className="hover:text-[#E6C674]">
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link href="/construction" className="hover:text-[#E6C674]">
                  {t.nav.construction}
                </Link>
              </li>
              <li>
                <Link href="/donations" className="hover:text-[#E6C674]">
                  {t.nav.donations}
                </Link>
              </li>
              <li>
                <Link href="/transparency" className="hover:text-[#E6C674]">
                  {t.nav.transparency}
                </Link>
              </li>
              <li>
                <Link href="/poojas" className="hover:text-[#E6C674]">
                  {t.nav.poojas}
                </Link>
              </li>
              <li>
                <Link href="/irumudi" className="hover:text-[#E6C674]">
                  {t.nav.irumudi}
                </Link>
              </li>
              <li>
                <Link href="/annadanam" className="hover:text-[#E6C674]">
                  {t.nav.annadanam}
                </Link>
              </li>
            </ul>
          </div>

          {/* Location & Contact */}
          <div>
            <h4 className="font-display text-base font-semibold text-[#E6C674] mb-4">
              {lang === "te" ? "ఆలయ చిరునామా" : "Temple Location & Contact"}
            </h4>
            <div className="space-y-3 text-xs sm:text-sm text-[#FAF4E8]/85">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#E6C674] shrink-0 mt-0.5" />
                <span>
                  {lang === "te" ? TEMPLE_IDENTITY.addressTe : TEMPLE_IDENTITY.address}
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#E6C674] shrink-0" />
                <span>{contactPhone || "[Phone pending trust update]"}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#E6C674] shrink-0" />
                <span className="break-all">
                  {contactEmail || "[Email pending trust update]"}
                </span>
              </p>
              <a
                href={TEMPLE_IDENTITY.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E6C674] hover:underline pt-1"
              >
                <span>{t.common.getDirections}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Policies & Governance */}
          <div>
            <h4 className="font-display text-base font-semibold text-[#E6C674] mb-4">
              {lang === "te" ? "నియమాలు & పారదర్శకత" : "Governance & Legal"}
            </h4>
            <ul className="space-y-2 text-sm text-[#FAF4E8]/85">
              <li>
                <Link href="/privacy-policy" className="hover:text-[#E6C674]">
                  {lang === "te" ? "గోప్యతా విధానం (Privacy Policy)" : "Privacy Policy"}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#E6C674]">
                  {lang === "te" ? "నిబంధనలు (Terms & Conditions)" : "Terms & Conditions"}
                </Link>
              </li>
              <li>
                <Link href="/donation-disclaimer" className="hover:text-[#E6C674]">
                  {lang === "te"
                    ? "విరాళాల నిరాకరణ (Donation Disclaimer)"
                    : "Donation Disclaimer"}
                </Link>
              </li>
              <li>
                <Link href="/events" className="hover:text-[#E6C674]">
                  {lang === "te" ? "రాబోయే కార్యక్రమాలు" : "Events Calendar"}
                </Link>
              </li>
              <li className="pt-2">
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 text-xs text-[#E6C674]/80 hover:text-[#E6C674]"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>{lang === "te" ? "ట్రస్ట్ అడ్మిన్ లాగిన్" : "Trust Admin Portal"}</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#C89B3C]/25 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#FAF4E8]/70">
          <p>
            © {new Date().getFullYear()} {TEMPLE_IDENTITY.nameEn} ({TEMPLE_IDENTITY.nameTe}).
          </p>
          <p>{TEMPLE_IDENTITY.chantMl} • {TEMPLE_IDENTITY.chantEn}</p>
        </div>
      </div>
    </footer>
  );
}
