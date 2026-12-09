import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureBootstrapped } from "@/lib/bootstrap";
import { donationCreateSchema } from "@/lib/validation";
import { generateDonationRef } from "@/lib/format";
import { checkRateLimit, signPaymentPayload } from "@/lib/auth";

export async function POST(req: NextRequest) {
  await ensureBootstrapped();
  const ip = req.headers.get("x-forwarded-for") || "local";
  if (!checkRateLimit(`create-order:${ip}`, 15, 60_000)) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please try again shortly." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = donationCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid donation details" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const referenceNumber = generateDonationRef();
    const razorpayKeyId = process.env.RAZORPAY_KEY_ID;
    const razorpaySecret = process.env.RAZORPAY_KEY_SECRET;

    let gatewayProvider = "SANDBOX_GATEWAY";
    let gatewayOrderId = `order_sbx_${Date.now()}_${Math.random()
      .toString(36)
      .slice(2, 7)}`;

    // If real Razorpay credentials exist, create an authentic Razorpay Order server-side
    if (razorpayKeyId && razorpaySecret) {
      const auth = Buffer.from(`${razorpayKeyId}:${razorpaySecret}`).toString(
        "base64"
      );
      const rpRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: data.amount * 100, // paise
          currency: "INR",
          receipt: referenceNumber,
          notes: {
            purpose: data.purpose,
            temple: "Ayyappa Swamy Temple, Esukathageli",
          },
        }),
      });

      if (!rpRes.ok) {
        const errText = await rpRes.text();
        console.error("Razorpay order creation failed:", errText);
        return NextResponse.json(
          { error: "Payment gateway order creation failed." },
          { status: 502 }
        );
      }

      const rpOrder = (await rpRes.json()) as { id: string };
      gatewayProvider = "RAZORPAY";
      gatewayOrderId = rpOrder.id;
    }

    // Create Donation in PENDING_VERIFICATION state — NEVER marked VERIFIED on creation!
    const donation = await prisma.donation.create({
      data: {
        referenceNumber,
        donorName: data.donorName,
        mobile: data.mobile,
        email: data.email || null,
        amount: data.amount,
        purpose: data.purpose,
        message: data.message || null,
        isAnonymous: data.isAnonymous,
        consentToPublish: data.consentToPublish,
        paymentMethod: data.paymentMethod,
        status: "PENDING_VERIFICATION",
        isDemo: gatewayProvider === "SANDBOX_GATEWAY",
      },
    });

    await prisma.paymentTransaction.create({
      data: {
        donationId: donation.id,
        gatewayProvider,
        gatewayOrderId,
        amount: data.amount,
        currency: "INR",
        status: "CREATED",
      },
    });

    // For sandbox testing only: issue a server-signed test payment ID + HMAC so /verify still validates cryptography
    const sandboxTestToken =
      gatewayProvider === "SANDBOX_GATEWAY"
        ? (() => {
            const paymentId = `pay_sbx_${Date.now()}`;
            return {
              paymentId,
              signature: signPaymentPayload(gatewayOrderId, paymentId),
            };
          })()
        : null;

    return NextResponse.json({
      mode: gatewayProvider,
      keyId: razorpayKeyId || null,
      orderId: gatewayOrderId,
      referenceNumber: donation.referenceNumber,
      amountPaise: data.amount * 100,
      amountInr: data.amount,
      sandboxTestToken,
    });
  } catch (err) {
    console.error("Create order error:", err);
    return NextResponse.json(
      { error: "Failed to initialize payment order." },
      { status: 500 }
    );
  }
}
