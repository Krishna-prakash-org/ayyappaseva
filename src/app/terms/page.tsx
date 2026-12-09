import type { Metadata } from "next";
import { getPublicPageData } from "@/lib/publicData";
import { PageShell } from "@/components/PageShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms and conditions for Ayyappa Swamy Temple, Esukathageli website.",
};

export default async function TermsPage() {
  const data = await getPublicPageData();
  return (
    <PageShell announcements={data.announcements} settings={data.settings}>
      <article className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-6 text-sm sm:text-base text-[#3B2314] leading-relaxed">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#4A0E17]">
          Terms & Conditions / నిబంధనలు & షరతులు
        </h1>
        <p>
          By accessing the digital platform of Ayyappa Swamy Temple, Esukathageli,
          Venkatapuram, Andhra Pradesh 517520, you agree to the following terms:
        </p>
        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[#4A0E17]">
            1. Temple Schedules & Events
          </h2>
          <p>
            Pooja timings, Wednesday Abhishekam hours, Irumudi Kattu dates, and
            festival schedules marked as Tentative are subject to temple construction
            progress and official confirmation by the Temple Trust.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[#4A0E17]">
            2. Enquiries & Seva Requests
          </h2>
          <p>
            Submitting an Irumudi, Annadanam, or Seva enquiry registers your request
            with the Temple Trust coordinators and does not constitute a final slot
            confirmation until confirmed by the temple office.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[#4A0E17]">
            3. Content & Demo Notice
          </h2>
          <p>
            Any items labeled DEMO represent sample development data or conceptual
            architectural visuals and will be replaced by official Temple Trust records
            and photography.
          </p>
        </section>
      </article>
    </PageShell>
  );
}
