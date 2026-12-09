"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Utensils, Calendar, CheckCircle2, HeartHandshake } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { SectionHeader } from "./SectionHeader";
import { formatDate } from "@/lib/format";

export interface EventItem {
  id: string;
  title: string;
  titleTe: string;
  eventDate: string | Date;
  timeLabel: string;
  timeLabelTe: string;
  description: string;
  descriptionTe: string;
  category: string;
  posterUrl: string | null;
  contactInfo: string | null;
  isTentative: boolean;
  isDemo: boolean;
}

export function AnnadanamSection({ events }: { events: EventItem[] }) {
  const { lang, t } = useLanguage();
  const annadanamEvents = events.filter((e) => e.category === "ANNADANAM");

  const [sponsorName, setSponsorName] = useState("");
  const [mobile, setMobile] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [occasion, setOccasion] = useState("");
  const [guestCountEstimate, setGuestCountEstimate] = useState(100);
  const [amountPledged, setAmountPledged] = useState(5000);
  const [notes, setNotes] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const submitSponsorship = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/enquiries/annadanam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sponsorName,
          mobile,
          preferredDate,
          occasion,
          guestCountEstimate,
          amountPledged,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Submission failed");
      setDone(true);
      setSponsorName("");
      setMobile("");
      setOccasion("");
      setNotes("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit");
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="annadanam" className="py-16 sm:py-24 px-4 sm:px-6 max-w-7xl mx-auto">
      <SectionHeader
        tag={t.sections.annadanamTag}
        title={t.sections.annadanamTitle}
        subtitle={
          lang === "te"
            ? "అన్నదానం మహాదానం — పవిత్ర అన్నదాన సేవలో భాగస్వాములు కండి."
            : "Offer Annadanam and become part of a sacred service."
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Visual + Upcoming Annadanam Dates */}
        <div className="lg:col-span-6 space-y-6">
          <div className="rounded-2xl overflow-hidden gold-border-frame bg-white p-3">
            <img
              src="/visuals/annadanam-seva.jpg"
              alt="Annadanam Seva Conceptual Visual"
              className="w-full h-64 object-cover rounded-xl"
            />
            <div className="p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#936B1E] uppercase tracking-wider">
                <Utensils className="w-4 h-4" />
                <span>
                  {lang === "te"
                    ? "అన్నదాన సేవా విశిష్టత"
                    : "Sacred Food Offering (Annadanam)"}
                </span>
              </div>
              <p className="text-sm text-[#3B2314] leading-relaxed">
                {lang === "te"
                  ? "అయ్యప్ప భక్తులకు, గ్రామస్తులకు మరియు యాత్రికులకు విశేష పర్వదినాలలో మరియు నూతన సంవత్సర దినాలలో అన్నదాన ప్రసాద వితరణ నిర్వహించబడుతుంది. కుటుంబ శుభకార్యాల సందర్భంగా భక్తులు అన్నదాన సేవను స్పాన్సర్ చేయవచ్చు."
                  : "Annadanam is revered as the highest form of charity. Devotees may sponsor Annadanam on auspicious occasions, family milestones, New Year Day, or Mandala season days."}
              </p>
            </div>
          </div>

          {/* Upcoming Annadanam Dates */}
          <div className="rounded-2xl bg-[#F2E8D5] border border-[#DFD0B4] p-5 space-y-3">
            <h4 className="font-display text-xl font-bold text-[#4A0E17] flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#936B1E]" />
              <span>
                {lang === "te"
                  ? "రాబోయే అన్నదాన తేదీలు"
                  : "Upcoming Annadanam Dates"}
              </span>
            </h4>
            {annadanamEvents.length === 0 ? (
              <p className="text-xs text-[#5E3E29]">
                {lang === "te"
                  ? "అన్నదాన తేదీలు త్వరలో ప్రకటించబడతాయి."
                  : "Upcoming dates will be announced by the Temple Trust."}
              </p>
            ) : (
              <div className="space-y-2.5">
                {annadanamEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="rounded-xl bg-white/90 p-3.5 border border-[#C89B3C]/30 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-semibold text-sm text-[#4A0E17]">
                        {lang === "te" ? ev.titleTe : ev.title}
                      </p>
                      <p className="text-xs text-[#6B4A35]">
                        {formatDate(ev.eventDate, lang)} •{" "}
                        {lang === "te" ? ev.timeLabelTe : ev.timeLabel}
                      </p>
                    </div>
                    {ev.isTentative && (
                      <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-semibold">
                        {lang === "te" ? "తాత్కాలికం" : "Tentative"}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="pt-2">
              <Link
                href="/donations"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A0E17] hover:underline"
              >
                <HeartHandshake className="w-4 h-4 text-[#936B1E]" />
                <span>
                  {lang === "te"
                    ? "నేరుగా అన్నదాన విరాళం ఇవ్వండి →"
                    : "Contribute directly to Annadanam Fund →"}
                </span>
              </Link>
            </div>
          </div>
        </div>

        {/* Right: Annadanam Sponsorship Enquiry Form */}
        <div className="lg:col-span-6 rounded-2xl bg-white p-6 sm:p-8 gold-border-frame">
          <h3 className="font-display text-2xl font-bold text-[#4A0E17] mb-1">
            {lang === "te"
              ? "అన్నదాన స్పాన్సర్‌షిప్ విచారణ"
              : "Annadanam Sponsorship Enquiry"}
          </h3>
          <p className="text-xs text-[#6B4A35] mb-5">
            {lang === "te"
              ? "మీ పేరు, కోరుకున్న తేదీ మరియు వివరాలను పంపితే ట్రస్ట్ నిర్వాహకులు సంప్రదిస్తారు."
              : "Submit your preferred date and occasion. Our trust coordinators will confirm logistics."}
          </p>

          {done ? (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-6 text-center space-y-2">
              <CheckCircle2 className="w-9 h-9 text-emerald-700 mx-auto" />
              <p className="text-sm font-semibold text-emerald-900">
                {lang === "te"
                  ? "మీ అన్నదాన స్పాన్సర్‌షిప్ విచారణ నమోదైంది."
                  : "Annadanam sponsorship enquiry received!"}
              </p>
              <button
                type="button"
                onClick={() => setDone(false)}
                className="text-xs font-semibold text-[#4A0E17] underline cursor-pointer"
              >
                {lang === "te" ? "మరొక విచారణ పంపండి" : "Submit another enquiry"}
              </button>
            </div>
          ) : (
            <form onSubmit={submitSponsorship} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#4E3121] mb-1">
                    {lang === "te" ? "దాత / స్పాన్సర్ పేరు *" : "Sponsor Name *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={sponsorName}
                    onChange={(e) => setSponsorName(e.target.value)}
                    className="w-full rounded-xl border border-[#DFD0B4] px-3.5 py-2.5 text-sm"
                  />
                </div>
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
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#4E3121] mb-1">
                    {lang === "te" ? "కోరుకున్న తేదీ" : "Preferred Date"}
                  </label>
                  <input
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full rounded-xl border border-[#DFD0B4] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4E3121] mb-1">
                    {lang === "te" ? "సందర్భం (ఐచ్ఛికం)" : "Occasion (Optional)"}
                  </label>
                  <input
                    type="text"
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    placeholder={
                      lang === "te"
                        ? "జన్మదినం / వివాహ వార్షికోత్సవం"
                        : "Birthday / Anniversary / Family Prayer"
                    }
                    className="w-full rounded-xl border border-[#DFD0B4] px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#4E3121] mb-1">
                    {lang === "te" ? "భక్తుల అంచనా సంఖ్య" : "Estimated Devotees"}
                  </label>
                  <input
                    type="number"
                    min={10}
                    value={guestCountEstimate}
                    onChange={(e) => setGuestCountEstimate(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#DFD0B4] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4E3121] mb-1">
                    {lang === "te" ? "ప్రతిపాదిత విరాళం (₹)" : "Suggested Pledge (₹)"}
                  </label>
                  <input
                    type="number"
                    min={500}
                    value={amountPledged}
                    onChange={(e) => setAmountPledged(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#DFD0B4] px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4E3121] mb-1">
                  {lang === "te" ? "సందేశం" : "Additional Notes"}
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-[#DFD0B4] px-3.5 py-2 text-sm"
                />
              </div>

              {error && <p className="text-xs text-red-700">{error}</p>}

              <button
                type="submit"
                disabled={sending}
                className="w-full py-3 rounded-full bg-gradient-to-r from-[#4A0E17] to-[#6B1522] text-[#F5D98E] text-sm font-bold hover:brightness-110 cursor-pointer"
              >
                {sending
                  ? t.common.loading
                  : lang === "te"
                    ? "అన్నదాన స్పాన్సర్‌షిప్ పంపండి"
                    : "Submit Sponsorship Enquiry"}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
