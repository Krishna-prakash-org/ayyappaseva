import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { irumudiEnquirySchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  if (!checkRateLimit(`irumudi:${ip}`, 10, 60_000)) {
    return NextResponse.json(
      { error: "Too many submissions. Please wait a moment." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = irumudiEnquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid Irumudi enquiry" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const record = await prisma.irumudiEnquiry.create({
      data: {
        devoteeName: d.devoteeName,
        mobile: d.mobile,
        email: d.email || null,
        groupSize: d.groupSize,
        preferredDate: d.preferredDate || null,
        notes: d.notes || null,
      },
    });

    return NextResponse.json({ id: record.id, status: record.status }, { status: 201 });
  } catch (err) {
    console.error("Irumudi enquiry error:", err);
    return NextResponse.json(
      { error: "Failed to submit enquiry." },
      { status: 500 }
    );
  }
}
