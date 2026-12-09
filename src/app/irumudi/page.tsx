import type { Metadata } from "next";
import { getPublicPageData } from "@/lib/publicData";
import { PageShell } from "@/components/PageShell";
import { IrumudiSection } from "@/components/IrumudiSection";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Irumudi Information Center & Registration",
  description:
    "Guidance on Irumudi spiritual significance, items required, Padi Pooja, and online Irumudi Kattu enquiry registration at Esukathageli Ayyappa Temple.",
};

export default async function IrumudiPage() {
  const data = await getPublicPageData();
  return (
    <PageShell announcements={data.announcements} settings={data.settings}>
      <IrumudiSection contactPhone={data.settings.contact_phone} />
    </PageShell>
  );
}
