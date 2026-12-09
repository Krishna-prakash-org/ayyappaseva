"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2, Clock, Sparkles, MapPin, ArrowRight } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { SectionHeader } from "./SectionHeader";
import { formatINR, formatDate } from "@/lib/format";
import { TEMPLE_IDENTITY } from "@/lib/i18n";

export interface MilestoneItem {
  id: string;
  title: string;
  titleTe: string;
  description: string;
  descriptionTe: string;
  stage: string;
  progressPercent: number;
  targetAmount: number;
  spentAmount: number;
  targetDate: string | null;
  completedDate: string | null;
  photoUrl: string | null;
  isDemo: boolean;
}

export function IntroAndConstructionSection({
  settings,
  milestones,
}: {
  settings: Record<string, string>;
  milestones: MilestoneItem[];
}) {
  const { lang, t } = useLanguage();

  const introText =
    lang === "te"
      ? settings.intro_te || ""
      : settings.intro_en || "";
  const historyNote =
    lang === "te"
      ? settings.history_placeholder_te || ""
      : settings.history_placeholder_en || "";

  const completed = milestones.filter((m) => m.stage === "COMPLETED");
  const ongoing = milestones.filter((m) => m.stage === "ONGOING");
  const upcoming = milestones.filter((m) => m.stage === "UPCOMING");

  return (
    <>
      {/* D. Temple Introduction (Editorial Two-Column Asymmetric Layout) */}
      <section id="about" className="py-16 sm:py-24 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 space-y-6"
          >
            <SectionHeader
              tag={t.sections.introTag}
              title={t.sections.introTitle}
              align="left"
            />
            <p className="text-base sm:text-lg leading-relaxed text-[#3B2314]">
              {introText}
            </p>
            <div className="p-4 sm:p-5 rounded-xl bg-[#F2E8D5] border-l-4 border-[#C89B3C] text-xs sm:text-sm text-[#4E3121]">
              <p className="font-semibold text-[#4A0E17] mb-1">
                {lang === "te"
                  ? "అధికారిక ఆలయ చరిత్ర & విశేషాలు"
                  : "Official Temple History & Records"}
              </p>
              <p>{historyNote}</p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <div className="flex items-start gap-2.5 text-sm text-[#3B2314]">
                <MapPin className="w-5 h-5 text-[#936B1E] shrink-0 mt-0.5" />
                <span>
                  {lang === "te"
                    ? TEMPLE_IDENTITY.addressTe
                    : TEMPLE_IDENTITY.address}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#4A0E17] text-[#FAF4E8] text-sm font-semibold hover:bg-[#641522] transition-colors"
              >
                <span>
                  {lang === "te" ? "మరిన్ని వివరాలు చదవండి" : "Read More About Temple"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/donations"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#4A0E17]/30 text-[#4A0E17] text-sm font-semibold hover:bg-[#C89B3C]/15 transition-colors"
              >
                <span>{t.hero.supportBtn}</span>
              </Link>
            </div>
          </motion.div>

          {/* Right Framed Temple Architectural Graphic */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65 }}
            className="lg:col-span-5"
          >
            <div className="relative rounded-2xl overflow-hidden gold-border-frame bg-[#2B070E] p-3">
              <img
                src="/visuals/temple-sanctum-concept.jpg"
                alt="Ayyappa Swamy Temple Esukathageli architectural concept visual"
                className="w-full h-auto rounded-xl object-cover"
              />
              <div className="mt-3 px-2 pb-1 flex items-center justify-between text-xs text-[#E6C674]">
                <span>
                  {lang === "te"
                    ? "నమూనా నిర్మాణ చిత్రం (DEMO)"
                    : "Conceptual Architectural Placeholder (DEMO)"}
                </span>
                <span className="text-[#FAF4E8]/70">
                  ★ {TEMPLE_IDENTITY.providedRating} ({TEMPLE_IDENTITY.providedReviewCount})
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* E. Construction Journey (Vertical Timeline + Visual Progress) */}
      <section
        id="construction"
        className="py-16 sm:py-24 bg-[#F2E8D5]/75 border-y border-[#DFD0B4]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SectionHeader
            tag={t.sections.constructionTag}
            title={t.sections.constructionTitle}
            subtitle={
              lang === "te"
                ? "పూర్తయిన పనులు, ప్రస్తుతం జరుగుతున్న పనులు మరియు రాబోయే నిర్మాణ దశల వివరాలు"
                : "Track completed foundation works, ongoing sanctum construction, and upcoming temple milestones."
            }
          />

          {/* Stage Overview Pills */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
            <div className="rounded-xl bg-white/85 border border-[#C89B3C]/35 p-4 flex items-center gap-3">
              <CheckCircle2 className="w-8 h-8 text-emerald-700 shrink-0" />
              <div>
                <p className="text-xs uppercase tracking-wider text-[#7A5520] font-semibold">
                  {lang === "te" ? "పూర్తయిన దశలు" : "Completed Stages"}
                </p>
                <p className="font-display text-2xl font-bold text-[#4A0E17]">
                  {completed.length}
                </p>
              </div>
            </div>
            <div className="rounded-xl bg-white/85 border border-[#C89B3C]/35 p-4 flex items-center gap-3">
              <Clock className="w-8 h-8 text-[#D96B27] shrink-0" />
              <div>
                <p className="text-xs uppercase tracking-wider text-[#7A5520] font-semibold">
                  {lang === "te" ? "ప్రస్తుతం జరుగుతున్నవి" : "Ongoing Works"}
                </p>
                <p className="font-display text-2xl font-bold text-[#4A0E17]">
                  {ongoing.length}
                </p>
              </div>
            </div>
            <div className="rounded-xl bg-white/85 border border-[#C89B3C]/35 p-4 flex items-center gap-3">
              <Sparkles className="w-8 h-8 text-[#936B1E] shrink-0" />
              <div>
                <p className="text-xs uppercase tracking-wider text-[#7A5520] font-semibold">
                  {lang === "te" ? "రాబోయే దశలు" : "Upcoming Works"}
                </p>
                <p className="font-display text-2xl font-bold text-[#4A0E17]">
                  {upcoming.length}
                </p>
              </div>
            </div>
          </div>

          {/* Alternating Construction Milestone Rows */}
          <div className="space-y-8">
            {milestones.map((m, idx) => {
              const title = lang === "te" ? m.titleTe : m.title;
              const desc = lang === "te" ? m.descriptionTe : m.description;
              const stageLabel =
                m.stage === "COMPLETED"
                  ? lang === "te"
                    ? "పూర్తయింది"
                    : "Completed"
                  : m.stage === "ONGOING"
                    ? lang === "te"
                      ? "కొనసాగుతోంది"
                      : "Ongoing"
                    : lang === "te"
                      ? "రాబోయే దశ"
                      : "Upcoming";

              const stageColor =
                m.stage === "COMPLETED"
                  ? "bg-emerald-900/10 text-emerald-800 border-emerald-700/30"
                  : m.stage === "ONGOING"
                    ? "bg-[#D96B27]/15 text-[#A84A0F] border-[#D96B27]/40"
                    : "bg-[#4A0E17]/10 text-[#4A0E17] border-[#4A0E17]/25";

              return (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.5, delay: idx * 0.06 }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white/90 rounded-2xl p-5 sm:p-6 gold-border-frame items-center"
                >
                  <div className="lg:col-span-5">
                    <div className="relative rounded-xl overflow-hidden bg-[#2B180E]">
                      <img
                        src={m.photoUrl || "/visuals/construction-sanctum.jpg"}
                        alt={title}
                        className="w-full h-52 sm:h-60 object-cover"
                      />
                      {m.isDemo && (
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-black/70 text-[#F1D58D] text-[10px] font-bold tracking-wider">
                          {t.common.demoBadge}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="lg:col-span-7 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold border ${stageColor}`}
                      >
                        {stageLabel}
                      </span>
                      <span className="text-xs text-[#6B4A35] font-medium">
                        {m.completedDate
                          ? `${lang === "te" ? "పూర్తయిన తేదీ:" : "Completed:"} ${m.completedDate}`
                          : m.targetDate
                            ? `${lang === "te" ? "లక్ష్యం:" : "Target:"} ${m.targetDate}`
                            : ""}
                      </span>
                    </div>

                    <h3 className="font-display text-2xl font-bold text-[#4A0E17]">
                      {title}
                    </h3>
                    <p className="text-sm sm:text-base text-[#3B2314] leading-relaxed">
                      {desc}
                    </p>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold text-[#4A0E17]">
                        <span>
                          {lang === "te" ? "నిర్మాణ పురోగతి" : "Stage Progress"}
                        </span>
                        <span>{m.progressPercent}%</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-[#E9DEC8] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#936B1E] via-[#C89B3C] to-[#E6C674]"
                          style={{ width: `${m.progressPercent}%` }}
                        />
                      </div>
                      <div className="flex flex-wrap justify-between gap-2 pt-1 text-xs text-[#5E3E29]">
                        <span>
                          {lang === "te" ? "అంచనా వ్యయం:" : "Estimated Budget:"}{" "}
                          <strong>{formatINR(m.targetAmount)}</strong>
                        </span>
                        <span>
                          {lang === "te" ? "ఖర్చు చేసినది:" : "Spent:"}{" "}
                          <strong>{formatINR(m.spentAmount)}</strong>
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/construction"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#4A0E17] text-[#F5D98E] text-sm font-semibold hover:bg-[#641522] transition-colors"
            >
              <span>
                {lang === "te"
                  ? "పూర్తి నిర్మాణ నివేదిక చూడండి"
                  : "View Full Construction Details"}
              </span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
