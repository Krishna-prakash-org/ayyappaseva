"use client";

import React, { useState } from "react";
import {
  UserCheck,
  Phone,
  Mail,
  Star,
  ExternalLink,
  MapPin,
  MessageCircle,
  Send,
  CheckCircle2,
} from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { SectionHeader } from "./SectionHeader";
import { TEMPLE_IDENTITY } from "@/lib/i18n";
import { formatDate } from "@/lib/format";

export interface TrustMemberItem {
  id: string;
  fullName: string;
  fullNameTe: string;
  designation: string;
  designationTe: string;
  bio: string;
  bioTe: string;
  photoUrl: string | null;
  phone: string | null;
  email: string | null;
  showContact: boolean;
  isDemo: boolean;
}

export interface ReviewItem {
  id: string;
  devoteeName: string;
  rating: number;
  reviewText: string;
  reviewTextTe: string | null;
  reviewDate: string | Date;
  source: string;
  isDemo: boolean;
}

export function TrustReviewsContactSection({
  trustMembers,
  reviews,
  settings,
}: {
  trustMembers: TrustMemberItem[];
  reviews: ReviewItem[];
  settings: Record<string, string>;
}) {
  const { lang, t } = useLanguage();

  // Review Submission State
  const [revName, setRevName] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revText, setRevText] = useState("");
  const [revDone, setRevDone] = useState(false);

  // Contact Form State
  const [cName, setCName] = useState("");
  const [cMobile, setCMobile] = useState("");
  const [cEmail, setCEmail] = useState("");
  const [cSubject, setCSubject] = useState("");
  const [cType, setCType] = useState("GENERAL");
  const [cMessage, setCMessage] = useState("");
  const [cSending, setCSending] = useState(false);
  const [cDone, setCDone] = useState(false);
  const [cError, setCError] = useState("");

  const cleanWa = (settings.whatsapp_number || "").replace(/[^0-9]/g, "");
  const waLink = cleanWa
    ? `https://wa.me/${cleanWa}?text=${encodeURIComponent(
        "Swamiye Saranam Ayyappa. I have an enquiry regarding Ayyappa Swamy Temple, Esukathageli."
      )}`
    : null;

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        devoteeName: revName,
        rating: revRating,
        reviewText: revText,
      }),
    });
    if (res.ok) {
      setRevDone(true);
      setRevName("");
      setRevText("");
    }
  };

  const submitContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setCSending(true);
    setCError("");
    try {
      const res = await fetch("/api/enquiries/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cName,
          mobile: cMobile,
          email: cEmail,
          subject: cSubject,
          enquiryType: cType,
          message: cMessage,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send enquiry");
      setCDone(true);
      setCName("");
      setCMobile("");
      setCEmail("");
      setCSubject("");
      setCMessage("");
    } catch (err) {
      setCError(err instanceof Error ? err.message : "Submission error");
    } finally {
      setCSending(false);
    }
  };

  return (
    <>
      {/* M. Trust Members */}
      <section
        id="trust"
        className="py-16 sm:py-24 bg-[#F2E8D5]/75 border-y border-[#DFD0B4]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SectionHeader
            tag={t.sections.trustTag}
            title={t.sections.trustTitle}
            subtitle={
              lang === "te"
                ? "ఆలయ నిర్మాణం మరియు నిర్వహణను పర్యవేక్షిస్తున్న ట్రస్ట్ సభ్యుల వివరాలు (అడ్మిన్ ద్వారా మార్చుకోవచ్చు)."
                : "Temple Trust stewardship profiles. Contact numbers are displayed only when explicitly approved by each member."
            }
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {trustMembers.map((m) => (
              <div
                key={m.id}
                className="rounded-2xl bg-white p-6 gold-border-frame flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-4 mb-4">
                    {m.photoUrl ? (
                      <img
                        src={m.photoUrl}
                        alt={lang === "te" ? m.fullNameTe : m.fullName}
                        className="w-16 h-16 rounded-full object-cover border-2 border-[#C89B3C]"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-[#4A0E17] text-[#F5D98E] flex items-center justify-center border-2 border-[#C89B3C] shrink-0">
                        <UserCheck className="w-7 h-7" />
                      </div>
                    )}
                    <div>
                      {m.isDemo && (
                        <span className="inline-block px-2 py-0.5 rounded bg-[#F2E8D5] text-[#936B1E] text-[10px] font-bold mb-1">
                          {t.common.demoBadge}
                        </span>
                      )}
                      <h3 className="font-display text-xl font-bold text-[#4A0E17] leading-snug">
                        {lang === "te" ? m.fullNameTe : m.fullName}
                      </h3>
                      <p className="text-xs font-semibold text-[#936B1E]">
                        {lang === "te" ? m.designationTe : m.designation}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-[#4E3121] leading-relaxed">
                    {lang === "te" ? m.bioTe : m.bio}
                  </p>
                </div>

                {m.showContact && (m.phone || m.email) && (
                  <div className="mt-4 pt-3 border-t border-[#E9DEC8] text-xs space-y-1 text-[#4A0E17]">
                    {m.phone && (
                      <p className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-[#936B1E]" />
                        <span>{m.phone}</span>
                      </p>
                    )}
                    {m.email && (
                      <p className="flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-[#936B1E]" />
                        <span>{m.email}</span>
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* N. Devotee Reviews & Google Maps Rating */}
      <section id="reviews" className="py-16 sm:py-24 px-4 sm:px-6 max-w-7xl mx-auto">
        <SectionHeader
          tag={t.sections.reviewsTag}
          title={t.sections.reviewsTitle}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Google Maps Rating Callout + Reviews List */}
          <div className="lg:col-span-7 space-y-5">
            <div className="rounded-2xl maroon-surface text-[#FAF4E8] p-6 sm:p-7 border border-[#C89B3C]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="flex text-[#F5D98E]">
                    {[1, 2, 3, 4].map((s) => (
                      <Star key={s} className="w-5 h-5 fill-[#F5D98E]" />
                    ))}
                    <Star className="w-5 h-5 fill-[#F5D98E]/40" />
                  </div>
                  <span className="font-display text-2xl font-bold text-[#F5D98E]">
                    {TEMPLE_IDENTITY.providedRating}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#FAF4E8]/85">
                  {lang === "te"
                    ? `గూగుల్ మ్యాప్స్ రేటింగ్ (${TEMPLE_IDENTITY.providedReviewCount} సమీక్షలు) • అసలైన భక్తుల సమీక్షలు చదవండి లేదా మీ అనుభవం పంచుకోండి.`
                    : `Provided Google Maps Rating (${TEMPLE_IDENTITY.providedReviewCount} reviews) — View genuine devotee feedback or share yours directly on Google Maps.`}
                </p>
              </div>
              <a
                href={TEMPLE_IDENTITY.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#C89B3C] text-[#2B180E] text-xs font-bold hover:brightness-105"
              >
                <span>
                  {lang === "te" ? "గూగుల్ మ్యాప్స్ లో సమీక్షించండి" : "Open Google Maps Listing"}
                </span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>

            <div className="space-y-4">
              {reviews.map((r) => (
                <div
                  key={r.id}
                  className="rounded-2xl bg-white p-5 gold-border-frame space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-[#4A0E17]">
                      {r.devoteeName}
                    </span>
                    <div className="flex items-center gap-1 text-[#C89B3C]">
                      {Array.from({ length: r.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-[#C89B3C]" />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-[#3B2314] leading-relaxed">
                    {lang === "te" && r.reviewTextTe ? r.reviewTextTe : r.reviewText}
                  </p>
                  <p className="text-[11px] text-[#7A5520]">
                    {formatDate(r.reviewDate, lang)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Share Experience Form (Moderated by Admin) */}
          <div className="lg:col-span-5 rounded-2xl bg-white p-6 sm:p-7 gold-border-frame">
            <h3 className="font-display text-2xl font-bold text-[#4A0E17] mb-1">
              {lang === "te" ? "మీ ఆలయ అనుభవాన్ని పంచుకోండి" : "Share Devotee Feedback"}
            </h3>
            <p className="text-xs text-[#6B4A35] mb-5">
              {lang === "te"
                ? "ట్రస్ట్ ఆమోదం తర్వాత మీ అభిప్రాయం ఇక్కడ ప్రదర్శించబడుతుంది."
                : "Genuine feedback is published after moderation by the Temple Trust."}
            </p>
            {revDone ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-5 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-700 mx-auto" />
                <p className="text-sm font-semibold text-emerald-900">
                  {lang === "te"
                    ? "ధన్యవాదాలు! మీ సమీక్ష ఆమోదానికి పంపబడింది."
                    : "Thank you! Your feedback has been submitted for approval."}
                </p>
              </div>
            ) : (
              <form onSubmit={submitReview} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#4E3121] mb-1">
                    {lang === "te" ? "మీ పేరు *" : "Your Name *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={revName}
                    onChange={(e) => setRevName(e.target.value)}
                    className="w-full rounded-xl border border-[#DFD0B4] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4E3121] mb-1">
                    {lang === "te" ? "రేటింగ్" : "Rating"}
                  </label>
                  <select
                    value={revRating}
                    onChange={(e) => setRevRating(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#DFD0B4] px-3.5 py-2.5 text-sm"
                  >
                    <option value={5}>5 ★ - Excellent</option>
                    <option value={4}>4 ★ - Very Good</option>
                    <option value={3}>3 ★ - Good</option>
                    <option value={2}>2 ★ - Fair</option>
                    <option value={1}>1 ★ - Needs Improvement</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4E3121] mb-1">
                    {lang === "te" ? "మీ అనుభవం *" : "Your Experience *"}
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={revText}
                    onChange={(e) => setRevText(e.target.value)}
                    className="w-full rounded-xl border border-[#DFD0B4] px-3.5 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-[#4A0E17] text-[#F5D98E] text-sm font-bold cursor-pointer"
                >
                  {lang === "te" ? "అభిప్రాయం పంపండి" : "Submit Review"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* O. Location & Contact */}
      <section
        id="contact"
        className="py-16 sm:py-24 bg-[#F2E8D5]/75 border-t border-[#DFD0B4]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SectionHeader
            tag={t.sections.contactTag}
            title={t.sections.contactTitle}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Map & Direct Details */}
            <div className="lg:col-span-6 space-y-5">
              <div className="rounded-2xl overflow-hidden gold-border-frame bg-white">
                <iframe
                  title="Ayyappa Swamy Temple, Esukathageli Google Map"
                  src={TEMPLE_IDENTITY.googleMapsEmbedUrl}
                  className="w-full h-72 sm:h-80 border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              <div className="rounded-2xl bg-white p-6 gold-border-frame space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#936B1E] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-[#4A0E17]">
                      {lang === "te"
                        ? TEMPLE_IDENTITY.nameTe
                        : TEMPLE_IDENTITY.nameEn}
                    </p>
                    <p className="text-[#4E3121] text-xs sm:text-sm mt-0.5">
                      {lang === "te"
                        ? TEMPLE_IDENTITY.addressTe
                        : TEMPLE_IDENTITY.address}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                  <div className="flex items-center gap-2 text-[#3B2314]">
                    <Phone className="w-4 h-4 text-[#936B1E]" />
                    <span>{settings.contact_phone || "[Pending trust phone]"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[#3B2314]">
                    <Mail className="w-4 h-4 text-[#936B1E]" />
                    <span className="truncate">
                      {settings.contact_email || "[Pending trust email]"}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <a
                    href={TEMPLE_IDENTITY.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#4A0E17] text-[#F5D98E] text-xs font-bold hover:bg-[#641522]"
                  >
                    <MapPin className="w-4 h-4" />
                    <span>{t.common.getDirections}</span>
                  </a>
                  {waLink ? (
                    <a
                      href={waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>{t.common.whatsappUs}</span>
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#F2E8D5] text-[#6B4A35] text-xs font-medium">
                      <MessageCircle className="w-4 h-4" />
                      <span>
                        {lang === "te"
                          ? "వాట్సాప్ నంబర్ అడ్మిన్‌లో త్వరలో చేర్చబడుతుంది"
                          : "WhatsApp number configurable in Admin"}
                      </span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Contact Enquiry Form */}
            <div className="lg:col-span-6 rounded-2xl bg-white p-6 sm:p-8 gold-border-frame">
              <h3 className="font-display text-2xl font-bold text-[#4A0E17] mb-1">
                {lang === "te" ? "ఆలయ విచారణ ఫారం" : "Send an Enquiry to Temple Trust"}
              </h3>
              <p className="text-xs text-[#6B4A35] mb-5">
                {lang === "te"
                  ? "సందర్శన, విరాళాలు, పూజలు లేదా స్వచ్ఛంద సేవకు సంబంధించిన ప్రశ్నలు పంపండి."
                  : "Reach out regarding temple visit, donations, poojas, or volunteering."}
              </p>

              {cDone ? (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-6 text-center space-y-2">
                  <CheckCircle2 className="w-9 h-9 text-emerald-700 mx-auto" />
                  <p className="text-sm font-semibold text-emerald-900">
                    {lang === "te"
                      ? "మీ సందేశం విజయవంతంగా పంపబడింది."
                      : "Your enquiry has been sent successfully."}
                  </p>
                  <button
                    type="button"
                    onClick={() => setCDone(false)}
                    className="text-xs font-semibold text-[#4A0E17] underline cursor-pointer"
                  >
                    {lang === "te" ? "మరొక సందేశం పంపండి" : "Send another message"}
                  </button>
                </div>
              ) : (
                <form onSubmit={submitContact} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#4E3121] mb-1">
                        {lang === "te" ? "పేరు *" : "Full Name *"}
                      </label>
                      <input
                        type="text"
                        required
                        value={cName}
                        onChange={(e) => setCName(e.target.value)}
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
                        value={cMobile}
                        onChange={(e) => setCMobile(e.target.value)}
                        className="w-full rounded-xl border border-[#DFD0B4] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#4E3121] mb-1">
                        {lang === "te" ? "విభాగం" : "Enquiry Type"}
                      </label>
                      <select
                        value={cType}
                        onChange={(e) => setCType(e.target.value)}
                        className="w-full rounded-xl border border-[#DFD0B4] px-3.5 py-2.5 text-sm"
                      >
                        <option value="GENERAL">General Temple Enquiry</option>
                        <option value="DONATION">Donation / Construction</option>
                        <option value="SEVA">Pooja / Seva</option>
                        <option value="VOLUNTEER">Volunteer Seva</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#4E3121] mb-1">
                        {lang === "te" ? "ఇమెయిల్" : "Email (Optional)"}
                      </label>
                      <input
                        type="email"
                        value={cEmail}
                        onChange={(e) => setCEmail(e.target.value)}
                        className="w-full rounded-xl border border-[#DFD0B4] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4E3121] mb-1">
                      {lang === "te" ? "విషయం *" : "Subject *"}
                    </label>
                    <input
                      type="text"
                      required
                      value={cSubject}
                      onChange={(e) => setCSubject(e.target.value)}
                      className="w-full rounded-xl border border-[#DFD0B4] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4E3121] mb-1">
                      {lang === "te" ? "సందేశం *" : "Message *"}
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={cMessage}
                      onChange={(e) => setCMessage(e.target.value)}
                      className="w-full rounded-xl border border-[#DFD0B4] px-3.5 py-2 text-sm"
                    />
                  </div>
                  {cError && <p className="text-xs text-red-700">{cError}</p>}
                  <button
                    type="submit"
                    disabled={cSending}
                    className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#4A0E17] to-[#6B1522] text-[#F5D98E] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>
                      {cSending
                        ? t.common.loading
                        : lang === "te"
                          ? "విచారణ పంపండి"
                          : "Send Enquiry"}
                    </span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
