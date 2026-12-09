import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AuthError, requireAdmin } from "@/lib/auth";
import { generateExpenseCode } from "@/lib/format";
import { logAudit } from "@/lib/audit";

const expenseSchema = z.object({
  title: z.string().trim().min(2).max(160),
  titleTe: z.string().trim().min(2).max(160),
  category: z.enum([
    "MATERIALS",
    "LABOR",
    "ARCHITECTURE",
    "SANCTUM",
    "ANNADANAM",
    "UTILITIES",
    "OTHER",
  ]),
  amount: z.coerce.number().int().min(1),
  vendorName: z.string().trim().max(120).optional().or(z.literal("")),
  description: z.string().trim().min(2).max(600),
  descriptionTe: z.string().trim().min(2).max(600),
  billUrl: z.string().trim().max(500).optional().or(z.literal("")),
  expenseDate: z.string().optional(),
  verificationStatus: z.enum(["PENDING", "VERIFIED", "REJECTED"]).default("VERIFIED"),
  isDemo: z.boolean().default(false),
});

export async function POST(req: NextRequest) {
  try {
    const session = await requireAdmin(["SUPER_ADMIN", "TREASURER"]);
    const body = await req.json();
    const parsed = expenseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid expense data" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const expense = await prisma.expense.create({
      data: {
        transactionCode: generateExpenseCode(),
        title: d.title,
        titleTe: d.titleTe,
        category: d.category,
        amount: d.amount,
        vendorName: d.vendorName || null,
        description: d.description,
        descriptionTe: d.descriptionTe,
        billUrl: d.billUrl || null,
        expenseDate: d.expenseDate ? new Date(d.expenseDate) : new Date(),
        verificationStatus: d.verificationStatus,
        verifiedById: d.verificationStatus === "VERIFIED" ? session.userId : null,
        isDemo: d.isDemo,
      },
    });

    await logAudit({
      actorId: session.userId,
      actorEmail: session.email,
      action: "EXPENSE_CREATED",
      entityType: "Expense",
      entityId: expense.id,
      summary: `Recorded expense ${expense.transactionCode}: ${expense.title} (₹${expense.amount})`,
      newData: expense,
    });

    return NextResponse.json({ expense }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Create expense error:", err);
    return NextResponse.json(
      { error: "Failed to record expense." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireAdmin(["SUPER_ADMIN", "TREASURER"]);
    const body = await req.json();
    const { id, verificationStatus } = body as {
      id: string;
      verificationStatus: "PENDING" | "VERIFIED" | "REJECTED";
    };

    const existing = await prisma.expense.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Expense not found" }, { status: 404 });
    }

    const updated = await prisma.expense.update({
      where: { id },
      data: {
        verificationStatus,
        verifiedById: session.userId,
      },
    });

    await logAudit({
      actorId: session.userId,
      actorEmail: session.email,
      action: "EXPENSE_STATUS_UPDATED",
      entityType: "Expense",
      entityId: id,
      summary: `Updated expense ${existing.transactionCode} status from ${existing.verificationStatus} to ${verificationStatus}`,
      previousData: { verificationStatus: existing.verificationStatus },
      newData: { verificationStatus },
    });

    return NextResponse.json({ expense: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update expense" }, { status: 500 });
  }
}
