import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthError, requireAdmin } from "@/lib/auth";
import { getFundraisingSummary } from "@/lib/fundraising";

export async function GET() {
  try {
    const session = await requireAdmin();

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      summary,
      todayDonations,
      monthlyDonations,
      pendingVerifications,
      donations,
      donors,
      expenses,
      milestones,
      poojas,
      irumudiEnquiries,
      annadanamSponsorships,
      events,
      gallery,
      trustMembers,
      reviews,
      contactEnquiries,
      announcements,
      settings,
      auditLogs,
      adminUsers,
    ] = await Promise.all([
      getFundraisingSummary(),
      prisma.donation.aggregate({
        where: { status: "VERIFIED", createdAt: { gte: todayStart } },
        _sum: { amount: true },
      }),
      prisma.donation.aggregate({
        where: { status: "VERIFIED", createdAt: { gte: monthStart } },
        _sum: { amount: true },
      }),
      prisma.donation.count({ where: { status: "PENDING_VERIFICATION" } }),
      prisma.donation.findMany({
        orderBy: { createdAt: "desc" },
        include: { transactions: true },
      }),
      prisma.donor.findMany({ orderBy: { totalContributed: "desc" } }),
      prisma.expense.findMany({ orderBy: { expenseDate: "desc" } }),
      prisma.constructionMilestone.findMany({ orderBy: { displayOrder: "asc" } }),
      prisma.pooja.findMany({ orderBy: { displayOrder: "asc" } }),
      prisma.irumudiEnquiry.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.annadanamSponsorship.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.event.findMany({ orderBy: { eventDate: "asc" } }),
      prisma.galleryItem.findMany({ orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }] }),
      prisma.trustMember.findMany({ orderBy: { displayOrder: "asc" } }),
      prisma.review.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.contactEnquiry.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.announcement.findMany({ orderBy: [{ priority: "desc" }, { createdAt: "desc" }] }),
      prisma.siteSetting.findMany({ orderBy: { category: "asc" } }),
      prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 100 }),
      session.role === "SUPER_ADMIN"
        ? prisma.adminUser.findMany({
            select: {
              id: true,
              email: true,
              name: true,
              role: true,
              isActive: true,
              lastLoginAt: true,
              createdAt: true,
            },
            orderBy: { createdAt: "asc" },
          })
        : Promise.resolve([]),
    ]);

    return NextResponse.json({
      session,
      overview: {
        ...summary,
        todayDonations: todayDonations._sum.amount ?? 0,
        monthlyDonations: monthlyDonations._sum.amount ?? 0,
        pendingVerifications,
        upcomingEventsCount: events.filter((e) => new Date(e.eventDate) >= todayStart)
          .length,
      },
      donations,
      donors,
      expenses,
      milestones,
      poojas,
      irumudiEnquiries,
      annadanamSponsorships,
      events,
      gallery,
      trustMembers,
      reviews,
      contactEnquiries,
      announcements,
      settings,
      auditLogs,
      adminUsers,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Admin dashboard error:", err);
    return NextResponse.json(
      { error: "Failed to load admin dashboard." },
      { status: 500 }
    );
  }
}
