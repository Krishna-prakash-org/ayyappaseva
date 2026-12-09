export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatIndianNumber(num: number): string {
  return new Intl.NumberFormat("en-IN").format(num);
}

export function formatDate(
  date: Date | string,
  lang: "te" | "en" = "en"
): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat(lang === "te" ? "te-IN" : "en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(d);
}

export function generateDonationRef(): string {
  const year = new Date().getFullYear();
  const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `AST-${year}-${rand}`;
}

export function generateExpenseCode(): string {
  const year = new Date().getFullYear();
  const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `EXP-${year}-${rand}`;
}

export const PURPOSE_LABELS: Record<
  string,
  { en: string; te: string }
> = {
  GENERAL: { en: "General Temple Donation", te: "సాధారణ ఆలయ విరాళం" },
  CONSTRUCTION: { en: "Temple Construction Fund", te: "ఆలయ నిర్మాణ నిధి" },
  ANNADANAM: { en: "Annadanam Seva", te: "అన్నదాన సేవ" },
  POOJA_SPONSORSHIP: { en: "Pooja Sponsorship", te: "పూజా సేవ స్పాన్సర్‌షిప్" },
  SPECIAL: { en: "Special Contribution", te: "ప్రత్యేక కానుక" },
};

export const EXPENSE_CATEGORY_LABELS: Record<
  string,
  { en: string; te: string }
> = {
  MATERIALS: { en: "Construction Materials", te: "నిర్మాణ సామగ్రి" },
  LABOR: { en: "Masonry & Labor", te: "నిర్మాణ కార్మికులు" },
  ARCHITECTURE: { en: "Silpi & Architecture", te: "శిల్పం & వాస్తు" },
  SANCTUM: { en: "Sanctum & Brassware", te: "గర్భగుడి & ఇత్తడి వస్తువులు" },
  ANNADANAM: { en: "Annadanam Provisions", te: "అన్నదాన సామగ్రి" },
  UTILITIES: { en: "Electricity & Water", te: "విద్యుత్ & నీటి వసతి" },
  OTHER: { en: "Miscellaneous", te: "ఇతర ఖర్చులు" },
};

export function escapeCsvCell(value: unknown): string {
  const str = String(value ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}
