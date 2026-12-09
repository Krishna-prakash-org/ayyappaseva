import { prisma } from "./prisma";
import { FALLBACK_SUMMARY } from "./demoFallback";

export interface FundraisingSummary {
  targetAmount: number;
  totalCollected: number;
  remainingAmount: number;
  totalExpenses: number;
  constructionBalance: number;
  percentCompleted: number;
  totalDonors: number;
  verifiedDonationCount: number;
  latestUpdatedDate: string;
  isDemoMode: boolean;
  monthlyCollection: Array<{
    month: string;
    donations: number;
    expenses: number;
  }>;
  expenseByCategory: Array<{
    category: string;
    amount: number;
  }>;
}

export async function getFundraisingSummary(): Promise<FundraisingSummary> {
  try {
    const [targetSetting, demoSetting, verifiedDonations, verifiedExpenses] =
    await Promise.all([
      prisma.siteSetting.findUnique({ where: { key: "construction_target" } }),
      prisma.siteSetting.findUnique({ where: { key: "demo_mode" } }),
      prisma.donation.findMany({
        where: { status: "VERIFIED" },
        select: {
          amount: true,
          mobile: true,
          createdAt: true,
          verifiedAt: true,
          isDemo: true,
        },
        orderBy: { createdAt: "asc" },
      }),
      prisma.expense.findMany({
        where: { verificationStatus: "VERIFIED" },
        select: {
          amount: true,
          category: true,
          expenseDate: true,
          updatedAt: true,
        },
      }),
    ]);

  const targetAmount = Number(targetSetting?.value || 2500000);
  const totalCollected = verifiedDonations.reduce((acc, d) => acc + d.amount, 0);
  const remainingAmount = Math.max(0, targetAmount - totalCollected);
  const totalExpenses = verifiedExpenses.reduce((acc, e) => acc + e.amount, 0);
  const constructionBalance = totalCollected - totalExpenses;
  const percentCompleted =
    targetAmount > 0
      ? Math.min(100, Math.round((totalCollected / targetAmount) * 1000) / 10)
      : 0;

  const uniqueDonors = new Set(verifiedDonations.map((d) => d.mobile)).size;

  // Latest updated timestamp
  const dates: number[] = [];
  for (const d of verifiedDonations) {
    dates.push((d.verifiedAt ?? d.createdAt).getTime());
  }
  for (const e of verifiedExpenses) {
    dates.push(e.updatedAt.getTime());
  }
  const latestUpdatedDate =
    dates.length > 0
      ? new Date(Math.max(...dates)).toISOString()
      : new Date().toISOString();

  // Monthly grouping
  const monthMap = new Map<string, { donations: number; expenses: number }>();
  for (const d of verifiedDonations) {
    const dt = d.createdAt;
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
    const entry = monthMap.get(key) ?? { donations: 0, expenses: 0 };
    entry.donations += d.amount;
    monthMap.set(key, entry);
  }
  for (const e of verifiedExpenses) {
    const dt = e.expenseDate;
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
    const entry = monthMap.get(key) ?? { donations: 0, expenses: 0 };
    entry.expenses += e.amount;
    monthMap.set(key, entry);
  }

  const monthlyCollection = Array.from(monthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-8)
    .map(([month, val]) => ({
      month,
      donations: val.donations,
      expenses: val.expenses,
    }));

  // Expense categories
  const catMap = new Map<string, number>();
  for (const e of verifiedExpenses) {
    catMap.set(e.category, (catMap.get(e.category) ?? 0) + e.amount);
  }
  const expenseByCategory = Array.from(catMap.entries())
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);

  return {
    targetAmount,
    totalCollected,
    remainingAmount,
    totalExpenses,
    constructionBalance,
    percentCompleted,
    totalDonors: uniqueDonors,
    verifiedDonationCount: verifiedDonations.length,
    latestUpdatedDate,
    isDemoMode: demoSetting?.value !== "false",
    monthlyCollection,
    expenseByCategory,
  };
  } catch (err) {
    console.warn(
      "[fundraising] Database unavailable — serving DEMO summary:",
      err instanceof Error ? err.message : err
    );
    return FALLBACK_SUMMARY;
  }
}
