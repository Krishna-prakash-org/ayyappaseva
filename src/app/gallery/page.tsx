import type { Metadata } from "next";
import { getPublicPageData } from "@/lib/publicData";
import { PageShell } from "@/components/PageShell";
import { EventsAndGallerySection } from "@/components/EventsAndGallerySection";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Temple Gallery — Construction, Poojas & Annadanam",
  description:
    "Browse photo and video gallery of Ayyappa Swamy Temple, Esukathageli construction progress, poojas, Annadanam, and festivals.",
};

export default async function GalleryPage() {
  const data = await getPublicPageData();
  return (
    <PageShell announcements={data.announcements} settings={data.settings}>
      <EventsAndGallerySection events={data.events} gallery={data.gallery} />
    </PageShell>
  );
}
