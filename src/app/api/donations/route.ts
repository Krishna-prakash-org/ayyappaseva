import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureBootstrapped } from "@/lib/bootstrap";
import { getFundraisingSummary } from "@/lib/fundraising";
import { donationCreateSchema } from "@/lib/validation";
import { generateDonationRef } from "@/lib/format";
import { checkRateLimit } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET(req: NextRequest) {
  await ensureBootstrapped();
  const sort = req.nextUrl.searchParams.get("sort") || "latest";

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const whereClause =
    sort === "monthly"
      ? {
          status: "VERIFIED",
          createdAt: { gte: monthStart },
        }
      : {
          status: "VERIFIED",
        };

  const orderBy =
    sort === "highest"
      ? [{ amount: "desc" as const }, { createdAt: "desc" as const }]
      : [{ createdAt: "desc" as const }];

  const [donations, summary] = await Promise.all([
    prisma.donation.findMany({
      where: whereClause,
      orderBy,
      take: 50,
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
    getFundraisingSummary(),
  ]);

  // Privacy & consent enforcement: never expose mobile/email or unconsented names
  const publicWall = donations.map((d) => {
    const canShowName = d.consentToPublish && !d.isAnonymous;
    return {
      id: d.id,
      referenceNumber: d.referenceNumber,
      displayName: canShowName ? d.donorName : "Devotee (Anonymous / Consent Private)",
      isAnonymousDisplay: !canShowName,
      amount: d.consentToPublish ? d.amount : null,
      purpose: d.purpose,
      message: canShowName ? d.message : null,
      paymentMethod: d.paymentMethod,
      isDemo: d.isDemo,
      createdAt: d.createdAt,
    };
  });

  return NextResponse.json({
    summary,
    donations: publicWall,
  });
}

// Direct Bank Transfer / Offline Reference Submission (enters PENDING_VERIFICATION)
export async function POST(req: NextRequest) {
  await ensureBootstrapped();
  const ip = req.headers.get("x-forwarded-for") || "local";
  if (!checkRateLimit(`donation-bank:${ip}`, 10, 60_000)) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = donationCreateSchema.safeParse({
      ...body,
      paymentMethod: "BANK_TRANSFER",
    });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid donation input" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (!data.utrNumber || data.utrNumber.trim().length < 4) {
      return NextResponse.json(
        {
          error:
            "Please enter your Bank UTR / Transaction Reference Number for verification.",
        },
        { status: 400 }
      );
    }

    const referenceNumber = generateDonationRef();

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
        paymentMethod: "BANK_TRANSFER",
        utrNumber: data.utrNumber.trim(),
        status: "PENDING_VERIFICATION",
        isDemo: false,
      },
    });

    await prisma.paymentTransaction.create({
      data: {
        donationId: donation.id,
        gatewayProvider: "BANK_TRANSFER",
        gatewayPaymentId: data.utrNumber.trim(),
        amount: data.amount,
        status: "PENDING_MANUAL",
      },
    });

    await logAudit({
      actorEmail: "devotee-portal",
      action: "BANK_TRANSFER_SUBMITTED",
      entityType: "Donation",
      entityId: donation.id,
      summary: `Bank transfer reference ${referenceNumber} submitted for ₹${data.amount} (UTR: ${data.utrNumber.trim()}) — pending admin verification.`,
      ipAddress: ip,
    });

    return NextResponse.json(
      {
        referenceNumber: donation.referenceNumber,
        status: donation.status,
        message:
          "Your bank transfer reference has been submitted and is awaiting verification by the temple treasurer.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Bank transfer submission error:", err);
    return NextResponse.json(
      { error: "Unable to record donation submission." },
      { status: 500 }
    );
  }
}
