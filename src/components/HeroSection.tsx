"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Compass, HeartHandshake, MapPin, Sparkles, ChevronDown } from "lucide-react";
import { HeroTemple3D } from "./HeroTemple3D";
import { useLanguage } from "./LanguageProvider";
import { TEMPLE_IDENTITY } from "@/lib/i18n";

export function HeroSection() {
  const { lang, t } = useLanguage();

  return (
    <section className="relative min-h-[88vh] lg:min-h-[92vh] flex items-center justify-center overflow-hidden bg-[#190407] text-[#FAF4E8]">
      {/* 3D Interactive Temple Ambiance + Floating Embers */}
      <HeroTemple3D />

      {/* Readability Editorial Scrim */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(180deg, rgba(18,3,5,0.68) 0%, rgba(28,5,9,0.48) 42%, rgba(20,4,7,0.90) 100%)",
        }}
      />

      {/* Delicate Temple Border Frame */}
      <div className="absolute inset-3 sm:inset-7 border border-[#E6C674]/25 rounded-2xl pointer-events-none" />
      <div className="absolute inset-4 sm:inset-8 border border-[#E6C674]/10 rounded-xl pointer-events-none" />

      {/* Hero Foreground Content */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/45 border border-[#E6C674]/55 text-[#F5D98E] text-xs sm:text-sm font-medium tracking-wide mb-7 backdrop-blur-md shadow-lg"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#E6C674]" />
          <span>{t.hero.badge}</span>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.08 }}
          className="text-2xl sm:text-4xl lg:text-[46px] font-bold tracking-wide text-[#FFE7A3] drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)] mb-3"
        >
          {TEMPLE_IDENTITY.chantMl}
        </motion.p>

        {lang === "te" && (
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.14 }}
            className="text-xl sm:text-3xl font-semibold text-[#FAF4E8] drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)] mb-2"
          >
            {TEMPLE_IDENTITY.chantTe}
          </motion.p>
        )}

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.2 }}
          className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-[#FFF8E2] via-[#F2D37A] to-[#C89B3C] drop-shadow-[0_4px_20px_rgba(0,0,0,0.7)] mb-5"
        >
          {TEMPLE_IDENTITY.chantEn}
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.28 }}
          className="space-y-1.5 max-w-2xl mx-auto mb-10"
        >
          <p className="text-base sm:text-xl text-[#FAF4E8] font-medium drop-shadow">
            {t.hero.subtitle}
          </p>
          <p className="text-xs sm:text-sm text-[#F1D58D]/90">
            {t.hero.subtitleEn}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.36 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4"
        >
          <Link
            href="/#about"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-black/45 hover:bg-black/65 border border-[#E6C674]/60 text-[#FAF4E8] text-sm font-semibold backdrop-blur-md transition-all"
          >
            <Compass className="w-4 h-4 text-[#E6C674]" />
            <span>{t.hero.exploreBtn}</span>
          </Link>

          <Link
            href="/donations"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-[#C89B3C] via-[#F3D782] to-[#C89B3C] text-[#261108] text-sm sm:text-base font-bold shadow-[0_10px_32px_rgba(230,198,116,0.38)] hover:brightness-105 transition-all"
          >
            <HeartHandshake className="w-4 h-4" />
            <span>{t.hero.supportBtn}</span>
          </Link>

          <Link
            href="/#contact"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#3A0A12]/85 hover:bg-[#4A0E17] border border-[#C89B3C]/55 text-[#F5D98E] text-sm font-semibold backdrop-blur-md transition-all"
          >
            <MapPin className="w-4 h-4 text-[#E6C674]" />
            <span>{t.hero.visitBtn}</span>
          </Link>
        </motion.div>

        <p className="mt-10 text-[11px] text-[#FAF4E8]/70 max-w-xl mx-auto">
          {t.hero.disclaimer3d}
        </p>

        <a
          href="#about"
          className="inline-flex items-center justify-center mt-5 w-9 h-9 rounded-full border border-[#E6C674]/35 text-[#E6C674] hover:bg-white/10 transition-colors animate-bounce"
          aria-label="Scroll to temple introduction"
        >
          <ChevronDown className="w-4 h-4" />
        </a>
      </div>
    </section>
  );
}
