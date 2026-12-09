import type { Metadata } from "next";
import { getPublicPageData } from "@/lib/publicData";
import { PageShell } from "@/components/PageShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Donation Disclaimer",
  description:
    "Donation terms, verification policy, and tax exemption disclaimer for Ayyappa Swamy Temple, Esukathageli.",
};

export default async function DonationDisclaimerPage() {
  const data = await getPublicPageData();
  return (
    <PageShell announcements={data.announcements} settings={data.settings}>
      <article className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-6 text-sm sm:text-base text-[#3B2314] leading-relaxed">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#4A0E17]">
          Donation Disclaimer / విరాళాల నిరాకరణ ప్రకటన
        </h1>
        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[#4A0E17]">
            1. Voluntary Contributions
          </h2>
          <p>
            All donations made toward Temple Construction, Annadanam, Pooja
            Sponsorship, or General Temple Maintenance are strictly voluntary offerings
            to support Ayyappa Swamy Temple, Esukathageli.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[#4A0E17]">
            2. Verification & Receipts
          </h2>
          <p>
            Online gateway payments are credited to the public fundraising total only
            after server-side cryptographic signature verification. Direct Bank
            Transfers are counted only after the Temple Treasurer verifies the UTR
            against the official trust bank statement.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[#4A0E17]">
            3. Tax Exemption & Official Bank Details
          </h2>
          <p>
            {data.settings.trust_reg_note ||
              "Official Trust Registration and 80G tax-exemption eligibility will be explicitly stated once confirmed and published by the Temple Trust."}
          </p>
          <p>
            Devotees should verify that bank account details displayed on the donation
            page are officially published by the Temple Trust before making direct
            bank transfers.
          </p>
        </section>
      </article>
    </PageShell>
  );
}
