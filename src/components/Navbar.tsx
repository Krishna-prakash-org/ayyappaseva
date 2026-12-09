"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, HeartHandshake, Globe, ShieldCheck } from "lucide-react";
import { TempleLogo } from "./TempleLogo";
import { useLanguage } from "./LanguageProvider";

export function Navbar() {
  const { lang, toggleLang, t } = useLanguage();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/", label: t.nav.home },
    { href: "/about", label: t.nav.about },
    { href: "/construction", label: t.nav.construction },
    { href: "/donations", label: t.nav.donations },
    { href: "/poojas", label: t.nav.poojas },
    { href: "/irumudi", label: t.nav.irumudi },
    { href: "/annadanam", label: t.nav.annadanam },
    { href: "/gallery", label: t.nav.gallery },
    { href: "/contact", label: t.nav.contact },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#FAF4E8]/95 backdrop-blur-md border-b border-[#C89B3C]/35 shadow-sm no-print">
      <div className="max-w-[1380px] mx-auto px-3 sm:px-6">
        <div className="flex items-center justify-between h-16 lg:h-[74px] gap-3">
          {/* Brand Crest */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <TempleLogo className="w-10 h-10 lg:w-11 lg:h-11 transition-transform group-hover:scale-105" />
            <div className="leading-tight">
              <div className="font-display font-bold text-[#4A0E17] text-sm sm:text-base lg:text-lg tracking-tight">
                {lang === "te" ? "అయ్యప్ప స్వామి ఆలయం" : "Ayyappa Swamy Temple"}
              </div>
              <div className="text-[11px] text-[#7A5520] font-medium tracking-wide">
                {lang === "te" ? "ఇసుకతాగేలి • వెంకటాపురం" : "Esukathageli • Andhra Pradesh"}
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-1">
            {navLinks.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-2.5 py-1.5 rounded-md text-[13px] font-medium transition-colors whitespace-nowrap ${
                    active
                      ? "bg-[#4A0E17] text-[#FAF4E8]"
                      : "text-[#3B2314] hover:text-[#4A0E17] hover:bg-[#C89B3C]/15"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/transparency"
              className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-[#4A0E17] border border-[#C89B3C]/45 hover:bg-[#C89B3C]/15 transition-colors"
              title={t.nav.transparency}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#936B1E]" />
              <span className="hidden 2xl:inline">{t.nav.transparency}</span>
            </Link>

            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold border border-[#4A0E17]/25 bg-white/80 text-[#4A0E17] hover:bg-[#4A0E17] hover:text-[#FAF4E8] transition-colors cursor-pointer"
              aria-label="Switch language between Telugu and English"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === "te" ? "EN" : "తెలుగు"}</span>
            </button>

            <Link
              href="/donations"
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full bg-gradient-to-r from-[#4A0E17] to-[#6B1522] text-[#F5D98E] border border-[#D4AF37]/60 text-xs sm:text-sm font-semibold shadow-md hover:shadow-lg hover:brightness-110 transition-all"
            >
              <HeartHandshake className="w-4 h-4 text-[#E6C674]" />
              <span>{t.nav.donateNow}</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              className="xl:hidden p-2 rounded-md text-[#4A0E17] hover:bg-[#C89B3C]/20"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="xl:hidden bg-[#FAF4E8] border-t border-[#C89B3C]/30 px-4 py-4 space-y-1 shadow-lg">
          {navLinks.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${
                  active
                    ? "bg-[#4A0E17] text-[#FAF4E8]"
                    : "text-[#2B180E] hover:bg-[#C89B3C]/15"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="pt-2 border-t border-[#C89B3C]/25 flex flex-wrap gap-2">
            <Link
              href="/transparency"
              onClick={() => setMobileOpen(false)}
              className="flex-1 text-center px-3 py-2 rounded-lg border border-[#C89B3C]/50 text-xs font-semibold text-[#4A0E17]"
            >
              {t.nav.transparency}
            </Link>
            <Link
              href="/events"
              onClick={() => setMobileOpen(false)}
              className="flex-1 text-center px-3 py-2 rounded-lg border border-[#C89B3C]/50 text-xs font-semibold text-[#4A0E17]"
            >
              {lang === "te" ? "కార్యక్రమాలు" : "Events"}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
