import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { annadanamEnquirySchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  if (!checkRateLimit(`annadanam:${ip}`, 10, 60_000)) {
    return NextResponse.json(
      { error: "Too many submissions. Please wait a moment." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = annadanamEnquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid Annadanam enquiry" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const record = await prisma.annadanamSponsorship.create({
      data: {
        sponsorName: d.sponsorName,
        mobile: d.mobile,
        email: d.email || null,
        preferredDate: d.preferredDate || null,
        occasion: d.occasion || null,
        amountPledged: d.amountPledged ?? null,
        guestCountEstimate: d.guestCountEstimate ?? null,
        notes: d.notes || null,
      },
    });

    return NextResponse.json({ id: record.id, status: record.status }, { status: 201 });
  } catch (err) {
    console.error("Annadanam enquiry error:", err);
    return NextResponse.json(
      { error: "Failed to submit Annadanam sponsorship enquiry." },
      { status: 500 }
    );
  }
}
