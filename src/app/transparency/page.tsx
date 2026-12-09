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
  const pageData = await getPublicPageData();
  const summary = await getFundraisingSummary();

  let publicDonations = pageData.donations.map((d) => ({
    id: d.id,
    transactionId: d.referenceNumber,
    date: d.createdAt,
    amount: d.amount ?? 0,
    category: d.purpose,
    description: `Contribution by ${d.displayName}`,
    paymentMethod: d.paymentMethod,
    verificationStatus: "VERIFIED",
    isDemo: d.isDemo,
  }));
  let expenses: Array<{
    id: string;
    transactionCode: string;
    title: string;
    titleTe: string;
    category: string;
    amount: number;
    vendorName: string | null;
    description: string;
    descriptionTe: string;
    billUrl: string | null;
    expenseDate: string;
    verificationStatus: string;
    isDemo: boolean;
  }> = [];
  let auditTrail: Array<{
    id: string;
    action: string;
    entityType: string;
    summary: string;
    createdAt: string;
  }> = [];

  try {
    await ensureBootstrapped();
    const [dbDonations, dbExpenses, dbAudit] = await Promise.all([
      prisma.donation.findMany({
        where: { status: { in: ["VERIFIED", "REFUNDED", "REJECTED"] } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.expense.findMany({ orderBy: { expenseDate: "desc" } }),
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

    publicDonations = dbDonations.map((d) => ({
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

    expenses = dbExpenses.map((e) => ({
      ...e,
      expenseDate: e.expenseDate.toISOString(),
    }));

    auditTrail = dbAudit.map((a) => ({
      id: a.id,
      action: a.action,
      entityType: a.entityType,
      summary: a.summary,
      createdAt: a.createdAt.toISOString(),
    }));
  } catch {
    // Fallback to preview state when database is not yet connected on Vercel
  }

  return (
    <PageShell announcements={pageData.announcements} settings={pageData.settings}>
      <TransparencyClient
        summary={summary}
        donations={publicDonations}
        expenses={expenses}
        milestones={pageData.milestones}
        auditTrail={auditTrail}
      />
    </PageShell>
  );
}
