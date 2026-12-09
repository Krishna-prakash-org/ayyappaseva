import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureBootstrapped } from "@/lib/bootstrap";
import { getFundraisingSummary } from "@/lib/fundraising";

export async function GET() {
  await ensureBootstrapped();

  const [summary, donations, expenses, milestones, auditLogs] = await Promise.all([
    getFundraisingSummary(),
    prisma.donation.findMany({
      where: { status: { in: ["VERIFIED", "REFUNDED", "REJECTED"] } },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        referenceNumber: true,
        donorName: true,
        amount: true,
        purpose: true,
        paymentMethod: true,
        status: true,
        isAnonymous: true,
        consentToPublish: true,
        isDemo: true,
        createdAt: true,
        verifiedAt: true,
      },
    }),
    prisma.expense.findMany({
      orderBy: { expenseDate: "desc" },
    }),
    prisma.constructionMilestone.findMany({
      orderBy: { displayOrder: "asc" },
    }),
    prisma.auditLog.findMany({
      where: {
        entityType: { in: ["Donation", "Expense", "SiteSetting", "ConstructionMilestone"] },
      },
      orderBy: { createdAt: "desc" },
      take: 25,
      select: {
        id: true,
        action: true,
        entityType: true,
        summary: true,
        createdAt: true,
      },
    }),
  ]);

  const publicDonations = donations.map((d) => ({
    id: d.id,
    transactionId: d.referenceNumber,
    date: d.createdAt,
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

  return NextResponse.json({
    summary,
    donations: publicDonations,
    expenses,
    milestones,
    recentAuditTrail: auditLogs,
  });
}
