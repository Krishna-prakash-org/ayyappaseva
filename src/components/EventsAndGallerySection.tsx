"use client";

import React, { useMemo, useState } from "react";
import { CalendarDays, Clock, ZoomIn, ZoomOut, X, PlayCircle, Image as ImageIcon } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { SectionHeader } from "./SectionHeader";
import { formatDate } from "@/lib/format";
import type { EventItem } from "./AnnadanamSection";

export interface GalleryRecord {
  id: string;
  title: string;
  titleTe: string;
  caption: string | null;
  captionTe: string | null;
  category: string;
  mediaType: string;
  mediaUrl: string;
  thumbnailUrl: string | null;
  isDemo: boolean;
}

const GALLERY_CATEGORIES = [
  { key: "ALL", en: "All", te: "అన్నీ" },
  { key: "CONSTRUCTION", en: "Temple Construction", te: "ఆలయ నిర్మాణం" },
  { key: "TEMPLE", en: "Temple Photos", te: "ఆలయ చిత్రాలు" },
  { key: "POOJAS", en: "Poojas", te: "పూజలు" },
  { key: "ANNADANAM", en: "Annadanam", te: "అన్నదానం" },
  { key: "FESTIVALS", en: "Festivals", te: "ఉత్సవాలు" },
  { key: "DEVOTEES", en: "Devotees & Events", te: "భక్తులు & కార్యక్రమాలు" },
];

