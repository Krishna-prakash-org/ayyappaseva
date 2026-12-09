"use client";

import React from "react";
import Link from "next/link";
import { Printer, ArrowLeft, ShieldCheck, Clock } from "lucide-react";
import { TempleLogo } from "@/components/TempleLogo";
import { formatINR, formatDate, PURPOSE_LABELS } from "@/lib/format";
import { TEMPLE_IDENTITY } from "@/lib/i18n";

export interface ReceiptData {
  referenceNumber: string;
  donorName: string;
  maskedMobile: string;
  amount: number;
  purpose: string;
  paymentMethod: string;
  status: string;
  utrNumber: string | null;
  gatewayPaymentId: string | null;
  verifiedAt: string | null;
  createdAt: string;
  isDemo: boolean;
}

export function ReceiptClient({ receipt }: { receipt: ReceiptData }) {
  const purposeObj = PURPOSE_LABELS[receipt.purpose] || {
    en: receipt.purpose,
    te: receipt.purpose,
  };

  return (
    <div className="min-h-screen bg-[#FAF4E8] py-10 px-4">
      <div className="max-w-2xl mx-auto space-y-5">
        <div className="flex items-center justify-between no-print">
          <Link
            href="/donations"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4A0E17] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Donations</span>
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#4A0E17] text-[#F5D98E] text-xs font-bold cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Save as PDF</span>
          </button>
        </div>

        {/* Printable Official Receipt Sheet */}
        <div className="bg-white rounded-2xl border-2 border-[#C89B3C] p-6 sm:p-10 shadow-xl space-y-6">
          {receipt.isDemo && (
            <div className="rounded-lg bg-amber-50 border border-amber-300 px-3 py-2 text-center text-xs font-bold text-amber-900">
              DEMO / SANDBOX RECEIPT — FOR TESTING & PREVIEW ONLY
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#DFD0B4]">
            <div className="flex items-center gap-3.5">
              <TempleLogo className="w-14 h-14 shrink-0" />
              <div>
                <h1 className="font-display text-xl sm:text-2xl font-bold text-[#4A0E17]">
                  {TEMPLE_IDENTITY.nameEn}
                </h1>
                <p className="text-sm font-semibold text-[#7A5520]">
                  {TEMPLE_IDENTITY.nameTe}
                </p>
                <p className="text-[11px] text-[#5E3E29] mt-0.5">
                  {TEMPLE_IDENTITY.address}
                </p>
              </div>
            </div>
            <div className="sm:text-right">
              <span className="text-[11px] uppercase tracking-widest text-[#7A5520] font-semibold">
                Official Donation Receipt
              </span>
              <p className="font-mono text-base font-bold text-[#4A0E17]">
                {receipt.referenceNumber}
              </p>
            </div>
          </div>

          {/* Verification Status Banner */}
          <div
            className={`rounded-xl px-4 py-3 flex items-center gap-2.5 text-sm font-semibold ${
              receipt.status === "VERIFIED"
                ? "bg-emerald-50 text-emerald-900 border border-emerald-200"
                : "bg-amber-50 text-amber-900 border border-amber-200"
            }`}
          >
            {receipt.status === "VERIFIED" ? (
              <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
            ) : (
              <Clock className="w-5 h-5 text-amber-700 shrink-0" />
            )}
            <span>
              Status: {receipt.status}
              {receipt.status === "PENDING_VERIFICATION" &&
                " — Pending Treasurer Bank Reconciliation"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="p-3.5 rounded-xl bg-[#FAF4E8]">
              <p className="text-xs text-[#7A5520]">Donor Name</p>
              <p className="font-bold text-[#2B180E] mt-0.5">{receipt.donorName}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FAF4E8]">
              <p className="text-xs text-[#7A5520]">Registered Mobile</p>
              <p className="font-mono font-semibold text-[#2B180E] mt-0.5">
                {receipt.maskedMobile}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FAF4E8]">
              <p className="text-xs text-[#7A5520]">Contribution Amount</p>
              <p className="font-display text-2xl font-bold text-[#4A0E17] mt-0.5">
                {formatINR(receipt.amount)}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FAF4E8]">
              <p className="text-xs text-[#7A5520]">Donation Purpose</p>
              <p className="font-semibold text-[#2B180E] mt-0.5">
                {purposeObj.en}
                <span className="block text-xs text-[#6B4A35]">{purposeObj.te}</span>
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FAF4E8]">
              <p className="text-xs text-[#7A5520]">Payment Method</p>
              <p className="font-semibold text-[#2B180E] mt-0.5">
                {receipt.paymentMethod}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FAF4E8]">
              <p className="text-xs text-[#7A5520]">Date & Verification Ref</p>
              <p className="font-semibold text-[#2B180E] mt-0.5">
                {formatDate(receipt.verifiedAt || receipt.createdAt, "en")}
              </p>
              {(receipt.gatewayPaymentId || receipt.utrNumber) && (
                <p className="font-mono text-[11px] text-[#6B4A35] mt-0.5">
                  Ref: {receipt.gatewayPaymentId || receipt.utrNumber}
                </p>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-[#DFD0B4] text-xs text-[#6B4A35] flex flex-col sm:flex-row justify-between gap-2">
            <p>
              Swamiye Saranam Ayyappa — Thank you for supporting temple development.
            </p>
            <p className="font-semibold text-[#4A0E17]">
              System-generated verifiable receipt
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
