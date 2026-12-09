import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ensureBootstrapped } from "@/lib/bootstrap";
import { ReceiptClient } from "@/components/ReceiptClient";

export const dynamic = "force-dynamic";

export default async function DonationReceiptPage(context: {
  params: Promise<{ ref: string }>;
}) {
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
    notFound();
  }

  const maskedMobile =
    donation.mobile.length >= 4
      ? `${"*".repeat(Math.max(4, donation.mobile.length - 4))}${donation.mobile.slice(-4)}`
      : "****";

  return (
    <ReceiptClient
      receipt={{
        referenceNumber: donation.referenceNumber,
        donorName: donation.isAnonymous ? "Anonymous Devotee" : donation.donorName,
        maskedMobile,
        amount: donation.amount,
        purpose: donation.purpose,
        paymentMethod: donation.paymentMethod,
        status: donation.status,
        utrNumber: donation.utrNumber,
        gatewayPaymentId: donation.transactions[0]?.gatewayPaymentId ?? null,
        verifiedAt: donation.verifiedAt ? donation.verifiedAt.toISOString() : null,
        createdAt: donation.createdAt.toISOString(),
        isDemo: donation.isDemo,
      }}
    />
  );
}
