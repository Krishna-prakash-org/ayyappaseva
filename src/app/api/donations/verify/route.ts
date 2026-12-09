import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifyPaymentSignature } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

const verifySchema = z.object({
  orderId: z.string().min(5),
  paymentId: z.string().min(5),
  signature: z.string().min(16),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";

  try {
    const body = await req.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payment verification payload." },
        { status: 400 }
      );
    }

    const { orderId, paymentId, signature } = parsed.data;

    // Strict server-side HMAC-SHA256 verification
    const isValidSignature = verifyPaymentSignature(orderId, paymentId, signature);
    if (!isValidSignature) {
      await logAudit({
        actorEmail: "payment-verifier",
        action: "PAYMENT_SIGNATURE_FAILED",
        entityType: "PaymentTransaction",
        summary: `Rejected invalid payment signature for order ${orderId}`,
        ipAddress: ip,
      });
      return NextResponse.json(
        { error: "Payment signature verification failed." },
        { status: 400 }
      );
    }

    const tx = await prisma.paymentTransaction.findUnique({
      where: { gatewayOrderId: orderId },
      include: { donation: true },
    });

    if (!tx) {
      return NextResponse.json(
        { error: "Payment order not found." },
        { status: 404 }
      );
    }

    // Prevent duplicate verification / double counting
    if (tx.donation.status === "VERIFIED" && tx.status === "CAPTURED") {
      return NextResponse.json({
        alreadyVerified: true,
        referenceNumber: tx.donation.referenceNumber,
        status: tx.donation.status,
      });
    }

    // Check if paymentId was already captured on another order
    const duplicatePayment = await prisma.paymentTransaction.findUnique({
      where: { gatewayPaymentId: paymentId },
    });
    if (duplicatePayment && duplicatePayment.id !== tx.id) {
      return NextResponse.json(
        { error: "Duplicate payment reference detected." },
        { status: 409 }
      );
    }

    await prisma.$transaction(async (db) => {
      await db.paymentTransaction.update({
        where: { id: tx.id },
        data: {
          gatewayPaymentId: paymentId,
          gatewaySignature: signature,
          status: "CAPTURED",
        },
      });

      const donor = await db.donor.upsert({
        where: { mobile: tx.donation.mobile },
        update: {
          name: tx.donation.donorName,
          email: tx.donation.email || undefined,
          totalContributed: { increment: tx.donation.amount },
          donationCount: { increment: 1 },
        },
        create: {
          name: tx.donation.donorName,
          mobile: tx.donation.mobile,
          email: tx.donation.email,
          totalContributed: tx.donation.amount,
          donationCount: 1,
        },
      });

      await db.donation.update({
        where: { id: tx.donation.id },
        data: {
          donorId: donor.id,
          status: "VERIFIED",
          verifiedAt: new Date(),
        },
      });
    });

    await logAudit({
      actorEmail: "payment-verifier",
      action: "DONATION_PAYMENT_VERIFIED",
      entityType: "Donation",
      entityId: tx.donation.id,
      summary: `Verified payment ${paymentId} for donation ${tx.donation.referenceNumber} (₹${tx.donation.amount}) via ${tx.gatewayProvider}`,
      ipAddress: ip,
    });

    return NextResponse.json({
      verified: true,
      referenceNumber: tx.donation.referenceNumber,
      amount: tx.donation.amount,
      purpose: tx.donation.purpose,
      mode: tx.gatewayProvider,
    });
  } catch (err) {
    console.error("Verify payment error:", err);
    return NextResponse.json(
      { error: "Server verification failed." },
      { status: 500 }
    );
  }
}
