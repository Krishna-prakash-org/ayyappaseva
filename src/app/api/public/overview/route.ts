import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureBootstrapped } from "@/lib/bootstrap";
import { getFundraisingSummary } from "@/lib/fundraising";

export async function GET() {
  await ensureBootstrapped();

  const [
    settingsRows,
    announcements,
    milestones,
    poojas,
    events,
    gallery,
    trustMembers,
    reviews,
    summary,
    recentVerifiedDonations,
  ] = await Promise.all([
    prisma.siteSetting.findMany(),
    prisma.announcement.findMany({
      where: { isActive: true },
      orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
    }),
    prisma.constructionMilestone.findMany({
      orderBy: { displayOrder: "asc" },
    }),
    prisma.pooja.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
    }),
    prisma.event.findMany({
      orderBy: { eventDate: "asc" },
    }),
    prisma.galleryItem.findMany({
      where: { isPublished: true },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
    }),
    prisma.trustMember.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
    }),
    prisma.review.findMany({
      where: { isApproved: true },
      orderBy: { reviewDate: "desc" },
    }),
    getFundraisingSummary(),
    prisma.donation.findMany({
      where: { status: "VERIFIED" },
      orderBy: { createdAt: "desc" },
      take: 30,
      select: {
        id: true,
        referenceNumber: true,
        donorName: true,
        amount: true,
        purpose: true,
        message: true,
        isAnonymous: true,
        consentToPublish: true,
        paymentMethod: true,
        isDemo: true,
        createdAt: true,
      },
    }),
  ]);

  const settings = Object.fromEntries(
    settingsRows.map((s) => [s.key, s.value])
  );

  // Enforce trust member contact privacy: omit phone/email unless showContact is true
  const safeTrustMembers = trustMembers.map((m) => ({
    ...m,
    phone: m.showContact ? m.phone : null,
    email: m.showContact ? m.email : null,
  }));

  // Enforce donor consent & anonymity
  const safeDonations = recentVerifiedDonations.map((d) => {
    const canShow = d.consentToPublish && !d.isAnonymous;
    return {
      id: d.id,
      referenceNumber: d.referenceNumber,
      displayName: canShow ? d.donorName : "Devotee (Anonymous / Private)",
      isAnonymousDisplay: !canShow,
      amount: d.consentToPublish ? d.amount : null,
      purpose: d.purpose,
      message: canShow ? d.message : null,
      paymentMethod: d.paymentMethod,
      isDemo: d.isDemo,
      createdAt: d.createdAt,
    };
  });

  return NextResponse.json({
    settings,
    announcements,
    milestones,
    poojas,
    events,
    gallery,
    trustMembers: safeTrustMembers,
    reviews,
    summary,
    donations: safeDonations,
  });
}