export function EventsAndGallerySection({
  events,
  gallery,
}: {
  events: EventItem[];
  gallery: GalleryRecord[];
}) {
  const { lang, t } = useLanguage();
  const [selectedCat, setSelectedCat] = useState("ALL");
  const [mediaFilter, setMediaFilter] = useState<"ALL" | "IMAGE" | "VIDEO">("ALL");
  const [lightboxItem, setLightboxItem] = useState<GalleryRecord | null>(null);
  const [zoom, setZoom] = useState(1);

  const filteredGallery = useMemo(() => {
    return gallery.filter((g) => {
      const catOk = selectedCat === "ALL" || g.category === selectedCat;
      const typeOk = mediaFilter === "ALL" || g.mediaType === mediaFilter;
      return catOk && typeOk;
    });
  }, [gallery, selectedCat, mediaFilter]);

  return (
    <>
      {/* K. Upcoming Events Calendar */}
      <section
        id="events"
        className="py-16 sm:py-24 bg-[#F2E8D5]/70 border-y border-[#DFD0B4]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SectionHeader
            tag={t.sections.eventsTag}
            title={t.sections.eventsTitle}
            subtitle={
              lang === "te"
                ? "అడ్మిన్ ద్వారా ఎప్పటికప్పుడు మార్చుకోగల పండుగలు, ప్రత్యేక పూజలు మరియు అన్నదాన ఉత్సవ క్యాలెండర్."
                : "Admin-configurable temple calendar featuring Wednesday Abhishekam, Mandala Pooja, January 1 Annadanam, and Makara Sankranti."
            }
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {events.map((ev) => {
              const dt = new Date(ev.eventDate);
              const dayNum = dt.toLocaleDateString("en-IN", {
                day: "2-digit",
                timeZone: "Asia/Kolkata",
              });
              const monthShort = dt.toLocaleDateString("en-IN", {
                month: "short",
                timeZone: "Asia/Kolkata",
              });

              return (
                <div
                  key={ev.id}
                  className="rounded-2xl bg-white p-5 sm:p-6 gold-border-frame flex gap-4 sm:gap-5 items-start"
                >
                  {/* Calendar Date Leaf */}
                  <div className="w-16 sm:w-20 rounded-xl bg-[#4A0E17] text-[#FAF4E8] text-center py-3 shrink-0 border border-[#C89B3C]/60">
                    <div className="text-[11px] uppercase tracking-widest text-[#E6C674]">
                      {monthShort}
                    </div>
                    <div className="font-display text-2xl sm:text-3xl font-bold leading-none mt-1">
                      {dayNum}
                    </div>
                  </div>

                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F2E8D5] text-[#4A0E17] border border-[#C89B3C]/40 uppercase">
                        {ev.category}
                      </span>
                      {ev.isTentative && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-900">
                          {lang === "te" ? "తాత్కాలిక తేదీ" : "Tentative"}
                        </span>
                      )}
                      {ev.isDemo && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-stone-100 text-stone-600">
                          {t.common.demoBadge}
                        </span>
                      )}
                    </div>

                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[#4A0E17]">
                      {lang === "te" ? ev.titleTe : ev.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#7A5520] font-medium">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="w-3.5 h-3.5" />
                        {formatDate(ev.eventDate, lang)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {lang === "te" ? ev.timeLabelTe : ev.timeLabel}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#4E3121] leading-relaxed">
                      {lang === "te" ? ev.descriptionTe : ev.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* L. Temple Visual & Video Gallery */}
      <section id="gallery" className="py-16 sm:py-24 px-4 sm:px-6 max-w-7xl mx-auto">
        <SectionHeader
          tag={t.sections.galleryTag}
          title={t.sections.galleryTitle}
          subtitle={
            lang === "te"
              ? "ఆలయ నిర్మాణం, పూజలు మరియు అన్నదాన చిత్రాలు. అసలు ఫోటోలు అప్‌లోడ్ చేసే వరకు నమూనా చిత్రాలు ప్రదర్శించబడతాయి."
              : "Explore construction progress, poojas, and community seva. Placeholder graphics are clearly labeled DEMO until actual temple photos are uploaded in Admin."
          }
        />

        {/* Category & Media Filters */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap justify-center gap-1.5">
            {GALLERY_CATEGORIES.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => setSelectedCat(c.key)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  selectedCat === c.key
                    ? "bg-[#4A0E17] text-[#F5D98E]"
                    : "bg-[#F2E8D5] text-[#4E3121] hover:bg-[#E9DEC8]"
                }`}
              >
                {lang === "te" ? c.te : c.en}
              </button>
            ))}
          </div>

          <div className="inline-flex bg-[#F2E8D5] p-1 rounded-full border border-[#DFD0B4]">
            {[
              { key: "ALL" as const, label: lang === "te" ? "అన్నీ" : "All", icon: null },
              {
                key: "IMAGE" as const,
                label: lang === "te" ? "చిత్రాలు" : "Photos",
                icon: ImageIcon,
              },
              {
                key: "VIDEO" as const,
                label: lang === "te" ? "వీడియోలు" : "Videos",
                icon: PlayCircle,
              },
            ].map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setMediaFilter(m.key)}
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                    mediaFilter === m.key
                      ? "bg-[#4A0E17] text-[#FAF4E8]"
                      : "text-[#4E3121]"
                  }`}
                >
                  {Icon && <Icon className="w-3.5 h-3.5" />}
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Responsive Masonry Columns */}
        {filteredGallery.length === 0 ? (
          <div className="rounded-2xl bg-white/80 p-12 text-center text-sm text-[#6B4A35] gold-border-frame">
            {lang === "te"
              ? "ఈ విభాగంలో ప్రస్తుతం చిత్రాలు లేదా వీడియోలు లేవు."
              : "No photos or videos in this category yet. Upload media via /admin."}
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
            {filteredGallery.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  setLightboxItem(item);
                  setZoom(1);
                }}
                className="break-inside-avoid rounded-2xl overflow-hidden bg-white gold-border-frame group cursor-pointer"
              >
                <div className="relative overflow-hidden bg-[#24060B]">
                  {item.mediaType === "VIDEO" ? (
                    <div className="aspect-video flex items-center justify-center bg-[#2B070E] text-[#F5D98E]">
                      <PlayCircle className="w-14 h-14 opacity-90 group-hover:scale-110 transition-transform" />
                    </div>
                  ) : (
                    <img
                      src={item.mediaUrl}
                      alt={lang === "te" ? item.titleTe : item.title}
                      className="w-full h-auto object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                  )}
                  {item.isDemo && (
                    <span className="absolute top-3 left-3 px-2 py-0.5 rounded bg-black/75 text-[#F1D58D] text-[10px] font-bold">
                      {t.common.demoBadge}
                    </span>
                  )}
                  <span className="absolute bottom-3 right-3 p-2 rounded-full bg-black/60 text-[#FAF4E8] opacity-0 group-hover:opacity-100 transition-opacity">
                    <ZoomIn className="w-4 h-4" />
                  </span>
                </div>
                <div className="p-4">
                  <h4 className="font-semibold text-sm text-[#4A0E17]">
                    {lang === "te" ? item.titleTe : item.title}
                  </h4>
                  {(item.caption || item.captionTe) && (
                    <p className="text-xs text-[#6B4A35] mt-1">
                      {lang === "te" ? item.captionTe || item.caption : item.caption}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Fullscreen Zoom Lightbox */}
        {lightboxItem && (
          <div
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex flex-col items-center justify-center p-4"
            onClick={() => setLightboxItem(null)}
          >
            <div
              className="w-full max-w-5xl flex items-center justify-between text-[#FAF4E8] pb-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                <h4 className="font-display text-xl font-bold text-[#F5D98E]">
                  {lang === "te" ? lightboxItem.titleTe : lightboxItem.title}
                </h4>
                <p className="text-xs text-[#FAF4E8]/75">
                  {lang === "te"
                    ? lightboxItem.captionTe || lightboxItem.caption
                    : lightboxItem.caption}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {lightboxItem.mediaType === "IMAGE" && (
                  <>
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.max(0.75, z - 0.25))}
                      className="p-2 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
                      aria-label="Zoom out"
                    >
                      <ZoomOut className="w-4 h-4" />
                    </button>
                    <span className="text-xs font-mono px-1">{Math.round(zoom * 100)}%</span>
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.min(2.5, z + 0.25))}
                      className="p-2 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
                      aria-label="Zoom in"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxItem(null)}
                  className="p-2 rounded-full bg-white/15 hover:bg-white/25 cursor-pointer"
                  aria-label="Close viewer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div
              className="max-w-5xl max-h-[80vh] overflow-auto rounded-xl border border-[#C89B3C]/40 bg-black flex items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              {lightboxItem.mediaType === "VIDEO" ? (
                <video
                  src={lightboxItem.mediaUrl}
                  controls
                  autoPlay
                  className="max-h-[75vh] w-auto"
                />
              ) : (
                <img
                  src={lightboxItem.mediaUrl}
                  alt={lightboxItem.title}
                  style={{ transform: `scale(${zoom})`, transformOrigin: "center" }}
                  className="max-h-[75vh] w-auto transition-transform duration-200"
                />
              )}
            </div>
          </div>
        )}
      </section>
    </>
  );
}
