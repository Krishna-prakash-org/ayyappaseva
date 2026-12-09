import type { Metadata } from "next";
import { getPublicPageData } from "@/lib/publicData";
import { PageShell } from "@/components/PageShell";
import { TrustReviewsContactSection } from "@/components/TrustReviewsContactSection";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Location, Directions & Contact Temple Trust",
  description:
    "Find Ayyappa Swamy Temple at MHF8+PVP, Esukathageli, Venkatapuram, Andhra Pradesh 517520. Get Google Maps directions, WhatsApp enquiry, and contact details.",
};

export default async function ContactPage() {
  const data = await getPublicPageData();
  return (
    <PageShell announcements={data.announcements} settings={data.settings}>
      <TrustReviewsContactSection
        trustMembers={data.trustMembers}
        reviews={data.reviews}
        settings={data.settings}
      />
    </PageShell>
  );
}
