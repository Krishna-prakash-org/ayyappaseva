import type { Metadata } from "next";
import { getPublicPageData } from "@/lib/publicData";
import { PageShell } from "@/components/PageShell";
import { PoojaSection } from "@/components/PoojaSection";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pooja Timings & Seva Enquiries",
  description:
    "View daily darshan timings, Wednesday Abhishekam schedule, Padi Pooja, and submit Seva enquiries for Ayyappa Swamy Temple, Esukathageli.",
};

export default async function PoojasPage() {
  const data = await getPublicPageData();
  return (
    <PageShell announcements={data.announcements} settings={data.settings}>
      <PoojaSection poojas={data.poojas} />
    </PageShell>
  );
}
