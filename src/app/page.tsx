import React from "react";
import { getPublicPageData } from "@/lib/publicData";
import { PageShell } from "@/components/PageShell";
import { HeroSection } from "@/components/HeroSection";
import { IntroAndConstructionSection } from "@/components/IntroAndConstructionSection";
import { FundraisingDashboardSection } from "@/components/FundraisingDashboardSection";
import { DonorWallSection } from "@/components/DonorWallSection";
import { PoojaSection } from "@/components/PoojaSection";
import { IrumudiSection } from "@/components/IrumudiSection";
import { AnnadanamSection } from "@/components/AnnadanamSection";
import { EventsAndGallerySection } from "@/components/EventsAndGallerySection";
import { TrustReviewsContactSection } from "@/components/TrustReviewsContactSection";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getPublicPageData();

  return (
    <PageShell announcements={data.announcements} settings={data.settings}>
      {/* C. Immersive 3D Hero Section */}
      <HeroSection />

      {/* D & E. Temple Introduction + Construction Journey */}
      <IntroAndConstructionSection
        settings={data.settings}
        milestones={data.milestones}
      />

      {/* F. Live Fundraising Dashboard */}
      <FundraisingDashboardSection summary={data.summary} />

      {/* G. Donor Appreciation Wall */}
      <DonorWallSection donations={data.donations} />

      {/* H. Pooja & Seva Information */}
      <PoojaSection poojas={data.poojas} />

      {/* I. Irumudi Information Center */}
      <IrumudiSection contactPhone={data.settings.contact_phone} />

      {/* J. Annadanam Section */}
      <AnnadanamSection events={data.events} />

      {/* K & L. Upcoming Events + Temple Gallery */}
      <EventsAndGallerySection events={data.events} gallery={data.gallery} />

      {/* M, N & O. Trust Members + Devotee Reviews + Location & Contact */}
      <TrustReviewsContactSection
        trustMembers={data.trustMembers}
        reviews={data.reviews}
        settings={data.settings}
      />
    </PageShell>
  );
}
