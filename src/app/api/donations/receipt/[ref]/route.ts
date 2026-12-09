import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureBootstrapped } from "@/lib/bootstrap";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ ref: string }> }
) {
  await ensureBootstrapped();
  const { ref } = await context.params;

  const donation = await prisma.donation.findUnique({
    where: { referenceNumber: ref },
    include: {
      transactions: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  if (!donation) {
    return NextResponse.json(
      { error: "Donation receipt not found." },
      { status: 404 }
    );
  }

  // Mask sensitive contact fields on public receipt URL
  const maskedMobile =
    donation.mobile.length >= 4
      ? `${"*".repeat(Math.max(4, donation.mobile.length - 4))}${donation.mobile.slice(-4)}`
      : "****";

  return NextResponse.json({
    referenceNumber: donation.referenceNumber,
    donorName: donation.isAnonymous ? "Anonymous Devotee" : donation.donorName,
    maskedMobile,
    amount: donation.amount,
    purpose: donation.purpose,
    paymentMethod: donation.paymentMethod,
    status: donation.status,
    utrNumber: donation.utrNumber,
    gatewayPaymentId: donation.transactions[0]?.gatewayPaymentId ?? null,
    verifiedAt: donation.verifiedAt,
    createdAt: donation.createdAt,
    isDemo: donation.isDemo,
  });
}
