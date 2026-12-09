import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { contactEnquirySchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  if (!checkRateLimit(`contact:${ip}`, 12, 60_000)) {
    return NextResponse.json(
      { error: "Too many submissions. Please wait a moment." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = contactEnquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid enquiry input" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const record = await prisma.contactEnquiry.create({
      data: {
        name: d.name,
        mobile: d.mobile,
        email: d.email || null,
        subject: d.subject,
        enquiryType: d.enquiryType,
        message: d.message,
      },
    });

    return NextResponse.json({ id: record.id, status: record.status }, { status: 201 });
  } catch (err) {
    console.error("Contact enquiry error:", err);
    return NextResponse.json(
      { error: "Failed to submit enquiry." },
      { status: 500 }
    );
  }
}
