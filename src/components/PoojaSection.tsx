"use client";

import React, { useState } from "react";
import { Calendar, Clock, AlertCircle, Send, CheckCircle2 } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { SectionHeader } from "./SectionHeader";
import { formatINR } from "@/lib/format";

export interface PoojaItem {
  id: string;
  name: string;
  nameTe: string;
  scheduleLabel: string;
  scheduleLabelTe: string;
  timing: string;
  timingTe: string;
  description: string;
  descriptionTe: string;
  sevaAmount: number | null;
  category: string;
  isTentative: boolean;
  isDemo: boolean;
}

export function PoojaSection({ poojas }: { poojas: PoojaItem[] }) {
  const { lang, t } = useLanguage();
  const [selectedSeva, setSelectedSeva] = useState<string>("");
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [notes, setNotes] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const submitSevaEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch("/api/enquiries/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          mobile,
          subject: `Seva Enquiry: ${selectedSeva || "Pooja / Abhishekam"}`,
          enquiryType: "SEVA",
          message: `Preferred Date: ${preferredDate || "Flexible"}. Notes: ${notes || "N/A"}`,
        }),
      });
      if (res.ok) {
        setSent(true);
        setName("");
        setMobile("");
        setNotes("");
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="poojas" className="py-16 sm:py-24 bg-[#F2E8D5]/70 border-y border-[#DFD0B4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeader
          tag={t.sections.poojaTag}
          title={t.sections.poojaTitle}
          subtitle={
            lang === "te"
              ? "నిత్య పూజలు, బుధవారం ప్రత్యేక అభిషేకం మరియు పండుగ సేవా వివరాలు. అధికారిక నిర్ధారణ వరకు సమయాలు తాత్కాలికం."
              : "Daily darshan timings, Wednesday special Abhishekam, and festival poojas. Schedules remain tentative until officially confirmed by the Temple Trust."
          }
        />

        <div className="mb-8 max-w-2xl mx-auto flex items-center justify-center gap-2 rounded-full bg-amber-900/10 border border-amber-700/30 px-4 py-2 text-xs font-medium text-[#6E3B0B]">
          <AlertCircle className="w-4 h-4 shrink-0 text-[#D96B27]" />
          <span>{t.common.tentativeBadge}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Schedule List */}
          <div className="lg:col-span-7 space-y-4">
            {poojas.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl bg-white/95 p-5 sm:p-6 gold-border-frame flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#4A0E17] text-[#F5D98E]">
                      {lang === "te" ? p.scheduleLabelTe : p.scheduleLabel}
                    </span>
                    {p.isTentative && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-900 border border-amber-300">
                        {lang === "te" ? "తాత్కాలికం" : "Tentative"}
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[#4A0E17]">
                    {lang === "te" ? p.nameTe : p.name}
                  </h3>
                  <p className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#936B1E]">
                    <Clock className="w-4 h-4" />
                    <span>{lang === "te" ? p.timingTe : p.timing}</span>
                  </p>
                  <p className="text-xs sm:text-sm text-[#4E3121] leading-relaxed">
                    {lang === "te" ? p.descriptionTe : p.description}
                  </p>
                </div>
                <div className="sm:text-right shrink-0 flex sm:flex-col items-center sm:items-end justify-between gap-2">
                  {p.sevaAmount && (
                    <div className="font-display text-xl font-bold text-[#4A0E17]">
                      {formatINR(p.sevaAmount)}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSeva(lang === "te" ? p.nameTe : p.name);
                      setSent(false);
                    }}
                    className="px-4 py-2 rounded-full border border-[#4A0E17]/35 text-xs font-semibold text-[#4A0E17] hover:bg-[#4A0E17] hover:text-[#FAF4E8] transition-colors cursor-pointer"
                  >
                    {lang === "te" ? "సేవ విచారణ" : "Enquire Seva"}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Seva Booking Enquiry Panel */}
          <div className="lg:col-span-5 rounded-2xl bg-white p-6 sm:p-7 gold-border-frame">
            <h3 className="font-display text-2xl font-bold text-[#4A0E17] mb-1">
              {lang === "te" ? "పూజ / సేవా విచారణ" : "Seva Booking Enquiry"}
            </h3>
            <p className="text-xs text-[#6B4A35] mb-5">
              {lang === "te"
                ? "అభిషేకం, ప్రత్యేక పూజ లేదా దర్శన వివరాల కోసం మీ వివరాలు పంపండి."
                : "Submit an enquiry for Wednesday Abhishekam, special poojas, or darshan timings."}
            </p>

            {sent ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-5 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-700 mx-auto" />
                <p className="text-sm font-semibold text-emerald-900">
                  {lang === "te"
                    ? "మీ సేవా విచారణ నమోదైంది. ఆలయ ప్రతినిధులు త్వరలో సంప్రదిస్తారు."
                    : "Your Seva enquiry has been received. Temple coordinators will contact you."}
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="text-xs font-semibold text-[#4A0E17] underline cursor-pointer"
                >
                  {lang === "te" ? "మరొక విచారణ పంపండి" : "Send another enquiry"}
                </button>
              </div>
            ) : (
              <form onSubmit={submitSevaEnquiry} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#4E3121] mb-1">
                    {lang === "te" ? "సేవ పేరు" : "Seva / Pooja"}
                  </label>
                  <input
                    type="text"
                    value={selectedSeva}
                    onChange={(e) => setSelectedSeva(e.target.value)}
                    placeholder={
                      lang === "te"
                        ? "ఉదా: బుధవారం అభిషేకం"
                        : "e.g. Wednesday Abhishekam"
                    }
                    className="w-full rounded-xl border border-[#DFD0B4] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4E3121] mb-1">
                    {lang === "te" ? "భక్తుని పేరు *" : "Devotee Name *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-[#DFD0B4] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#4E3121] mb-1">
                      {lang === "te" ? "మొబైల్ నంబర్ *" : "Mobile Number *"}
                    </label>
                    <input
                      type="tel"
                      required
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      className="w-full rounded-xl border border-[#DFD0B4] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4E3121] mb-1">
                      {lang === "te" ? "కోరుకున్న తేదీ" : "Preferred Date"}
                    </label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-[#936B1E] absolute left-3 top-3 pointer-events-none" />
                      <input
                        type="date"
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="w-full rounded-xl border border-[#DFD0B4] pl-9 pr-3 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4E3121] mb-1">
                    {lang === "te" ? "గమనికలు / గోత్రం" : "Notes / Gothram"}
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full rounded-xl border border-[#DFD0B4] px-3.5 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={sending}
                  className="w-full py-3 rounded-full bg-[#4A0E17] text-[#F5D98E] text-sm font-bold hover:bg-[#641522] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {sending
                      ? t.common.loading
                      : lang === "te"
                        ? "సేవా విచారణ పంపండి"
                        : "Submit Seva Enquiry"}
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
