import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ensureBootstrapped } from "@/lib/bootstrap";
import { getFundraisingSummary } from "@/lib/fundraising";
import { getPublicPageData } from "@/lib/publicData";
import { PageShell } from "@/components/PageShell";
import { TransparencyClient } from "@/components/TransparencyClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Financial Transparency & Construction Ledger",
  description:
    "Publicly verifiable financial ledger for Ayyappa Swamy Temple, Esukathageli: verified donations, construction expenses, remaining balance, and immutable audit trail.",
};

export default async function TransparencyPage() {
  await ensureBootstrapped();
  const [pageData, summary, donations, expenses, milestones, auditTrail] =
    await Promise.all([
      getPublicPageData(),
      getFundraisingSummary(),
      prisma.donation.findMany({
        where: { status: { in: ["VERIFIED", "REFUNDED", "REJECTED"] } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.expense.findMany({
        orderBy: { expenseDate: "desc" },
      }),
      prisma.constructionMilestone.findMany({
        orderBy: { displayOrder: "asc" },
      }),
      prisma.auditLog.findMany({
        where: {
          entityType: {
            in: ["Donation", "Expense", "SiteSetting", "ConstructionMilestone"],
          },
        },
        orderBy: { createdAt: "desc" },
        take: 30,
      }),
    ]);

  const publicDonations = donations.map((d) => ({
    id: d.id,
    transactionId: d.referenceNumber,
    date: d.createdAt.toISOString(),
    amount: d.amount,
    category: d.purpose,
    description:
      d.consentToPublish && !d.isAnonymous
        ? `Contribution by ${d.donorName}`
        : "Contribution by Devotee (Privacy Protected)",
    paymentMethod: d.paymentMethod,
    verificationStatus: d.status,
    isDemo: d.isDemo,
  }));

  return (
    <PageShell announcements={pageData.announcements} settings={pageData.settings}>
      <TransparencyClient
        summary={summary}
        donations={publicDonations}
        expenses={expenses.map((e) => ({
          ...e,
          expenseDate: e.expenseDate.toISOString(),
        }))}
        milestones={milestones}
        auditTrail={auditTrail.map((a) => ({
          id: a.id,
          action: a.action,
          entityType: a.entityType,
          summary: a.summary,
          createdAt: a.createdAt.toISOString(),
        }))}
      />
    </PageShell>
  );
}
