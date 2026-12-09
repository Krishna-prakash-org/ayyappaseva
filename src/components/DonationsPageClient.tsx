"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import { SectionHeader } from "@/components/SectionHeader";
import { DonationFormWidget } from "@/components/DonationFormWidget";
import { FundraisingDashboardSection } from "@/components/FundraisingDashboardSection";
import { DonorWallSection, type PublicDonationItem } from "@/components/DonorWallSection";
import type { FundraisingSummary } from "@/lib/fundraising";

export function DonationsPageClient({
  settings,
  summary,
  donations,
}: {
  settings: Record<string, string>;
  summary: FundraisingSummary;
  donations: PublicDonationItem[];
}) {
  const { lang } = useLanguage();
  const router = useRouter();

  return (
    <div>
      <section className="py-12 sm:py-16 px-4 sm:px-6 max-w-5xl mx-auto">
        <SectionHeader
          tag={lang === "te" ? "ఆలయ నిర్మాణం & సేవా విరాళాలు" : "Sacred Offerings & Construction Fund"}
          title={
            lang === "te"
              ? "శ్రీ అయ్యప్ప స్వామి ఆలయానికి విరాళం ఇవ్వండి"
              : "Support Ayyappa Swamy Temple, Esukathageli"
          }
          subtitle={
            lang === "te"
              ? "ఆలయ నిర్మాణం, నిత్య అన్నదానం మరియు పూజా సేవల కొరకు మీ భక్తి కానుకను సమర్పించండి."
              : "Contribute securely toward Temple Construction, Annadanam, or Pooja Sevas. Receive a verifiable reference number and downloadable receipt."
          }
        />
        <DonationFormWidget
          settings={settings}
          onSuccessRefresh={() => router.refresh()}
        />
      </section>

      <FundraisingDashboardSection summary={summary} />
      <DonorWallSection donations={donations} />
    </div>
  );
}
