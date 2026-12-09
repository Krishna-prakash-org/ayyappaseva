"use client";

import React, { useState } from "react";
import {
  ShieldCheck,
  Printer,
  FileSpreadsheet,
  Lock,
  ExternalLink,
} from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { SectionHeader } from "./SectionHeader";
import {
  formatINR,
  formatDate,
  PURPOSE_LABELS,
  EXPENSE_CATEGORY_LABELS,
} from "@/lib/format";
import type { FundraisingSummary } from "@/lib/fundraising";
import type { MilestoneItem } from "./IntroAndConstructionSection";

interface TransparencyProps {
  summary: FundraisingSummary;
  donations: Array<{
    id: string;
    transactionId: string;
    date: string;
    amount: number;
    category: string;
    description: string;
    paymentMethod: string;
    verificationStatus: string;
    isDemo: boolean;
  }>;
  expenses: Array<{
    id: string;
    transactionCode: string;
    title: string;
    titleTe: string;
    category: string;
    amount: number;
    vendorName: string | null;
    description: string;
    descriptionTe: string;
    billUrl: string | null;
    expenseDate: string;
    verificationStatus: string;
    isDemo: boolean;
  }>;
  milestones: MilestoneItem[];
  auditTrail: Array<{
    id: string;
    action: string;
    entityType: string;
    summary: string;
    createdAt: string;
  }>;
}

