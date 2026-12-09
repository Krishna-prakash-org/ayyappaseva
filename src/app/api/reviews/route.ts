import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { reviewSubmitSchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/auth";

export async function GET() {
  const reviews = await prisma.review.findMany({
    where: { isApproved: true },
    orderBy: { reviewDate: "desc" },
  });
  return NextResponse.json({ reviews });
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  if (!checkRateLimit(`review:${ip}`, 5, 60_000)) {
    return NextResponse.json(
      { error: "Please wait before submitting another review." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = reviewSubmitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid review input" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const review = await prisma.review.create({
      data: {
        devoteeName: d.devoteeName,
        rating: d.rating,
        reviewText: d.reviewText,
        source: "WEBSITE",
        isApproved: false, // Requires admin moderation before publishing
        isDemo: false,
      },
    });

    return NextResponse.json(
      {
        id: review.id,
        message: "Thank you. Your review has been submitted for trust approval.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Review submit error:", err);
    return NextResponse.json(
      { error: "Unable to submit review." },
      { status: 500 }
    );
  }
}
