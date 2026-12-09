"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  IndianRupee,
  Users,
  TrendingUp,
  ShieldCheck,
  Wallet,
  CalendarClock,
  ArrowRight,
} from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { SectionHeader } from "./SectionHeader";
import { formatINR, formatDate, EXPENSE_CATEGORY_LABELS } from "@/lib/format";
import type { FundraisingSummary } from "@/lib/fundraising";

export function FundraisingDashboardSection({
  summary,
}: {
  summary: FundraisingSummary;
}) {
  const { lang, t } = useLanguage();

  const maxMonthlyVal = Math.max(
    1,
    ...summary.monthlyCollection.flatMap((m) => [m.donations, m.expenses])
  );

  const metrics = [
    {
      label: lang === "te" ? "మొత్తం నిర్మాణ లక్ష్యం" : "Total Construction Target",
      value: formatINR(summary.targetAmount),
      icon: TrendingUp,
      accent: "text-[#F1D58D]",
    },
    {
      label: lang === "te" ? "సేకరించిన విరాళాలు" : "Total Donations Received",
      value: formatINR(summary.totalCollected),
      icon: IndianRupee,
      accent: "text-emerald-300",
    },
    {
      label: lang === "te" ? "ఇంకా కావలసిన నిధి" : "Remaining Amount Needed",
      value: formatINR(summary.remainingAmount),
      icon: Wallet,
      accent: "text-amber-300",
    },
    {
      label: lang === "te" ? "మొత్తం దాతలు" : "Total Number of Donors",
      value: String(summary.totalDonors),
      icon: Users,
      accent: "text-[#F1D58D]",
    },
    {
      label: lang === "te" ? "ధృవీకరించబడిన ఖర్చులు" : "Total Construction Expenses",
      value: formatINR(summary.totalExpenses),
      icon: ShieldCheck,
      accent: "text-orange-300",
    },
    {
      label: lang === "te" ? "నిర్మాణ నిధి నిల్వ" : "Construction Balance",
      value: formatINR(summary.constructionBalance),
      icon: CalendarClock,
      accent: "text-emerald-200",
    },
  ];

  return (
    <section id="fundraising" className="py-16 sm:py-24 maroon-surface text-[#FAF4E8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeader
          tag={t.sections.fundraisingTag}
          title={t.sections.fundraisingTitle}
          subtitle={
            lang === "te"
              ? "ప్రతి రూపాయి లెక్క డేటాబేస్ నుండి నేరుగా గణించబడుతుంది. రద్దు చేసిన లేదా పెండింగ్ లావాదేవీలు లెక్కలోకి రావు."
              : "All figures are computed dynamically from verified database records. Refunds, rejected, and unverified transactions are strictly excluded."
          }
          dark
        />

        {summary.isDemoMode && (
          <div className="mb-8 max-w-3xl mx-auto rounded-xl bg-[#C89B3C]/15 border border-[#C89B3C]/50 px-4 py-2.5 text-center text-xs sm:text-sm text-[#F5D98E]">
            {lang === "te"
              ? "నమూనా డేటా (DEMO): ఈ గణాంకాలు పరీక్ష కోసం మాత్రమే. అసలు ట్రస్ట్ విరాళాలు నమోదైనప్పుడు ఇవి మారుతాయి."
              : "DEMO VALUES SHOWN FOR DEVELOPMENT PREVIEW — Not actual temple financial figures until updated by the Trust."}
          </div>
        )}

        {/* Primary Progress Strip */}
        <div className="rounded-2xl bg-black/25 border border-[#C89B3C]/40 p-6 sm:p-8 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-4">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#E6C674]">
                {lang === "te" ? "నిధుల సేకరణ పురోగతి" : "Fundraising Progress"}
              </p>
              <div className="flex items-baseline gap-3 mt-1">
                <span className="font-display text-3xl sm:text-5xl font-bold text-[#F5D98E]">
                  {summary.percentCompleted}%
                </span>
                <span className="text-sm text-[#FAF4E8]/80">
                  {formatINR(summary.totalCollected)} / {formatINR(summary.targetAmount)}
                </span>
              </div>
            </div>
            <div className="text-xs text-[#FAF4E8]/75">
              {t.common.latestUpdate}:{" "}
              <strong className="text-[#E6C674]">
                {formatDate(summary.latestUpdatedDate, lang)}
              </strong>
            </div>
          </div>

          <div className="h-4 rounded-full bg-white/10 overflow-hidden border border-[#C89B3C]/30">
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: `${summary.percentCompleted}%` }}
              viewport={{ once: true }}
              transition={{ duration: 1.1, ease: "easeOut" }}
              className="h-full rounded-full bg-gradient-to-r from-[#B8862D] via-[#E6C674] to-[#FFF0B8]"
            />
          </div>
        </div>

        {/* 6 Financial Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
          {metrics.map((m) => {
            const Icon = m.icon;
            return (
              <div
                key={m.label}
                className="rounded-xl bg-white/[0.06] border border-[#C89B3C]/25 p-5 flex items-start justify-between gap-3"
              >
                <div>
                  <p className="text-xs text-[#FAF4E8]/75 mb-1">{m.label}</p>
                  <p className={`font-display text-2xl sm:text-3xl font-bold ${m.accent}`}>
                    {m.value}
                  </p>
                </div>
                <Icon className="w-6 h-6 text-[#C89B3C] shrink-0" />
              </div>
            );
          })}
        </div>

        {/* Monthly Graph & Expense Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Monthly Collection vs Expenses Chart */}
          <div className="lg:col-span-7 rounded-2xl bg-black/25 border border-[#C89B3C]/30 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display text-xl font-bold text-[#F5D98E]">
                {lang === "te"
                  ? "నెలవారీ విరాళాలు & ఖర్చులు"
                  : "Monthly Collection vs. Expenses"}
              </h3>
              <div className="flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#E6C674]" />
                  {lang === "te" ? "విరాళాలు" : "Donations"}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#D96B27]" />
                  {lang === "te" ? "ఖర్చులు" : "Expenses"}
                </span>
              </div>
            </div>

            {summary.monthlyCollection.length === 0 ? (
              <p className="text-sm text-[#FAF4E8]/70 py-10 text-center">
                No monthly records yet.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 items-end h-52 pt-4">
                {summary.monthlyCollection.map((row) => {
                  const dPct = Math.max(6, Math.round((row.donations / maxMonthlyVal) * 100));
                  const ePct =
                    row.expenses > 0
                      ? Math.max(6, Math.round((row.expenses / maxMonthlyVal) * 100))
                      : 0;
                  return (
                    <div key={row.month} className="flex flex-col items-center h-full justify-end">
                      <div className="flex items-end gap-2 w-full justify-center h-36">
                        <div
                          className="w-5 sm:w-6 rounded-t bg-gradient-to-t from-[#B8862D] to-[#F5D98E]"
                          style={{ height: `${dPct}%` }}
                          title={`Donations: ${formatINR(row.donations)}`}
                        />
                        <div
                          className="w-5 sm:w-6 rounded-t bg-gradient-to-t from-[#9C4212] to-[#D96B27]"
                          style={{ height: `${ePct}%` }}
                          title={`Expenses: ${formatINR(row.expenses)}`}
                        />
                      </div>
                      <span className="mt-2 text-[11px] font-medium text-[#E6C674]">
                        {row.month}
                      </span>
                      <span className="text-[10px] text-[#FAF4E8]/70">
                        {formatINR(row.donations)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Expense Breakdown by Category */}
          <div className="lg:col-span-5 rounded-2xl bg-black/25 border border-[#C89B3C]/30 p-6 flex flex-col justify-between">
            <div>
              <h3 className="font-display text-xl font-bold text-[#F5D98E] mb-4">
                {lang === "te" ? "నిర్మాణ ఖర్చుల విభజన" : "Verified Expense Breakdown"}
              </h3>
              <div className="space-y-3.5">
                {summary.expenseByCategory.map((cat) => {
                  const pct =
                    summary.totalExpenses > 0
                      ? Math.round((cat.amount / summary.totalExpenses) * 100)
                      : 0;
                  const labelObj = EXPENSE_CATEGORY_LABELS[cat.category] || {
                    en: cat.category,
                    te: cat.category,
                  };
                  return (
                    <div key={cat.category} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-[#FAF4E8]/90">
                          {lang === "te" ? labelObj.te : labelObj.en}
                        </span>
                        <span className="font-semibold text-[#F1D58D]">
                          {formatINR(cat.amount)} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#D96B27]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap gap-3">
              <Link
                href="/transparency"
                className="flex-1 text-center inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#FAF4E8]/10 hover:bg-[#FAF4E8]/20 border border-[#C89B3C]/45 text-xs font-semibold text-[#F5D98E]"
              >
                <span>{t.common.viewFullTransparency}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/donations"
                className="flex-1 text-center inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#C89B3C] text-[#2B180E] text-xs font-bold hover:brightness-105"
              >
                <span>{t.nav.donateNow}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
