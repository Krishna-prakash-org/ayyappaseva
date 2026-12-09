import type { Metadata } from "next";
import { getPublicPageData } from "@/lib/publicData";
import { PageShell } from "@/components/PageShell";
import { AnnadanamSection } from "@/components/AnnadanamSection";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Annadanam Sacred Food Seva & Sponsorship",
  description:
    "Offer Annadanam and become part of a sacred service at Ayyappa Swamy Temple, Esukathageli. View upcoming dates and submit a sponsorship enquiry.",
};

export default async function AnnadanamPage() {
  const data = await getPublicPageData();
  return (
    <PageShell announcements={data.announcements} settings={data.settings}>
      <AnnadanamSection events={data.events} />
    </PageShell>
  );
}
