import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthError, requireAdmin } from "@/lib/auth";
import { donationCreateSchema } from "@/lib/validation";
import { generateDonationRef } from "@/lib/format";
import { logAudit } from "@/lib/audit";

export async function POST(req: NextRequest) {
  try {
    const session = await requireAdmin(["SUPER_ADMIN", "TREASURER"]);
    const body = await req.json();
    const parsed = donationCreateSchema.safeParse({
      ...body,
      paymentMethod: body.paymentMethod || "CASH_OFFLINE",
    });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid donation data" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const referenceNumber = generateDonationRef();
    const status = body.markVerified ? "VERIFIED" : "PENDING_VERIFICATION";

    const result = await prisma.$transaction(async (db) => {
      let donorId: string | null = null;
      if (status === "VERIFIED") {
        const donor = await db.donor.upsert({
          where: { mobile: d.mobile },
          update: {
            name: d.donorName,
            email: d.email || undefined,
            totalContributed: { increment: d.amount },
            donationCount: { increment: 1 },
          },
          create: {
            name: d.donorName,
            mobile: d.mobile,
            email: d.email || null,
            totalContributed: d.amount,
            donationCount: 1,
          },
        });
        donorId = donor.id;
      }

      const donation = await db.donation.create({
        data: {
          referenceNumber,
          donorId,
          donorName: d.donorName,
          mobile: d.mobile,
          email: d.email || null,
          amount: d.amount,
          purpose: d.purpose,
          message: d.message || null,
          isAnonymous: d.isAnonymous,
          consentToPublish: d.consentToPublish,
          paymentMethod: d.paymentMethod,
          utrNumber: d.utrNumber || null,
          status,
          verifiedAt: status === "VERIFIED" ? new Date() : null,
          verifiedById: status === "VERIFIED" ? session.userId : null,
          isDemo: Boolean(body.isDemo),
        },
      });

      await db.paymentTransaction.create({
        data: {
          donationId: donation.id,
          gatewayProvider: "ADMIN_MANUAL",
          gatewayPaymentId: d.utrNumber || referenceNumber,
          amount: d.amount,
          status: status === "VERIFIED" ? "CAPTURED" : "PENDING_MANUAL",
        },
      });

      return donation;
    });

    await logAudit({
      actorId: session.userId,
      actorEmail: session.email,
      action: "ADMIN_ADD_DONATION",
      entityType: "Donation",
      entityId: result.id,
      summary: `Added manual donation ${result.referenceNumber} (₹${result.amount}, ${result.status})`,
      newData: result,
    });

    return NextResponse.json({ donation: result }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Admin add donation error:", err);
    return NextResponse.json(
      { error: "Failed to add donation." },
      { status: 500 }
    );
  }
}
