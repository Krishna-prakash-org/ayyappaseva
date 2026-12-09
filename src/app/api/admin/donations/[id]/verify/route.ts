import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AuthError, requireAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

const actionSchema = z.object({
  action: z.enum(["VERIFY", "REJECT", "REFUND", "TOGGLE_CONSENT"]),
  consentToPublish: z.boolean().optional(),
  reason: z.string().max(300).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAdmin(["SUPER_ADMIN", "TREASURER"]);
    const { id } = await context.params;
    const body = await req.json();
    const parsed = actionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid action payload." }, { status: 400 });
    }

    const existing = await prisma.donation.findUnique({
      where: { id },
      include: { transactions: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Donation not found." }, { status: 404 });
    }

    const { action, consentToPublish, reason } = parsed.data;

    if (action === "TOGGLE_CONSENT") {
      const updated = await prisma.donation.update({
        where: { id },
        data: { consentToPublish: Boolean(consentToPublish) },
      });
      await logAudit({
        actorId: session.userId,
        actorEmail: session.email,
        action: "DONATION_CONSENT_UPDATED",
        entityType: "Donation",
        entityId: id,
        summary: `Updated publish consent for ${existing.referenceNumber} to ${Boolean(consentToPublish)}`,
        previousData: { consentToPublish: existing.consentToPublish },
        newData: { consentToPublish: updated.consentToPublish },
      });
      return NextResponse.json({ donation: updated });
    }

    if (action === "VERIFY") {
      if (existing.status === "VERIFIED") {
        return NextResponse.json({ error: "Already verified." }, { status: 400 });
      }
      const updated = await prisma.$transaction(async (db) => {
        const donor = await db.donor.upsert({
          where: { mobile: existing.mobile },
          update: {
            name: existing.donorName,
            totalContributed: { increment: existing.amount },
            donationCount: { increment: 1 },
          },
          create: {
            name: existing.donorName,
            mobile: existing.mobile,
            email: existing.email,
            totalContributed: existing.amount,
            donationCount: 1,
          },
        });

        await db.paymentTransaction.updateMany({
          where: { donationId: id },
          data: { status: "CAPTURED" },
        });

        return db.donation.update({
          where: { id },
          data: {
            donorId: donor.id,
            status: "VERIFIED",
            verifiedAt: new Date(),
            verifiedById: session.userId,
          },
        });
      });

      await logAudit({
        actorId: session.userId,
        actorEmail: session.email,
        action: "DONATION_VERIFIED",
        entityType: "Donation",
        entityId: id,
        summary: `Verified donation ${existing.referenceNumber} (₹${existing.amount}). ${reason || ""}`.trim(),
        previousData: { status: existing.status },
        newData: { status: updated.status },
      });
      return NextResponse.json({ donation: updated });
    }

    if (action === "REJECT" || action === "REFUND") {
      const newStatus = action === "REJECT" ? "REJECTED" : "REFUNDED";
      const updated = await prisma.$transaction(async (db) => {
        // If previously verified, decrement donor totals so totals stay exact
        if (existing.status === "VERIFIED" && existing.donorId) {
          await db.donor.update({
            where: { id: existing.donorId },
            data: {
              totalContributed: { decrement: existing.amount },
              donationCount: { decrement: 1 },
            },
          });
        }
        await db.paymentTransaction.updateMany({
          where: { donationId: id },
          data: { status: action === "REFUND" ? "REFUNDED" : "FAILED" },
        });
        return db.donation.update({
          where: { id },
          data: { status: newStatus },
        });
      });

      await logAudit({
        actorId: session.userId,
        actorEmail: session.email,
        action: `DONATION_${newStatus}`,
        entityType: "Donation",
        entityId: id,
        summary: `Marked donation ${existing.referenceNumber} as ${newStatus}. Reason: ${reason || "N/A"}`,
        previousData: { status: existing.status },
        newData: { status: newStatus },
      });
      return NextResponse.json({ donation: updated });
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Verify donation PATCH error:", err);
    return NextResponse.json(
      { error: "Failed to update donation status." },
      { status: 500 }
    );
  }
}