export function TransparencyClient({
  summary,
  donations,
  expenses,
  milestones,
  auditTrail,
}: TransparencyProps) {
  const { lang } = useLanguage();
  const [tab, setTab] = useState<"DONATIONS" | "EXPENSES" | "MILESTONES" | "AUDIT">(
    "DONATIONS"
  );

  return (
    <div className="py-12 sm:py-16 px-4 sm:px-6 max-w-7xl mx-auto space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <SectionHeader
          tag={lang === "te" ? "పబ్లిక్ ఆర్థిక పారదర్శకత" : "Public Financial Accountability"}
          title={
            lang === "te"
              ? "ఆలయ నిర్మాణ నిధి & ఖర్చుల పూర్తి నివేదిక"
              : "Financial Transparency & Ledger"
          }
          align="left"
        />
        <button
          type="button"
          onClick={() => window.print()}
          className="no-print self-start md:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#4A0E17] text-[#F5D98E] text-xs font-bold cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>{lang === "te" ? "నివేదిక ప్రింట్ / PDF" : "Print / Save PDF Report"}</span>
        </button>
      </div>

      {summary.isDemoMode && (
        <div className="rounded-xl bg-amber-50 border border-amber-300 p-4 text-xs sm:text-sm text-amber-900">
          <strong>DEMO DATA NOTICE:</strong> These sample financial records demonstrate
          the live database calculation, expense tracking, and immutable audit trail.
          Actual trust transactions will replace demo entries once published.
        </div>
      )}

      {/* Top Financial Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white p-5 gold-border-frame">
          <p className="text-xs text-[#7A5520] font-semibold">
            {lang === "te" ? "ధృవీకరించబడిన విరాళాలు" : "Total Verified Donations"}
          </p>
          <p className="font-display text-3xl font-bold text-emerald-800 mt-1">
            {formatINR(summary.totalCollected)}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-5 gold-border-frame">
          <p className="text-xs text-[#7A5520] font-semibold">
            {lang === "te" ? "ధృవీకరించబడిన ఖర్చులు" : "Total Verified Expenses"}
          </p>
          <p className="font-display text-3xl font-bold text-[#A84A0F] mt-1">
            {formatINR(summary.totalExpenses)}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-5 gold-border-frame">
          <p className="text-xs text-[#7A5520] font-semibold">
            {lang === "te" ? "ప్రస్తుత నిర్మాణ నిధి నిల్వ" : "Current Construction Balance"}
          </p>
          <p className="font-display text-3xl font-bold text-[#4A0E17] mt-1">
            {formatINR(summary.constructionBalance)}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-5 gold-border-frame">
          <p className="text-xs text-[#7A5520] font-semibold">
            {lang === "te" ? "మిగిలిన లక్ష్య నిధి" : "Remaining Target Needed"}
          </p>
          <p className="font-display text-3xl font-bold text-[#936B1E] mt-1">
            {formatINR(summary.remainingAmount)}
          </p>
        </div>
      </div>

      {/* Month-wise Summary + Expense Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white p-6 gold-border-frame">
          <h3 className="font-display text-xl font-bold text-[#4A0E17] mb-4 flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-[#936B1E]" />
            <span>{lang === "te" ? "నెలవారీ నిధుల సారాంశం" : "Month-wise Summary"}</span>
          </h3>
          <table className="w-full text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#E9DEC8] text-left text-[#7A5520]">
                <th className="py-2">Month</th>
                <th className="py-2 text-right">Verified Donations</th>
                <th className="py-2 text-right">Verified Expenses</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2E8D5]">
              {summary.monthlyCollection.map((m) => (
                <tr key={m.month}>
                  <td className="py-2.5 font-mono font-semibold">{m.month}</td>
                  <td className="py-2.5 text-right text-emerald-800 font-semibold">
                    {formatINR(m.donations)}
                  </td>
                  <td className="py-2.5 text-right text-[#A84A0F] font-semibold">
                    {formatINR(m.expenses)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-2xl bg-white p-6 gold-border-frame">
          <h3 className="font-display text-xl font-bold text-[#4A0E17] mb-4 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#936B1E]" />
            <span>{lang === "te" ? "ఖర్చుల వర్గీకరణ" : "Expense Categories"}</span>
          </h3>
          <div className="space-y-3">
            {summary.expenseByCategory.map((cat) => {
              const lbl = EXPENSE_CATEGORY_LABELS[cat.category] || {
                en: cat.category,
                te: cat.category,
              };
              return (
                <div
                  key={cat.category}
                  className="flex items-center justify-between text-sm py-1.5 border-b border-[#F2E8D5]"
                >
                  <span>{lang === "te" ? lbl.te : lbl.en}</span>
                  <span className="font-bold text-[#4A0E17]">
                    {formatINR(cat.amount)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Ledger Tabs */}
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2 no-print">
          {[
            { key: "DONATIONS" as const, label: `Verified Donations (${donations.length})` },
            { key: "EXPENSES" as const, label: `Construction Expenses (${expenses.length})` },
            { key: "MILESTONES" as const, label: `Milestones (${milestones.length})` },
            { key: "AUDIT" as const, label: `Immutable Audit Trail (${auditTrail.length})` },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`px-4 py-2 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                tab === item.key
                  ? "bg-[#4A0E17] text-[#F5D98E]"
                  : "bg-[#F2E8D5] text-[#4E3121] hover:bg-[#E9DEC8]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === "DONATIONS" && (
          <div className="rounded-2xl bg-white gold-border-frame overflow-x-auto">
            <table className="w-full text-xs sm:text-sm min-w-[700px]">
              <thead className="bg-[#FAF4E8] border-b border-[#DFD0B4] text-left text-[#7A5520]">
                <tr>
                  <th className="p-3.5">Transaction ID</th>
                  <th className="p-3.5">Date</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5">Description</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2E8D5]">
                {donations.map((d) => (
                  <tr key={d.id} className="hover:bg-[#FAF4E8]/60">
                    <td className="p-3.5 font-mono text-xs">{d.transactionId}</td>
                    <td className="p-3.5">{formatDate(d.date, lang)}</td>
                    <td className="p-3.5">
                      {PURPOSE_LABELS[d.category]?.en || d.category}
                    </td>
                    <td className="p-3.5">
                      {d.description}
                      {d.isDemo && (
                        <span className="ml-2 px-1.5 py-0.5 rounded bg-stone-100 text-[10px] font-bold">
                          DEMO
                        </span>
                      )}
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          d.verificationStatus === "VERIFIED"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {d.verificationStatus}
                      </span>
                    </td>
                    <td className="p-3.5 text-right font-bold text-[#4A0E17]">
                      {formatINR(d.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "EXPENSES" && (
          <div className="rounded-2xl bg-white gold-border-frame overflow-x-auto">
            <table className="w-full text-xs sm:text-sm min-w-[740px]">
              <thead className="bg-[#FAF4E8] border-b border-[#DFD0B4] text-left text-[#7A5520]">
                <tr>
                  <th className="p-3.5">Transaction ID</th>
                  <th className="p-3.5">Date</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5">Description</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Voucher</th>
                  <th className="p-3.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2E8D5]">
                {expenses.map((e) => (
                  <tr key={e.id} className="hover:bg-[#FAF4E8]/60">
                    <td className="p-3.5 font-mono text-xs">{e.transactionCode}</td>
                    <td className="p-3.5">{formatDate(e.expenseDate, lang)}</td>
                    <td className="p-3.5">
                      {EXPENSE_CATEGORY_LABELS[e.category]?.en || e.category}
                    </td>
                    <td className="p-3.5">
                      <p className="font-semibold text-[#2B180E]">
                        {lang === "te" ? e.titleTe : e.title}
                      </p>
                      <p className="text-xs text-[#6B4A35]">
                        {lang === "te" ? e.descriptionTe : e.description}
                      </p>
                    </td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        {e.verificationStatus}
                      </span>
                    </td>
                    <td className="p-3.5">
                      {e.billUrl ? (
                        <a
                          href={e.billUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#4A0E17] hover:underline"
                        >
                          <span>Bill</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-xs text-[#9E8772]">On file</span>
                      )}
                    </td>
                    <td className="p-3.5 text-right font-bold text-[#A84A0F]">
                      {formatINR(e.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "MILESTONES" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {milestones.map((m) => (
              <div key={m.id} className="rounded-2xl bg-white p-5 gold-border-frame space-y-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F2E8D5] text-[#4A0E17]">
                  {m.stage} ({m.progressPercent}%)
                </span>
                <h4 className="font-display text-lg font-bold text-[#4A0E17]">
                  {lang === "te" ? m.titleTe : m.title}
                </h4>
                <p className="text-xs text-[#4E3121]">
                  Budget: {formatINR(m.targetAmount)} • Spent: {formatINR(m.spentAmount)}
                </p>
              </div>
            ))}
          </div>
        )}

        {tab === "AUDIT" && (
          <div className="rounded-2xl bg-white p-5 gold-border-frame space-y-3">
            <div className="flex items-center gap-2 text-xs text-[#4A0E17] font-semibold">
              <Lock className="w-4 h-4 text-[#936B1E]" />
              <span>
                Append-only financial audit trail. Historical payment records cannot be
                modified without recording an audit log entry.
              </span>
            </div>
            <div className="divide-y divide-[#F2E8D5]">
              {auditTrail.length === 0 ? (
                <p className="text-xs text-[#6B4A35] py-4">
                  No financial modifications logged after initial seed yet.
                </p>
              ) : (
                auditTrail.map((a) => (
                  <div
                    key={a.id}
                    className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
                  >
                    <div>
                      <span className="font-mono font-bold text-[#4A0E17] mr-2">
                        [{a.action}]
                      </span>
                      <span className="text-[#2B180E]">{a.summary}</span>
                    </div>
                    <span className="text-[#7A5520] shrink-0">
                      {formatDate(a.createdAt, "en")}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
