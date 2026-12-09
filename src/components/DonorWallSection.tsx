"use client";

import React, { useMemo, useState } from "react";
import { Heart, ShieldCheck, ArrowUpDown } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { SectionHeader } from "./SectionHeader";
import { formatINR, formatDate, PURPOSE_LABELS } from "@/lib/format";

export interface PublicDonationItem {
  id: string;
  referenceNumber: string;
  displayName: string;
  isAnonymousDisplay: boolean;
  amount: number | null;
  purpose: string;
  message: string | null;
  paymentMethod: string;
  isDemo: boolean;
  createdAt: string | Date;
}

export function DonorWallSection({
  donations,
}: {
  donations: PublicDonationItem[];
}) {
  const { lang, t } = useLanguage();
  const [sortBy, setSortBy] = useState<"latest" | "highest" | "monthly">("latest");

  const sortedDonations = useMemo(() => {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

    const filtered =
      sortBy === "monthly"
        ? donations.filter((d) => new Date(d.createdAt).getTime() >= monthStart)
        : donations;

    return [...filtered].sort((a, b) => {
      if (sortBy === "highest") {
        return (b.amount || 0) - (a.amount || 0);
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [donations, sortBy]);

  return (
    <section id="donor-wall" className="py-16 sm:py-24 px-4 sm:px-6 max-w-7xl mx-auto">
      <SectionHeader
        tag={t.sections.donorWallTag}
        title={t.sections.donorWallTitle}
        subtitle={
          lang === "te"
            ? "దాతల అంగీకారంతో మాత్రమే పేర్లు మరియు విరాళాలు ప్రదర్శించబడతాయి. వ్యక్తిగత ఫోన్ నంబర్లు గోప్యంగా ఉంచబడతాయి."
            : "Donor names and contributions are published strictly with donor consent. Contact information is kept confidential."
        }
      />

      {/* Sort Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="inline-flex items-center gap-1.5 text-xs text-[#6B4A35]">
          <ShieldCheck className="w-4 h-4 text-[#936B1E]" />
          <span>
            {lang === "te"
              ? "ధృవీకరించబడిన దాతల జాబితా మాత్రమే"
              : "Showing verified contributions only"}
          </span>
        </div>
        <div className="inline-flex items-center gap-1 bg-[#F2E8D5] p-1 rounded-full border border-[#DFD0B4]">
          <ArrowUpDown className="w-3.5 h-3.5 text-[#7A5520] ml-2 mr-1" />
          {[
            {
              key: "latest" as const,
              label: lang === "te" ? "తాజా విరాళాలు" : "Latest",
            },
            {
              key: "highest" as const,
              label: lang === "te" ? "అత్యధిక విరాళాలు" : "Highest",
            },
            {
              key: "monthly" as const,
              label: lang === "te" ? "ఈ నెల విరాళాలు" : "This Month",
            },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setSortBy(tab.key)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                sortBy === tab.key
                  ? "bg-[#4A0E17] text-[#FAF4E8]"
                  : "text-[#4E3121] hover:text-[#4A0E17]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Ledger-style Editorial Recognition Table / Rows */}
      <div className="rounded-2xl bg-white/90 gold-border-frame overflow-hidden">
        <div className="divide-y divide-[#E9DEC8]">
          {sortedDonations.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#6B4A35]">
              {lang === "te"
                ? "ఈ విభాగంలో ప్రస్తుతం విరాళాలు లేవు."
                : "No contributions in this filter period yet."}
            </div>
          ) : (
            sortedDonations.map((d) => {
              const purposeLabel = PURPOSE_LABELS[d.purpose] || {
                en: d.purpose,
                te: d.purpose,
              };
              return (
                <div
                  key={d.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAF4E8]/70 transition-colors"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-full bg-[#4A0E17]/10 border border-[#C89B3C]/40 flex items-center justify-center shrink-0 mt-0.5">
                      <Heart className="w-4 h-4 text-[#4A0E17]" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[#2B180E] text-sm sm:text-base">
                          {d.isAnonymousDisplay
                            ? t.common.anonymousDevotee
                            : d.displayName}
                        </span>
                        {d.isDemo && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#F2E8D5] text-[#936B1E] border border-[#C89B3C]/40">
                            {t.common.demoBadge}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6B4A35] mt-0.5">
                        <span>{lang === "te" ? purposeLabel.te : purposeLabel.en}</span>
                        <span>•</span>
                        <span>{formatDate(d.createdAt, lang)}</span>
                        <span>•</span>
                        <span className="font-mono text-[11px]">{d.referenceNumber}</span>
                      </div>
                      {d.message && (
                        <p className="text-xs italic text-[#4E3121] mt-1">
                          &ldquo;{d.message}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="sm:text-right pl-13 sm:pl-0">
                    <div className="font-display text-xl sm:text-2xl font-bold text-[#4A0E17]">
                      {d.amount !== null ? formatINR(d.amount) : "Private"}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
