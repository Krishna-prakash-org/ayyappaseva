"use client";

import React, { useState } from "react";
import { CheckCircle2, Flame, PackageCheck, PhoneCall } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { SectionHeader } from "./SectionHeader";

export function IrumudiSection({ contactPhone }: { contactPhone?: string }) {
  const { lang, t } = useLanguage();
  const [devoteeName, setDevoteeName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [groupSize, setGroupSize] = useState(1);
  const [preferredDate, setPreferredDate] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/enquiries/irumudi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          devoteeName,
          mobile,
          email,
          groupSize,
          preferredDate,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to register enquiry.");
      setDone(true);
      setDevoteeName("");
      setMobile("");
      setNotes("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error submitting form.");
    } finally {
      setSubmitting(false);
    }
  };

  const traditionalItems =
    lang === "te"
      ? [
          "నేతి కొబ్బరికాయ (నెయ్యితో నింపిన ముద్ర కొబ్బరికాయ)",
          "బియ్యం (ముందు మరియు వెనుక అరలలో పవిత్ర నైవేద్యానికి)",
          "కర్పూరం, అగరబత్తీలు, పసుపు, కుంకుమ & విభూతి",
          "చందనం, బెల్లం, అటుకులు, ఎండు ద్రాక్ష, ఖర్జూరం",
          "రెండు జతల పవిత్ర సంచులు (ముందు ముడి – స్వామికి, వెనుక ముడి – యాత్రకు)",
        ]
      : [
          "Neyyuthenga (Ghee-filled sacred coconut for Abhishekam)",
          "Raw rice divided across the front & back compartments",
          "Camphor, incense sticks, turmeric, kumkum, and vibhuti",
          "Sandalwood paste, jaggery, beaten rice, raisins, and dry fruits",
          "Traditional two-compartment cloth bundle (Munmudi & Pinmudi)",
        ];

  return (
    <section id="irumudi" className="py-16 sm:py-24 maroon-surface text-[#FAF4E8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeader
          tag={t.sections.irumudiTag}
          title={t.sections.irumudiTitle}
          subtitle={
            lang === "te"
              ? "శబరిమల అయ్యప్ప దీక్షా విధానంలో అత్యంత పవిత్రమైన ఇరుముడి కట్టు సమాచారం మరియు సహాయ నమోదు."
              : "Guidance on traditional Irumudi significance, preparation items, and local Irumudi Kattu coordination at Esukathageli."
          }
          dark
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Information Guide */}
          <div className="lg:col-span-7 space-y-6">
            <div className="relative rounded-2xl overflow-hidden border border-[#C89B3C]/40 shadow-xl">
              <img
                src="/visuals/irumudi-sacred.jpg"
                alt="Traditional Irumudi two-knot sacred bundle beside glowing Nilavilakku"
                className="w-full h-56 sm:h-64 object-cover"
              />
              <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded bg-black/70 text-[#F1D58D] text-[10px] font-semibold">
                {lang === "te"
                  ? "సంప్రదాయ ఇరుముడి దృశ్యం (DEMO)"
                  : "TRADITIONAL CONCEPT VISUAL (DEMO)"}
              </div>
            </div>
            <div className="rounded-2xl bg-white/[0.06] border border-[#C89B3C]/35 p-6 space-y-3">
              <h3 className="font-display text-2xl font-bold text-[#F5D98E] flex items-center gap-2">
                <Flame className="w-5 h-5 text-[#D96B27]" />
                <span>
                  {lang === "te"
                    ? "ఇరుముడి అంటే ఏమిటి? దాని విశిష్టత"
                    : "What is Irumudi & Its Spiritual Importance"}
                </span>
              </h3>
              <p className="text-sm sm:text-base text-[#FAF4E8]/85 leading-relaxed">
                {lang === "te"
                  ? "ఇరుముడి అంటే 'రెండు ముడులు' కలిగిన పవిత్ర మూట. ముందు ముడిలో స్వామి అభిషేకానికి నేతి కొబ్బరికాయ, పూజా ద్రవ్యాలు ఉంటాయి; వెనుక ముడిలో యాత్రికుని మార్గమధ్య ఆహార అవసరాలు ఉంటాయి. గురుస్వామి ఆశీస్సులతో 41 రోజుల నిష్ఠతో కూడిన దీక్ష తర్వాత ఇరుముడి ధరిస్తారు."
                  : "Irumudi literally means 'two-knot bundle'. The front compartment (Munmudi) holds sacred offerings for Lord Ayyappa including the ghee-filled coconut, while the back compartment (Pinmudi) carries provisions for the pilgrim's journey, symbolizing detachment and devotion under a Guruswamy's guidance."}
              </p>
            </div>

            <div className="rounded-2xl bg-white/[0.06] border border-[#C89B3C]/35 p-6 space-y-4">
              <h4 className="font-display text-xl font-bold text-[#F5D98E] flex items-center gap-2">
                <PackageCheck className="w-5 h-5 text-[#E6C674]" />
                <span>
                  {lang === "te"
                    ? "ఇరుముడికి అవసరమైన ముఖ్య సామగ్రి (సాధారణ మార్గదర్శి)"
                    : "Traditional Items Required for Irumudi Preparation"}
                </span>
              </h4>
              <ul className="space-y-2.5 text-sm text-[#FAF4E8]/85">
                {traditionalItems.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="text-[#E6C674] mt-0.5">✦</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-3 border-t border-white/10 text-xs text-[#F5D98E]/90 space-y-1">
                <p>
                  <strong>
                    {lang === "te"
                      ? "పడి పూజ & ఇరుముడి కట్టు తేదీలు:"
                      : "Padi Pooja & Irumudi Kattu Dates:"}
                  </strong>{" "}
                  {lang === "te"
                    ? "ఆలయ నిర్మాణం మరియు గురుస్వాముల లభ్యతను బట్టి తేదీలు నిర్ణయించబడతాయి. దయచేసి ముందుగా విచారించండి."
                    : "Conducted subject to temple schedule confirmation and Guruswamy availability. Please submit an enquiry for confirmed dates."}
                </p>
                <p className="flex items-center gap-1.5 pt-1">
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>{contactPhone || "[Official helpline pending trust update]"}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Irumudi Registration / Enquiry Form */}
          <div className="lg:col-span-5 rounded-2xl bg-[#FAF4E8] text-[#2B180E] p-6 sm:p-7 border-2 border-[#C89B3C]/60 shadow-xl">
            <h3 className="font-display text-2xl font-bold text-[#4A0E17] mb-1">
              {lang === "te"
                ? "ఇరుముడి నమోదు / విచారణ"
                : "Irumudi Registration & Enquiry"}
            </h3>
            <p className="text-xs text-[#6B4A35] mb-5">
              {lang === "te"
                ? "ఇరుముడి కట్టు తేదీలు మరియు సదుపాయాల కోసం మీ పేరు నమోదు చేసుకోండి."
                : "Register your group size and preferred date for Irumudi Kattu coordination."}
            </p>

            {done ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-5 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-700 mx-auto" />
                <p className="text-sm font-semibold text-emerald-900">
                  {lang === "te"
                    ? "మీ ఇరుముడి విచారణ నమోదైంది. స్వామియే శరణం అయ్యప్ప!"
                    : "Irumudi enquiry recorded. Swamiye Saranam Ayyappa!"}
                </p>
                <button
                  type="button"
                  onClick={() => setDone(false)}
                  className="text-xs font-semibold text-[#4A0E17] underline cursor-pointer"
                >
                  {lang === "te" ? "మరొక నమోదు చేయండి" : "Submit another registration"}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#4E3121] mb-1">
                    {lang === "te" ? "భక్తుని / గురుస్వామి పేరు *" : "Devotee / Guruswamy Name *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={devoteeName}
                    onChange={(e) => setDevoteeName(e.target.value)}
                    className="w-full rounded-xl border border-[#DFD0B4] bg-white px-3.5 py-2.5 text-sm"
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
                      className="w-full rounded-xl border border-[#DFD0B4] bg-white px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4E3121] mb-1">
                      {lang === "te" ? "బృందం సంఖ్య" : "Number of Swamis"}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={200}
                      value={groupSize}
                      onChange={(e) => setGroupSize(Number(e.target.value))}
                      className="w-full rounded-xl border border-[#DFD0B4] bg-white px-3.5 py-2.5 text-sm"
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
                      className="w-full rounded-xl border border-[#DFD0B4] bg-white px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4E3121] mb-1">
                      {lang === "te" ? "ఇమెయిల్" : "Email (Optional)"}
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-xl border border-[#DFD0B4] bg-white px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4E3121] mb-1">
                    {lang === "te" ? "అదనపు వివరాలు" : "Notes / Questions"}
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full rounded-xl border border-[#DFD0B4] bg-white px-3.5 py-2 text-sm"
                  />
                </div>
                {error && <p className="text-xs text-red-700">{error}</p>}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-full bg-[#4A0E17] text-[#F5D98E] text-sm font-bold hover:bg-[#641522] cursor-pointer"
                >
                  {submitting
                    ? t.common.loading
                    : lang === "te"
                      ? "ఇరుముడి విచారణ నమోదు చేయండి"
                      : "Register Irumudi Enquiry"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
