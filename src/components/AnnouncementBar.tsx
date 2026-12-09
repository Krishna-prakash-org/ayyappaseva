"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Megaphone, X, ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

export interface AnnouncementItem {
  id: string;
  title: string;
  titleTe: string;
  category: string;
  linkUrl?: string | null;
}

export function AnnouncementBar({
  announcements,
  isDemoMode = true,
}: {
  announcements: AnnouncementItem[];
  isDemoMode?: boolean;
}) {
  const { lang, t } = useLanguage();
  const [idx, setIdx] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || announcements.length === 0) {
    return isDemoMode ? (
      <div className="bg-[#24060b] text-[#f3d98d] text-xs py-1.5 px-4 text-center border-b border-[#c89b3c]/25 no-print">
        {t.demoBanner}
      </div>
    ) : null;
  }

  const current = announcements[idx % announcements.length];
  const label = lang === "te" ? current.titleTe : current.title;

  return (
    <div className="no-print">
      <div className="bg-[#2B070E] text-[#FAF4E8] border-b border-[#C89B3C]/35 px-3 py-2 text-xs sm:text-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span className="inline-flex items-center gap-1 shrink-0 rounded-full bg-[#C89B3C]/20 border border-[#C89B3C]/50 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[#E6C674] uppercase">
              <Megaphone className="w-3 h-3" />
              {current.category}
            </span>
            {current.linkUrl ? (
              <Link
                href={current.linkUrl}
                className="truncate hover:text-[#E6C674] transition-colors font-medium"
              >
                {label}
              </Link>
            ) : (
              <span className="truncate font-medium">{label}</span>
            )}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {announcements.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setIdx((p) => (p - 1 + announcements.length) % announcements.length)
                  }
                  className="p-1 rounded hover:bg-white/10 text-[#E6C674]"
                  aria-label="Previous announcement"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIdx((p) => (p + 1) % announcements.length)}
                  className="p-1 rounded hover:bg-white/10 text-[#E6C674]"
                  aria-label="Next announcement"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setDismissed(true)}
              className="p-1 rounded hover:bg-white/10 text-[#FAF4E8]/70"
              aria-label="Close announcement bar"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
      {isDemoMode && (
        <div className="bg-[#3D140C] text-[#F4D990] text-[11px] sm:text-xs py-1 px-4 text-center border-b border-[#C89B3C]/25">
          {t.demoBanner}
        </div>
      )}
    </div>
  );
}
