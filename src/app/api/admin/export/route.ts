import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthError, requireAdmin } from "@/lib/auth";
import { escapeCsvCell } from "@/lib/format";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin(["SUPER_ADMIN", "TREASURER"]);
    const type = req.nextUrl.searchParams.get("type") || "donations";

    let csv = "";
    let filename = "ayyappa-temple-report.csv";

    if (type === "expenses") {
      filename = "ayyappa-temple-expenses.csv";
      const expenses = await prisma.expense.findMany({
        orderBy: { expenseDate: "desc" },
      });
      const headers = [
        "Transaction Code",
        "Date",
        "Category",
        "Title",
        "Vendor",
        "Amount (INR)",
        "Status",
        "Demo",
      ];
      const rows = expenses.map((e) => [
        e.transactionCode,
        e.expenseDate.toISOString().split("T")[0],
        e.category,
        e.title,
        e.vendorName || "",
        e.amount,
        e.verificationStatus,
        e.isDemo ? "DEMO" : "REAL",
      ]);
      csv = [headers, ...rows]
        .map((r) => r.map(escapeCsvCell).join(","))
        .join("\r\n");
    } else {
      filename = "ayyappa-temple-donations.csv";
      const donations = await prisma.donation.findMany({
        orderBy: { createdAt: "desc" },
      });
      const headers = [
        "Reference Number",
        "Date",
        "Donor Name",
        "Mobile",
        "Amount (INR)",
        "Purpose",
        "Payment Method",
        "UTR / Ref",
        "Status",
        "Consent To Publish",
        "Demo",
      ];
      const rows = donations.map((d) => [
        d.referenceNumber,
        d.createdAt.toISOString().split("T")[0],
        d.donorName,
        d.mobile,
        d.amount,
        d.purpose,
        d.paymentMethod,
        d.utrNumber || "",
        d.status,
        d.consentToPublish ? "Yes" : "No",
        d.isDemo ? "DEMO" : "REAL",
      ]);
      csv = [headers, ...rows]
        .map((r) => r.map(escapeCsvCell).join(","))
        .join("\r\n");
    }

    // UTF-8 BOM for clean Excel opening with Telugu Unicode characters
    const bom = "\uFEFF";
    return new NextResponse(bom + csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Export failed" }, { status: 500 });
  }
}
