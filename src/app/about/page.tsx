import type { Metadata } from "next";
import { getPublicPageData } from "@/lib/publicData";
import { PageShell } from "@/components/PageShell";
import { IntroAndConstructionSection } from "@/components/IntroAndConstructionSection";
import { TrustReviewsContactSection } from "@/components/TrustReviewsContactSection";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Temple & Trust Members",
  description:
    "Learn about Ayyappa Swamy Temple in Esukathageli, Venkatapuram, Andhra Pradesh, its spiritual mission, and the Temple Construction Trust.",
};

export default async function AboutPage() {
  const data = await getPublicPageData();
  return (
    <PageShell announcements={data.announcements} settings={data.settings}>
      <IntroAndConstructionSection
        settings={data.settings}
        milestones={data.milestones}
      />
      <TrustReviewsContactSection
        trustMembers={data.trustMembers}
        reviews={data.reviews}
        settings={data.settings}
      />
    </PageShell>
  );
}
