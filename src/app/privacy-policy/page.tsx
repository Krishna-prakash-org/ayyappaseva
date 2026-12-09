import type { Metadata } from "next";
import { getPublicPageData } from "@/lib/publicData";
import { PageShell } from "@/components/PageShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy policy for Ayyappa Swamy Temple, Esukathageli digital portal.",
};

export default async function PrivacyPolicyPage() {
  const data = await getPublicPageData();
  return (
    <PageShell announcements={data.announcements} settings={data.settings}>
      <article className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-6 text-sm sm:text-base text-[#3B2314] leading-relaxed">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#4A0E17]">
          Privacy Policy / గోప్యతా విధానం
        </h1>
        <p>
          Ayyappa Swamy Temple, Esukathageli respects the privacy of all devotees,
          donors, and visitors using this website.
        </p>
        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[#4A0E17]">
            1. Information We Collect
          </h2>
          <p>
            When you submit a donation, Irumudi enquiry, Annadanam sponsorship request,
            or contact form, we collect your name, mobile number, optional email
            address, and donation/enquiry details strictly to process temple services,
            issue receipts, and maintain statutory trust records.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[#4A0E17]">
            2. Donor Consent & Public Recognition
          </h2>
          <p>
            Mobile numbers, email addresses, and payment credentials are never
            published publicly. Donor names and contribution amounts appear on the
            public Donor Appreciation Wall only when the donor explicitly grants
            consent and does not select the Anonymous donation option.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[#4A0E17]">
            3. Financial Security & Audit Integrity
          </h2>
          <p>
            Online payments are verified server-side through authorized gateway
            cryptographic signatures. All financial state changes are recorded in an
            append-only audit log accessible only to authorized Trust administrators.
          </p>
        </section>
      </article>
    </PageShell>
  );
}
