import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyWebhookHmac } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature =
    req.headers.get("x-razorpay-signature") ||
    req.headers.get("x-ast-signature") ||
    "";

  if (!signature || !verifyWebhookHmac(rawBody, signature)) {
    return NextResponse.json(
      { error: "Invalid webhook signature" },
      { status: 401 }
    );
  }

  try {
    const event = JSON.parse(rawBody) as {
      event: string;
      payload?: {
        payment?: {
          entity?: {
            id?: string;
            order_id?: string;
            status?: string;
            amount?: number;
          };
        };
      };
    };

    const paymentEntity = event.payload?.payment?.entity;
    const orderId = paymentEntity?.order_id;
    const paymentId = paymentEntity?.id;

    if (!orderId) {
      return NextResponse.json({ received: true, ignored: true });
    }

    const tx = await prisma.paymentTransaction.findUnique({
      where: { gatewayOrderId: orderId },
      include: { donation: true },
    });

    if (!tx) {
      return NextResponse.json({ received: true, unknownOrder: true });
    }

    if (event.event === "payment.captured" && tx.donation.status !== "VERIFIED") {
      await prisma.$transaction(async (db) => {
        await db.paymentTransaction.update({
          where: { id: tx.id },
          data: {
            gatewayPaymentId: paymentId || tx.gatewayPaymentId,
            webhookVerified: true,
            rawPayload: rawBody.slice(0, 4000),
            status: "CAPTURED",
          },
        });

        const donor = await db.donor.upsert({
          where: { mobile: tx.donation.mobile },
          update: {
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
        actorEmail: "payment-webhook",
        action: "WEBHOOK_PAYMENT_CAPTURED",
        entityType: "Donation",
        entityId: tx.donation.id,
        summary: `Signed webhook captured donation ${tx.donation.referenceNumber}`,
      });
    } else if (
      (event.event === "payment.refunded" || event.event === "refund.processed") &&
      tx.donation.status === "VERIFIED"
    ) {
      await prisma.$transaction(async (db) => {
        await db.paymentTransaction.update({
          where: { id: tx.id },
          data: { status: "REFUNDED", webhookVerified: true },
        });
        await db.donation.update({
          where: { id: tx.donation.id },
          data: { status: "REFUNDED" },
        });
        if (tx.donation.donorId) {
          await db.donor.update({
            where: { id: tx.donation.donorId },
            data: {
              totalContributed: { decrement: tx.donation.amount },
              donationCount: { decrement: 1 },
            },
          });
        }
      });

      await logAudit({
        actorEmail: "payment-webhook",
        action: "WEBHOOK_PAYMENT_REFUNDED",
        entityType: "Donation",
        entityId: tx.donation.id,
        summary: `Signed webhook refunded donation ${tx.donation.referenceNumber}; excluded from totals.`,
      });
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Webhook error:", err);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
