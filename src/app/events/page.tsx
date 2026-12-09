import type { Metadata } from "next";
import { getPublicPageData } from "@/lib/publicData";
import { PageShell } from "@/components/PageShell";
import { EventsAndGallerySection } from "@/components/EventsAndGallerySection";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Upcoming Events & Temple Festival Calendar",
  description:
    "Explore upcoming poojas, Wednesday Abhishekam, Mandala Pooja, January 1 Annadanam, and Makara Sankranti celebrations at Ayyappa Swamy Temple, Esukathageli.",
};

export default async function EventsPage() {
  const data = await getPublicPageData();
  return (
    <PageShell announcements={data.announcements} settings={data.settings}>
      <EventsAndGallerySection events={data.events} gallery={data.gallery} />
    </PageShell>
  );
}
