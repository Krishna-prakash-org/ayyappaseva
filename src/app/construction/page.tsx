import type { Metadata } from "next";
import { getPublicPageData } from "@/lib/publicData";
import { PageShell } from "@/components/PageShell";
import { IntroAndConstructionSection } from "@/components/IntroAndConstructionSection";
import { FundraisingDashboardSection } from "@/components/FundraisingDashboardSection";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Temple Construction Journey & Progress",
  description:
    "Follow the active construction milestones, completed foundation works, ongoing sanctum building, and fundraising goals of Ayyappa Swamy Temple, Esukathageli.",
};

export default async function ConstructionPage() {
  const data = await getPublicPageData();
  return (
    <PageShell announcements={data.announcements} settings={data.settings}>
      <IntroAndConstructionSection
        settings={data.settings}
        milestones={data.milestones}
      />
      <FundraisingDashboardSection summary={data.summary} />
    </PageShell>
  );
}
