import { prisma } from "./prisma";
import { ensureBootstrapped } from "./bootstrap";
import { getFundraisingSummary } from "./fundraising";
import { FALLBACK_PUBLIC_DATA } from "./demoFallback";

export async function getPublicPageData() {
  try {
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
      verifiedDonations,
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
        take: 40,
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

    const safeTrustMembers = trustMembers.map((m) => ({
      ...m,
      phone: m.showContact ? m.phone : null,
      email: m.showContact ? m.email : null,
    }));

    const safeDonations = verifiedDonations.map((d) => {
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
        createdAt: d.createdAt.toISOString(),
      };
    });

    return {
      settings,
      announcements,
      milestones,
      poojas,
      events: events.map((e) => ({ ...e, eventDate: e.eventDate.toISOString() })),
      gallery,
      trustMembers: safeTrustMembers,
      reviews: reviews.map((r) => ({ ...r, reviewDate: r.reviewDate.toISOString() })),
      summary,
      donations: safeDonations,
    };
  } catch (err) {
    console.warn(
      "[publicData] Database unavailable — serving safe DEMO fallback:",
      err instanceof Error ? err.message : err
    );
    return FALLBACK_PUBLIC_DATA;
  }
}
