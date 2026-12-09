import type { Metadata } from "next";
import { getPublicPageData } from "@/lib/publicData";
import { PageShell } from "@/components/PageShell";
import { DonationsPageClient } from "@/components/DonationsPageClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Donate to Temple Construction & Annadanam",
  description:
    "Support construction of Ayyappa Swamy Temple, Esukathageli, Andhra Pradesh via UPI, Net Banking, Cards, or Direct Bank Transfer with instant verifiable receipt.",
};

export default async function DonationsPage() {
  const data = await getPublicPageData();
  return (
    <PageShell announcements={data.announcements} settings={data.settings}>
      <DonationsPageClient
        settings={data.settings}
        summary={data.summary}
        donations={data.donations}
      />
    </PageShell>
  );
}
