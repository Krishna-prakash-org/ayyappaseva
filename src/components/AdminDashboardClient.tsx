"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  IndianRupee,
  Users,
  CheckSquare,
  Hammer,
  Receipt,
  Sparkles,
  Package,
  Utensils,
  CalendarDays,
  Image as ImageIcon,
  UserCheck,
  MessageSquareHeart,
  Mail,
  FileEdit,
  Landmark,
  Shield,
  ScrollText,
  LogOut,
  Download,
  Printer,
  ExternalLink,
  Plus,
  Trash2,
  Check,
  X,
  Upload,
} from "lucide-react";
import { TempleLogo } from "./TempleLogo";
import { formatINR, formatDate } from "@/lib/format";

type ModuleKey =
  | "overview"
  | "donations"
  | "donors"
  | "verification"
  | "construction"
  | "expenses"
  | "poojas"
  | "irumudi"
  | "annadanam"
  | "events"
  | "gallery"
  | "trust"
  | "reviews"
  | "contacts"
  | "content"
  | "bank"
  | "users"
  | "audit";

interface DashboardPayload {
  session: {
    userId: string;
    email: string;
    name: string;
    role: "SUPER_ADMIN" | "TREASURER" | "CONTENT_EDITOR";
  };
  overview: {
    targetAmount: number;
    totalCollected: number;
    remainingAmount: number;
    totalExpenses: number;
    constructionBalance: number;
    totalDonors: number;
    todayDonations: number;
    monthlyDonations: number;
    pendingVerifications: number;
    upcomingEventsCount: number;
    isDemoMode: boolean;
  };
  donations: Array<{
    id: string;
    referenceNumber: string;
    donorName: string;
    mobile: string;
    amount: number;
    purpose: string;
    paymentMethod: string;
    utrNumber: string | null;
    status: string;
    consentToPublish: boolean;
    isAnonymous: boolean;
    isDemo: boolean;
    createdAt: string;
  }>;
  donors: Array<{
    id: string;
    name: string;
    mobile: string;
    email: string | null;
    totalContributed: number;
    donationCount: number;
  }>;
  expenses: Array<{
    id: string;
    transactionCode: string;
    title: string;
    titleTe: string;
    category: string;
    amount: number;
    vendorName: string | null;
    description: string;
    billUrl: string | null;
    expenseDate: string;
    verificationStatus: string;
  }>;
  milestones: Array<{
    id: string;
    title: string;
    titleTe: string;
    stage: string;
    progressPercent: number;
    targetAmount: number;
    spentAmount: number;
  }>;
  poojas: Array<{
    id: string;
    name: string;
    nameTe: string;
    scheduleLabel: string;
    timing: string;
    sevaAmount: number | null;
    category: string;
    isTentative: boolean;
    isActive: boolean;
  }>;
  irumudiEnquiries: Array<{
    id: string;
    devoteeName: string;
    mobile: string;
    groupSize: number;
    preferredDate: string | null;
    notes: string | null;
    status: string;
    createdAt: string;
  }>;
  annadanamSponsorships: Array<{
    id: string;
    sponsorName: string;
    mobile: string;
    preferredDate: string | null;
    occasion: string | null;
    amountPledged: number | null;
    guestCountEstimate: number | null;
    status: string;
    createdAt: string;
  }>;
  events: Array<{
    id: string;
    title: string;
    titleTe: string;
    eventDate: string;
    timeLabel: string;
    category: string;
    isTentative: boolean;
  }>;
  gallery: Array<{
    id: string;
    title: string;
    titleTe: string;
    category: string;
    mediaType: string;
    mediaUrl: string;
    isDemo: boolean;
  }>;
  trustMembers: Array<{
    id: string;
    fullName: string;
    fullNameTe: string;
    designation: string;
    designationTe: string;
    phone: string | null;
    email: string | null;
    showContact: boolean;
    isDemo: boolean;
  }>;
  reviews: Array<{
    id: string;
    devoteeName: string;
    rating: number;
    reviewText: string;
    source: string;
    isApproved: boolean;
  }>;
  contactEnquiries: Array<{
    id: string;
    name: string;
    mobile: string;
    subject: string;
    enquiryType: string;
    message: string;
    status: string;
    createdAt: string;
  }>;
  announcements: Array<{
    id: string;
    title: string;
    titleTe: string;
    category: string;
    isActive: boolean;
  }>;
  settings: Array<{
    key: string;
    value: string;
    label: string;
    category: string;
  }>;
  auditLogs: Array<{
    id: string;
    actorEmail: string;
    action: string;
    entityType: string;
    summary: string;
    createdAt: string;
  }>;
  adminUsers: Array<{
    id: string;
    email: string;
    name: string;
    role: string;
    isActive: boolean;
    lastLoginAt: string | null;
  }>;
}

export function AdminDashboardClient() {
  const router = useRouter();
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeMod, setActiveMod] = useState<ModuleKey>("overview");
  const [toast, setToast] = useState("");

  // Quick Form States
  const [manualDonor, setManualDonor] = useState({
    donorName: "",
    mobile: "",
    amount: 1116,
    purpose: "CONSTRUCTION",
    paymentMethod: "CASH_OFFLINE",
    utrNumber: "",
    markVerified: true,
    consentToPublish: true,
  });

  const [newExpense, setNewExpense] = useState({
    title: "",
    titleTe: "",
    category: "MATERIALS",
    amount: 0,
    vendorName: "",
    description: "",
    descriptionTe: "",
    billUrl: "",
  });

  const [newMilestone, setNewMilestone] = useState({
    title: "",
    titleTe: "",
    description: "",
    descriptionTe: "",
    stage: "ONGOING",
    progressPercent: 10,
    targetAmount: 100000,
    spentAmount: 0,
  });

  const [newPooja, setNewPooja] = useState({
    name: "",
    nameTe: "",
    scheduleLabel: "Weekly",
    scheduleLabelTe: "వారపు పూజ",
    timing: "",
    timingTe: "",
    description: "",
    descriptionTe: "",
    sevaAmount: 501,
    category: "SPECIAL",
    isTentative: true,
  });

  const [newEvent, setNewEvent] = useState({
    title: "",
    titleTe: "",
    eventDate: "2027-01-14",
    timeLabel: "6:00 AM",
    timeLabelTe: "ఉదయం 6:00",
    description: "",
    descriptionTe: "",
    category: "FESTIVAL",
    isTentative: true,
  });

  const [newGallery, setNewGallery] = useState({
    title: "",
    titleTe: "",
    category: "CONSTRUCTION",
    mediaType: "IMAGE",
    mediaUrl: "",
    isDemo: false,
  });

  const [newTrust, setNewTrust] = useState({
    fullName: "",
    fullNameTe: "",
    designation: "",
    designationTe: "",
    bio: "",
    bioTe: "",
    phone: "",
    email: "",
    showContact: false,
  });

  const [newAnnouncement, setNewAnnouncement] = useState({
    title: "",
    titleTe: "",
    category: "ANNOUNCEMENT",
  });

  const [newAdmin, setNewAdmin] = useState({
    name: "",
    email: "",
    password: "",
    role: "CONTENT_EDITOR",
  });

  const [settingsEdits, setSettingsEdits] = useState<Record<string, string>>({});

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/dashboard");
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      const json = (await res.json()) as DashboardPayload;
      setData(json);
      const map: Record<string, string> = {};
      for (const s of json.settings || []) {
        map[s.key] = s.value;
      }
      setSettingsEdits(map);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
  };

  const handleFileUpload = async (file: File): Promise<string | null> => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const json = await res.json();
    if (!res.ok) {
      notify(json.error || "Upload failed");
      return null;
    }
    notify("File uploaded successfully");
    return json.url as string;
  };

  const callContentApi = async (payload: Record<string, unknown>, msg: string) => {
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) {
      notify(json.error || "Action failed");
      return false;
    }
    notify(msg);
    await fetchDashboard();
    return true;
  };

  const handleVerifyDonation = async (
    id: string,
    action: "VERIFY" | "REJECT" | "REFUND" | "TOGGLE_CONSENT",
    consentToPublish?: boolean
  ) => {
    const res = await fetch(`/api/admin/donations/${id}/verify`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, consentToPublish }),
    });
    const json = await res.json();
    if (!res.ok) {
      notify(json.error || "Failed to update donation");
      return;
    }
    notify(`Donation updated (${action})`);
    await fetchDashboard();
  };

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-[#FAF4E8] flex items-center justify-center text-[#4A0E17] font-semibold">
        Loading Temple Trust Admin Portal...
      </div>
    );
  }

  const canFinance = ["SUPER_ADMIN", "TREASURER"].includes(data.session.role);
  const isSuperAdmin = data.session.role === "SUPER_ADMIN";

  const navItems: Array<{
    key: ModuleKey;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { key: "overview", label: "Overview", icon: LayoutDashboard },
    { key: "donations", label: "1. Donations", icon: IndianRupee },
    { key: "donors", label: "2. Donors", icon: Users },
    {
      key: "verification",
      label: "3. Payment Verify",
      icon: CheckSquare,
      badge: data.overview.pendingVerifications,
    },
    { key: "construction", label: "4. Construction Fund", icon: Hammer },
    { key: "expenses", label: "5. Expenses", icon: Receipt },
    { key: "poojas", label: "6. Pooja Management", icon: Sparkles },
    { key: "irumudi", label: "7. Irumudi Enquiries", icon: Package },
    { key: "annadanam", label: "8. Annadanam", icon: Utensils },
    { key: "events", label: "9. Event Calendar", icon: CalendarDays },
    { key: "gallery", label: "10. Gallery", icon: ImageIcon },
    { key: "trust", label: "11. Trust Members", icon: UserCheck },
    { key: "reviews", label: "12. Reviews", icon: MessageSquareHeart },
    { key: "contacts", label: "13. Contact Enquiries", icon: Mail },
    { key: "content", label: "14. Website Content", icon: FileEdit },
    { key: "bank", label: "15. Bank & Payment", icon: Landmark },
    ...(isSuperAdmin
      ? [{ key: "users" as const, label: "16. Admin Users & Roles", icon: Shield }]
      : []),
    { key: "audit", label: "17. Audit Logs", icon: ScrollText },
  ];

  return (
    <div className="min-h-screen bg-[#FAF4E8] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-68 bg-[#2D070E] text-[#FAF4E8] border-b lg:border-b-0 lg:border-r border-[#C89B3C]/40 flex flex-col shrink-0 no-print">
        <div className="p-4 border-b border-[#C89B3C]/25 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <TempleLogo className="w-9 h-9" />
            <div>
              <p className="font-display text-sm font-bold text-[#F5D98E]">
                Temple Admin
              </p>
              <p className="text-[10px] text-[#E6C674]/80">{data.session.role}</p>
            </div>
          </div>
          <Link
            href="/"
            className="text-[11px] text-[#E6C674] hover:underline flex items-center gap-1"
          >
            <span>Site</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>

        <nav className="flex lg:flex-col overflow-x-auto lg:overflow-y-auto p-2 gap-1 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeMod === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveMod(item.key)}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? "bg-[#C89B3C] text-[#2B180E] font-bold"
                    : "text-[#FAF4E8]/85 hover:bg-white/10"
                }`}
              >
                <span className="flex items-center gap-2">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge ? (
                  <span className="px-1.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#C89B3C]/25 flex items-center justify-between text-xs">
          <span className="truncate text-[#FAF4E8]/75">{data.session.email}</span>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-white/10 hover:bg-white/20 text-[#F5D98E] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 p-4 sm:p-7 overflow-y-auto space-y-6">
        {toast && (
          <div className="fixed top-4 right-4 z-50 rounded-xl bg-[#4A0E17] text-[#F5D98E] border border-[#C89B3C] px-4 py-2.5 text-xs font-semibold shadow-xl">
            {toast}
          </div>
        )}

        {/* OVERVIEW */}
        {activeMod === "overview" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-3xl font-bold text-[#4A0E17]">
                  Temple Trust Overview
                </h1>
                <p className="text-xs text-[#6B4A35]">
                  Signed in as {data.session.name} ({data.session.role})
                </p>
              </div>
              <div className="flex flex-wrap gap-2 no-print">
                {canFinance && (
                  <>
                    <a
                      href="/api/admin/export?type=donations"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#C89B3C] text-xs font-bold text-[#4A0E17]"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export Donations (Excel CSV)</span>
                    </a>
                    <a
                      href="/api/admin/export?type=expenses"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#C89B3C] text-xs font-bold text-[#4A0E17]"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export Expenses (Excel CSV)</span>
                    </a>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#4A0E17] text-[#F5D98E] text-xs font-bold cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Monthly PDF</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Total Verified Donations", val: formatINR(data.overview.totalCollected) },
                { label: "Today's Donations", val: formatINR(data.overview.todayDonations) },
                { label: "This Month's Donations", val: formatINR(data.overview.monthlyDonations) },
                { label: "Total Verified Expenses", val: formatINR(data.overview.totalExpenses) },
                { label: "Construction Balance", val: formatINR(data.overview.constructionBalance) },
                { label: "Pending Verifications", val: String(data.overview.pendingVerifications) },
                { label: "Unique Verified Donors", val: String(data.overview.totalDonors) },
                { label: "Upcoming Events", val: String(data.overview.upcomingEventsCount) },
              ].map((card) => (
                <div
                  key={card.label}
                  className="rounded-xl bg-white p-4 gold-border-frame"
                >
                  <p className="text-xs text-[#7A5520]">{card.label}</p>
                  <p className="font-display text-2xl font-bold text-[#4A0E17] mt-1">
                    {card.val}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 1. DONATIONS */}
        {activeMod === "donations" && (
          <div className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-[#4A0E17]">
              Donation Management
            </h2>

            {canFinance && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch("/api/admin/donations", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(manualDonor),
                  });
                  if (res.ok) {
                    notify("Manual donation recorded");
                    setManualDonor({ ...manualDonor, donorName: "", mobile: "", utrNumber: "" });
                    fetchDashboard();
                  } else {
                    const err = await res.json();
                    notify(err.error || "Error");
                  }
                }}
                className="rounded-2xl bg-white p-5 gold-border-frame space-y-3"
              >
                <h3 className="font-semibold text-sm text-[#4A0E17]">
                  Record Offline / Cash / Cheque Donation
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Donor Name"
                    value={manualDonor.donorName}
                    onChange={(e) =>
                      setManualDonor({ ...manualDonor, donorName: e.target.value })
                    }
                    className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Mobile"
                    value={manualDonor.mobile}
                    onChange={(e) =>
                      setManualDonor({ ...manualDonor, mobile: e.target.value })
                    }
                    className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
                  />
                  <input
                    type="number"
                    required
                    placeholder="Amount INR"
                    value={manualDonor.amount}
                    onChange={(e) =>
                      setManualDonor({ ...manualDonor, amount: Number(e.target.value) })
                    }
                    className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
                  />
                  <select
                    value={manualDonor.purpose}
                    onChange={(e) =>
                      setManualDonor({ ...manualDonor, purpose: e.target.value })
                    }
                    className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
                  >
                    <option value="CONSTRUCTION">Construction</option>
                    <option value="GENERAL">General</option>
                    <option value="ANNADANAM">Annadanam</option>
                    <option value="POOJA_SPONSORSHIP">Pooja Sponsorship</option>
                    <option value="SPECIAL">Special</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Receipt/UTR Ref"
                    value={manualDonor.utrNumber}
                    onChange={(e) =>
                      setManualDonor({ ...manualDonor, utrNumber: e.target.value })
                    }
                    className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-[#4A0E17] text-[#F5D98E] text-xs font-bold px-3 py-2 cursor-pointer"
                  >
                    + Add Donation
                  </button>
                </div>
              </form>
            )}

            <div className="rounded-2xl bg-white gold-border-frame overflow-x-auto">
              <table className="w-full text-xs min-w-[820px]">
                <thead className="bg-[#FAF4E8] border-b border-[#DFD0B4] text-left">
                  <tr>
                    <th className="p-3">Ref</th>
                    <th className="p-3">Date</th>
                    <th className="p-3">Donor</th>
                    <th className="p-3">Amount</th>
                    <th className="p-3">Method</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Public Consent</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2E8D5]">
                  {data.donations.map((d) => (
                    <tr key={d.id}>
                      <td className="p-3 font-mono">{d.referenceNumber}</td>
                      <td className="p-3">{formatDate(d.createdAt, "en")}</td>
                      <td className="p-3">
                        <div className="font-semibold">{d.donorName}</div>
                        <div className="text-[10px] text-[#7A5520]">{d.mobile}</div>
                      </td>
                      <td className="p-3 font-bold text-[#4A0E17]">{formatINR(d.amount)}</td>
                      <td className="p-3">{d.paymentMethod}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F2E8D5]">
                          {d.status}
                        </span>
                      </td>
                      <td className="p-3">
                        {canFinance && (
                          <button
                            type="button"
                            onClick={() =>
                              handleVerifyDonation(
                                d.id,
                                "TOGGLE_CONSENT",
                                !d.consentToPublish
                              )
                            }
                            className="px-2 py-1 rounded border border-[#DFD0B4] text-[10px] cursor-pointer"
                          >
                            {d.consentToPublish ? "Published" : "Private"}
                          </button>
                        )}
                      </td>
                      <td className="p-3 flex items-center gap-2">
                        <Link
                          href={`/donations/receipt/${d.referenceNumber}`}
                          target="_blank"
                          className="text-[#4A0E17] underline"
                        >
                          Receipt
                        </Link>
                        {canFinance && d.status === "VERIFIED" && (
                          <button
                            type="button"
                            onClick={() => handleVerifyDonation(d.id, "REFUND")}
                            className="text-red-700 hover:underline cursor-pointer"
                          >
                            Mark Refund
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 2. DONORS */}
        {activeMod === "donors" && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#4A0E17]">
              Donor Directory
            </h2>
            <div className="rounded-2xl bg-white gold-border-frame overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-[#FAF4E8] border-b border-[#DFD0B4] text-left">
                  <tr>
                    <th className="p-3">Donor Name</th>
                    <th className="p-3">Mobile</th>
                    <th className="p-3">Email</th>
                    <th className="p-3">Donations Count</th>
                    <th className="p-3 text-right">Total Contributed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2E8D5]">
                  {data.donors.map((dn) => (
                    <tr key={dn.id}>
                      <td className="p-3 font-semibold">{dn.name}</td>
                      <td className="p-3 font-mono">{dn.mobile}</td>
                      <td className="p-3">{dn.email || "—"}</td>
                      <td className="p-3">{dn.donationCount}</td>
                      <td className="p-3 text-right font-bold text-[#4A0E17]">
                        {formatINR(dn.totalContributed)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. PAYMENT VERIFICATION QUEUE */}
        {activeMod === "verification" && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#4A0E17]">
              Pending Payment Verifications
            </h2>
            {!canFinance && (
              <p className="text-xs text-red-700">
                Only SUPER_ADMIN or TREASURER roles can verify or reject payments.
              </p>
            )}
            <div className="space-y-3">
              {data.donations.filter((d) => d.status === "PENDING_VERIFICATION").length ===
              0 ? (
                <div className="rounded-xl bg-white p-8 text-center text-sm text-[#6B4A35] gold-border-frame">
                  No pending payment verifications.
                </div>
              ) : (
                data.donations
                  .filter((d) => d.status === "PENDING_VERIFICATION")
                  .map((d) => (
                    <div
                      key={d.id}
                      className="rounded-xl bg-white p-4 gold-border-frame flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="text-xs space-y-1">
                        <p className="font-bold text-sm text-[#4A0E17]">
                          {d.donorName} — {formatINR(d.amount)}
                        </p>
                        <p>
                          Ref: <span className="font-mono">{d.referenceNumber}</span> • UTR:{" "}
                          <span className="font-mono font-bold">{d.utrNumber || "N/A"}</span> •
                          Mobile: {d.mobile}
                        </p>
                      </div>
                      {canFinance && (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleVerifyDonation(d.id, "VERIFY")}
                            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Verify & Credit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleVerifyDonation(d.id, "REJECT")}
                            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-red-700 text-white text-xs font-bold cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </div>
                      )}
                    </div>
                  ))
              )}
            </div>
          </div>
        )}

        {/* 4. CONSTRUCTION FUND & MILESTONES */}
        {activeMod === "construction" && (
          <div className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-[#4A0E17]">
              Construction Milestones & Progress
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const ok = await callContentApi(
                  { resource: "milestone", action: "CREATE", data: newMilestone },
                  "Milestone added"
                );
                if (ok) {
                  setNewMilestone({
                    title: "",
                    titleTe: "",
                    description: "",
                    descriptionTe: "",
                    stage: "ONGOING",
                    progressPercent: 0,
                    targetAmount: 100000,
                    spentAmount: 0,
                  });
                }
              }}
              className="rounded-2xl bg-white p-5 gold-border-frame space-y-3"
            >
              <h3 className="font-semibold text-sm text-[#4A0E17]">
                Add Construction Milestone
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Title (English)"
                  value={newMilestone.title}
                  onChange={(e) => setNewMilestone({ ...newMilestone, title: e.target.value })}
                  className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
                />
                <input
                  required
                  placeholder="Title (Telugu)"
                  value={newMilestone.titleTe}
                  onChange={(e) =>
                    setNewMilestone({ ...newMilestone, titleTe: e.target.value })
                  }
                  className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
                />
                <input
                  required
                  placeholder="Description (English)"
                  value={newMilestone.description}
                  onChange={(e) =>
                    setNewMilestone({ ...newMilestone, description: e.target.value })
                  }
                  className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
                />
                <input
                  required
                  placeholder="Description (Telugu)"
                  value={newMilestone.descriptionTe}
                  onChange={(e) =>
                    setNewMilestone({ ...newMilestone, descriptionTe: e.target.value })
                  }
                  className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
                />
                <select
                  value={newMilestone.stage}
                  onChange={(e) => setNewMilestone({ ...newMilestone, stage: e.target.value })}
                  className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
                >
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="ONGOING">ONGOING</option>
                  <option value="UPCOMING">UPCOMING</option>
                </select>
                <input
                  type="number"
                  min={0}
                  max={100}
                  placeholder="Progress %"
                  value={newMilestone.progressPercent}
                  onChange={(e) =>
                    setNewMilestone({
                      ...newMilestone,
                      progressPercent: Number(e.target.value),
                    })
                  }
                  className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-full bg-[#4A0E17] text-[#F5D98E] text-xs font-bold cursor-pointer"
              >
                + Add Milestone
              </button>
            </form>

            <div className="space-y-3">
              {data.milestones.map((m) => (
                <div
                  key={m.id}
                  className="rounded-xl bg-white p-4 gold-border-frame flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-sm text-[#4A0E17]">{m.title}</p>
                    <p className="text-[#6B4A35]">
                      Stage: {m.stage} • Progress: {m.progressPercent}% • Spent:{" "}
                      {formatINR(m.spentAmount)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        callContentApi(
                          {
                            resource: "milestone",
                            action: "UPDATE",
                            id: m.id,
                            data: {
                              progressPercent: Math.min(100, m.progressPercent + 10),
                            },
                          },
                          "Progress +10%"
                        )
                      }
                      className="px-3 py-1 rounded bg-[#F2E8D5] font-semibold cursor-pointer"
                    >
                      +10% Progress
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        callContentApi(
                          { resource: "milestone", action: "DELETE", id: m.id },
                          "Milestone deleted"
                        )
                      }
                      className="p-1.5 text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. EXPENSES */}
        {activeMod === "expenses" && (
          <div className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-[#4A0E17]">
              Construction Expense Management
            </h2>
            {canFinance && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch("/api/admin/expenses", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(newExpense),
                  });
                  if (res.ok) {
                    notify("Expense recorded");
                    setNewExpense({
                      title: "",
                      titleTe: "",
                      category: "MATERIALS",
                      amount: 0,
                      vendorName: "",
                      description: "",
                      descriptionTe: "",
                      billUrl: "",
                    });
                    fetchDashboard();
                  }
                }}
                className="rounded-2xl bg-white p-5 gold-border-frame space-y-3"
              >
                <h3 className="font-semibold text-sm text-[#4A0E17]">
                  Add Verified Construction Expense
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required
                    placeholder="Title (English)"
                    value={newExpense.title}
                    onChange={(e) => setNewExpense({ ...newExpense, title: e.target.value })}
                    className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
                  />
                  <input
                    required
                    placeholder="Title (Telugu)"
                    value={newExpense.titleTe}
                    onChange={(e) => setNewExpense({ ...newExpense, titleTe: e.target.value })}
                    className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
                  />
                  <input
                    type="number"
                    required
                    placeholder="Amount INR"
                    value={newExpense.amount || ""}
                    onChange={(e) =>
                      setNewExpense({ ...newExpense, amount: Number(e.target.value) })
                    }
                    className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
                  />
                  <select
                    value={newExpense.category}
                    onChange={(e) =>
                      setNewExpense({ ...newExpense, category: e.target.value })
                    }
                    className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
                  >
                    <option value="MATERIALS">MATERIALS</option>
                    <option value="LABOR">LABOR</option>
                    <option value="ARCHITECTURE">ARCHITECTURE</option>
                    <option value="SANCTUM">SANCTUM</option>
                    <option value="ANNADANAM">ANNADANAM</option>
                    <option value="UTILITIES">UTILITIES</option>
                    <option value="OTHER">OTHER</option>
                  </select>
                  <input
                    placeholder="Vendor Name"
                    value={newExpense.vendorName}
                    onChange={(e) =>
                      setNewExpense({ ...newExpense, vendorName: e.target.value })
                    }
                    className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
                  />
                  <label className="inline-flex items-center gap-2 rounded-lg border border-dashed border-[#C89B3C] px-3 py-2 text-xs cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{newExpense.billUrl ? "Bill Attached" : "Upload Bill / Voucher"}</span>
                    <input
                      type="file"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          const url = await handleFileUpload(f);
                          if (url) setNewExpense({ ...newExpense, billUrl: url });
                        }
                      }}
                    />
                  </label>
                  <input
                    required
                    placeholder="Description (English)"
                    value={newExpense.description}
                    onChange={(e) =>
                      setNewExpense({ ...newExpense, description: e.target.value })
                    }
                    className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs sm:col-span-2"
                  />
                  <input
                    required
                    placeholder="Description (Telugu)"
                    value={newExpense.descriptionTe}
                    onChange={(e) =>
                      setNewExpense({ ...newExpense, descriptionTe: e.target.value })
                    }
                    className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-full bg-[#4A0E17] text-[#F5D98E] text-xs font-bold cursor-pointer"
                >
                  + Record Expense
                </button>
              </form>
            )}

            <div className="rounded-2xl bg-white gold-border-frame overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-[#FAF4E8] border-b border-[#DFD0B4] text-left">
                  <tr>
                    <th className="p-3">Code</th>
                    <th className="p-3">Title</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Vendor</th>
                    <th className="p-3">Bill</th>
                    <th className="p-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2E8D5]">
                  {data.expenses.map((ex) => (
                    <tr key={ex.id}>
                      <td className="p-3 font-mono">{ex.transactionCode}</td>
                      <td className="p-3 font-semibold">{ex.title}</td>
                      <td className="p-3">{ex.category}</td>
                      <td className="p-3">{ex.vendorName || "—"}</td>
                      <td className="p-3">
                        {ex.billUrl ? (
                          <a
                            href={ex.billUrl}
                            target="_blank"
                            className="text-[#4A0E17] underline"
                          >
                            View Bill
                          </a>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="p-3 text-right font-bold text-[#A84A0F]">
                        {formatINR(ex.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 6. POOJA MANAGEMENT */}
        {activeMod === "poojas" && (
          <div className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-[#4A0E17]">
              Pooja & Seva Management
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await callContentApi(
                  { resource: "pooja", action: "CREATE", data: newPooja },
                  "Pooja added"
                );
              }}
              className="rounded-2xl bg-white p-5 gold-border-frame grid grid-cols-1 sm:grid-cols-3 gap-3"
            >
              <input
                required
                placeholder="Pooja Name (EN)"
                value={newPooja.name}
                onChange={(e) => setNewPooja({ ...newPooja, name: e.target.value })}
                className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
              />
              <input
                required
                placeholder="Pooja Name (TE)"
                value={newPooja.nameTe}
                onChange={(e) => setNewPooja({ ...newPooja, nameTe: e.target.value })}
                className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
              />
              <input
                required
                placeholder="Timing (EN)"
                value={newPooja.timing}
                onChange={(e) => setNewPooja({ ...newPooja, timing: e.target.value })}
                className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
              />
              <input
                required
                placeholder="Description (EN)"
                value={newPooja.description}
                onChange={(e) => setNewPooja({ ...newPooja, description: e.target.value })}
                className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs sm:col-span-2"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#4A0E17] text-[#F5D98E] text-xs font-bold px-3 py-2 cursor-pointer"
              >
                + Add Pooja
              </button>
            </form>

            <div className="space-y-3">
              {data.poojas.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl bg-white p-4 gold-border-frame flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-sm text-[#4A0E17]">
                      {p.name} / {p.nameTe}
                    </p>
                    <p className="text-[#6B4A35]">
                      {p.scheduleLabel} • {p.timing} •{" "}
                      {p.isTentative ? "Tentative" : "Confirmed"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        callContentApi(
                          {
                            resource: "pooja",
                            action: "UPDATE",
                            id: p.id,
                            data: { isTentative: !p.isTentative },
                          },
                          "Updated pooja confirmation flag"
                        )
                      }
                      className="px-3 py-1 rounded bg-[#F2E8D5] font-semibold cursor-pointer"
                    >
                      {p.isTentative ? "Mark Confirmed" : "Mark Tentative"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        callContentApi(
                          { resource: "pooja", action: "DELETE", id: p.id },
                          "Pooja deleted"
                        )
                      }
                      className="p-1.5 text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 7. IRUMUDI ENQUIRIES */}
        {activeMod === "irumudi" && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#4A0E17]">
              Irumudi Registrations & Enquiries
            </h2>
            <div className="space-y-3">
              {data.irumudiEnquiries.length === 0 ? (
                <p className="text-sm text-[#6B4A35]">No Irumudi enquiries yet.</p>
              ) : (
                data.irumudiEnquiries.map((iq) => (
                  <div
                    key={iq.id}
                    className="rounded-xl bg-white p-4 gold-border-frame flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-sm text-[#4A0E17]">
                        {iq.devoteeName} ({iq.groupSize} Swamis)
                      </p>
                      <p className="text-[#6B4A35]">
                        Mobile: {iq.mobile} • Preferred Date: {iq.preferredDate || "Flexible"}
                      </p>
                      {iq.notes && <p className="mt-1">{iq.notes}</p>}
                    </div>
                    <select
                      value={iq.status}
                      onChange={(e) =>
                        callContentApi(
                          {
                            resource: "irumudiEnquiry",
                            action: "UPDATE",
                            id: iq.id,
                            data: { status: e.target.value },
                          },
                          "Irumudi enquiry status updated"
                        )
                      }
                      className="rounded-lg border border-[#DFD0B4] px-3 py-1.5 font-semibold"
                    >
                      <option value="NEW">NEW</option>
                      <option value="CONTACTED">CONTACTED</option>
                      <option value="CONFIRMED">CONFIRMED</option>
                      <option value="ARCHIVED">ARCHIVED</option>
                    </select>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* 8. ANNADANAM SPONSORSHIPS */}
        {activeMod === "annadanam" && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#4A0E17]">
              Annadanam Sponsorship Enquiries
            </h2>
            <div className="space-y-3">
              {data.annadanamSponsorships.length === 0 ? (
                <p className="text-sm text-[#6B4A35]">
                  No Annadanam sponsorship enquiries yet.
                </p>
              ) : (
                data.annadanamSponsorships.map((an) => (
                  <div
                    key={an.id}
                    className="rounded-xl bg-white p-4 gold-border-frame flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-sm text-[#4A0E17]">
                        {an.sponsorName} — {an.occasion || "Annadanam Seva"}
                      </p>
                      <p className="text-[#6B4A35]">
                        Mobile: {an.mobile} • Date: {an.preferredDate || "Flexible"} •
                        Est. Guests: {an.guestCountEstimate || "-"} • Pledge:{" "}
                        {an.amountPledged ? formatINR(an.amountPledged) : "-"}
                      </p>
                    </div>
                    <select
                      value={an.status}
                      onChange={(e) =>
                        callContentApi(
                          {
                            resource: "annadanamSponsorship",
                            action: "UPDATE",
                            id: an.id,
                            data: { status: e.target.value },
                          },
                          "Annadanam status updated"
                        )
                      }
                      className="rounded-lg border border-[#DFD0B4] px-3 py-1.5 font-semibold"
                    >
                      <option value="NEW">NEW</option>
                      <option value="CONTACTED">CONTACTED</option>
                      <option value="CONFIRMED">CONFIRMED</option>
                      <option value="COMPLETED">COMPLETED</option>
                    </select>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* 9. EVENTS */}
        {activeMod === "events" && (
          <div className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-[#4A0E17]">
              Event Calendar Management
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await callContentApi(
                  { resource: "event", action: "CREATE", data: newEvent },
                  "Event added"
                );
              }}
              className="rounded-2xl bg-white p-5 gold-border-frame grid grid-cols-1 sm:grid-cols-3 gap-3"
            >
              <input
                required
                placeholder="Event Title (EN)"
                value={newEvent.title}
                onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
              />
              <input
                required
                placeholder="Event Title (TE)"
                value={newEvent.titleTe}
                onChange={(e) => setNewEvent({ ...newEvent, titleTe: e.target.value })}
                className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
              />
              <input
                type="date"
                required
                value={newEvent.eventDate}
                onChange={(e) => setNewEvent({ ...newEvent, eventDate: e.target.value })}
                className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
              />
              <input
                required
                placeholder="Time (EN)"
                value={newEvent.timeLabel}
                onChange={(e) => setNewEvent({ ...newEvent, timeLabel: e.target.value })}
                className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
              />
              <input
                required
                placeholder="Description (EN)"
                value={newEvent.description}
                onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#4A0E17] text-[#F5D98E] text-xs font-bold px-3 py-2 cursor-pointer"
              >
                + Add Event
              </button>
            </form>
            <div className="space-y-3">
              {data.events.map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-xl bg-white p-4 gold-border-frame flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-bold text-sm text-[#4A0E17]">{ev.title}</p>
                    <p className="text-[#6B4A35]">
                      {formatDate(ev.eventDate, "en")} • {ev.timeLabel} ({ev.category})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      callContentApi(
                        { resource: "event", action: "DELETE", id: ev.id },
                        "Event removed"
                      )
                    }
                    className="p-1.5 text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 10. GALLERY */}
        {activeMod === "gallery" && (
          <div className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-[#4A0E17]">
              Gallery Upload & Management
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await callContentApi(
                  { resource: "gallery", action: "CREATE", data: newGallery },
                  "Media added to gallery"
                );
              }}
              className="rounded-2xl bg-white p-5 gold-border-frame space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  required
                  placeholder="Title (EN)"
                  value={newGallery.title}
                  onChange={(e) => setNewGallery({ ...newGallery, title: e.target.value })}
                  className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
                />
                <input
                  required
                  placeholder="Title (TE)"
                  value={newGallery.titleTe}
                  onChange={(e) => setNewGallery({ ...newGallery, titleTe: e.target.value })}
                  className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
                />
                <select
                  value={newGallery.category}
                  onChange={(e) => setNewGallery({ ...newGallery, category: e.target.value })}
                  className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
                >
                  <option value="CONSTRUCTION">CONSTRUCTION</option>
                  <option value="TEMPLE">TEMPLE</option>
                  <option value="POOJAS">POOJAS</option>
                  <option value="ANNADANAM">ANNADANAM</option>
                  <option value="FESTIVALS">FESTIVALS</option>
                  <option value="DEVOTEES">DEVOTEES</option>
                </select>
                <select
                  value={newGallery.mediaType}
                  onChange={(e) => setNewGallery({ ...newGallery, mediaType: e.target.value })}
                  className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
                >
                  <option value="IMAGE">IMAGE</option>
                  <option value="VIDEO">VIDEO</option>
                </select>
                <input
                  required
                  placeholder="Media URL (or upload below)"
                  value={newGallery.mediaUrl}
                  onChange={(e) => setNewGallery({ ...newGallery, mediaUrl: e.target.value })}
                  className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
                />
                <label className="inline-flex items-center gap-2 rounded-lg border border-dashed border-[#C89B3C] px-3 py-2 text-xs cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Image File</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        const url = await handleFileUpload(f);
                        if (url) setNewGallery({ ...newGallery, mediaUrl: url });
                      }
                    }}
                  />
                </label>
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-full bg-[#4A0E17] text-[#F5D98E] text-xs font-bold cursor-pointer"
              >
                + Publish to Gallery
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {data.gallery.map((g) => (
                <div key={g.id} className="rounded-xl bg-white p-3 gold-border-frame text-xs space-y-2">
                  <img src={g.mediaUrl} alt={g.title} className="w-full h-36 object-cover rounded-lg" />
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold truncate">{g.title}</p>
                      <p className="text-[#7A5520]">{g.category}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        callContentApi(
                          { resource: "gallery", action: "DELETE", id: g.id },
                          "Gallery item deleted"
                        )
                      }
                      className="p-1.5 text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 11. TRUST MEMBERS */}
        {activeMod === "trust" && (
          <div className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-[#4A0E17]">
              Trust Members Management
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await callContentApi(
                  { resource: "trustMember", action: "CREATE", data: newTrust },
                  "Trust member added"
                );
              }}
              className="rounded-2xl bg-white p-5 gold-border-frame grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              <input
                required
                placeholder="Full Name (EN)"
                value={newTrust.fullName}
                onChange={(e) => setNewTrust({ ...newTrust, fullName: e.target.value })}
                className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
              />
              <input
                required
                placeholder="Full Name (TE)"
                value={newTrust.fullNameTe}
                onChange={(e) => setNewTrust({ ...newTrust, fullNameTe: e.target.value })}
                className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
              />
              <input
                required
                placeholder="Designation (EN)"
                value={newTrust.designation}
                onChange={(e) => setNewTrust({ ...newTrust, designation: e.target.value })}
                className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
              />
              <input
                required
                placeholder="Designation (TE)"
                value={newTrust.designationTe}
                onChange={(e) => setNewTrust({ ...newTrust, designationTe: e.target.value })}
                className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
              />
              <input
                placeholder="Phone (Optional)"
                value={newTrust.phone}
                onChange={(e) => setNewTrust({ ...newTrust, phone: e.target.value })}
                className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
              />
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={newTrust.showContact}
                  onChange={(e) =>
                    setNewTrust({ ...newTrust, showContact: e.target.checked })
                  }
                />
                <span>Approve public display of contact info</span>
              </label>
              <button
                type="submit"
                className="sm:col-span-2 rounded-full bg-[#4A0E17] text-[#F5D98E] text-xs font-bold py-2.5 cursor-pointer"
              >
                + Add Trust Member
              </button>
            </form>

            <div className="space-y-3">
              {data.trustMembers.map((m) => (
                <div
                  key={m.id}
                  className="rounded-xl bg-white p-4 gold-border-frame flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-bold text-sm text-[#4A0E17]">{m.fullName}</p>
                    <p className="text-[#6B4A35]">
                      {m.designation} • Contact Public: {m.showContact ? "Yes" : "Hidden"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        callContentApi(
                          {
                            resource: "trustMember",
                            action: "UPDATE",
                            id: m.id,
                            data: { showContact: !m.showContact },
                          },
                          "Updated contact visibility"
                        )
                      }
                      className="px-3 py-1 rounded bg-[#F2E8D5] font-semibold cursor-pointer"
                    >
                      Toggle Contact
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        callContentApi(
                          { resource: "trustMember", action: "DELETE", id: m.id },
                          "Member deleted"
                        )
                      }
                      className="p-1.5 text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 12. REVIEWS */}
        {activeMod === "reviews" && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#4A0E17]">
              Devotee Reviews Moderation
            </h2>
            <div className="space-y-3">
              {data.reviews.map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl bg-white p-4 gold-border-frame flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div className="max-w-2xl">
                    <p className="font-bold text-sm text-[#4A0E17]">
                      {r.devoteeName} ({r.rating} ★)
                    </p>
                    <p className="text-[#4E3121] mt-1">{r.reviewText}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        callContentApi(
                          {
                            resource: "review",
                            action: "UPDATE",
                            id: r.id,
                            data: { isApproved: !r.isApproved },
                          },
                          r.isApproved ? "Review hidden" : "Review approved"
                        )
                      }
                      className={`px-3 py-1.5 rounded-full font-bold cursor-pointer ${
                        r.isApproved
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {r.isApproved ? "Approved" : "Approve & Publish"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        callContentApi(
                          { resource: "review", action: "DELETE", id: r.id },
                          "Review deleted"
                        )
                      }
                      className="p-1.5 text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 13. CONTACT ENQUIRIES */}
        {activeMod === "contacts" && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#4A0E17]">
              Contact & Seva Enquiries
            </h2>
            <div className="space-y-3">
              {data.contactEnquiries.length === 0 ? (
                <p className="text-sm text-[#6B4A35]">No contact enquiries yet.</p>
              ) : (
                data.contactEnquiries.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl bg-white p-4 gold-border-frame flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div className="max-w-2xl">
                      <p className="font-bold text-sm text-[#4A0E17]">
                        [{c.enquiryType}] {c.subject} — {c.name} ({c.mobile})
                      </p>
                      <p className="mt-1 text-[#4E3121]">{c.message}</p>
                    </div>
                    <select
                      value={c.status}
                      onChange={(e) =>
                        callContentApi(
                          {
                            resource: "contactEnquiry",
                            action: "UPDATE",
                            id: c.id,
                            data: { status: e.target.value },
                          },
                          "Enquiry status updated"
                        )
                      }
                      className="rounded-lg border border-[#DFD0B4] px-3 py-1.5 font-semibold"
                    >
                      <option value="NEW">NEW</option>
                      <option value="IN_PROGRESS">IN_PROGRESS</option>
                      <option value="RESOLVED">RESOLVED</option>
                    </select>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* 14. WEBSITE CONTENT & ANNOUNCEMENTS */}
        {activeMod === "content" && (
          <div className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-[#4A0E17]">
              Website Content & Announcements
            </h2>

            {/* Announcements */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await callContentApi(
                  { resource: "announcement", action: "CREATE", data: newAnnouncement },
                  "Announcement published"
                );
                setNewAnnouncement({ title: "", titleTe: "", category: "ANNOUNCEMENT" });
              }}
              className="rounded-2xl bg-white p-5 gold-border-frame grid grid-cols-1 sm:grid-cols-3 gap-3"
            >
              <input
                required
                placeholder="Announcement (English)"
                value={newAnnouncement.title}
                onChange={(e) =>
                  setNewAnnouncement({ ...newAnnouncement, title: e.target.value })
                }
                className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
              />
              <input
                required
                placeholder="Announcement (Telugu)"
                value={newAnnouncement.titleTe}
                onChange={(e) =>
                  setNewAnnouncement({ ...newAnnouncement, titleTe: e.target.value })
                }
                className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#4A0E17] text-[#F5D98E] text-xs font-bold px-3 py-2 cursor-pointer"
              >
                + Post Announcement
              </button>
            </form>

            {/* Editable Content Settings */}
            <div className="rounded-2xl bg-white p-5 gold-border-frame space-y-4">
              <h3 className="font-semibold text-sm text-[#4A0E17]">
                Temple Copy, Fundraising Target & Demo Mode
              </h3>
              {["construction_target", "demo_mode", "intro_te", "intro_en", "history_placeholder_te", "history_placeholder_en"].map(
                (key) => (
                  <div key={key} className="space-y-1">
                    <label className="block text-xs font-semibold text-[#7A5520]">
                      {key}
                    </label>
                    <textarea
                      rows={key.startsWith("intro") ? 3 : 1}
                      value={settingsEdits[key] ?? ""}
                      onChange={(e) =>
                        setSettingsEdits({ ...settingsEdits, [key]: e.target.value })
                      }
                      className="w-full rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
                    />
                  </div>
                )
              )}
              <button
                type="button"
                onClick={() =>
                  callContentApi(
                    {
                      resource: "setting",
                      action: "UPDATE",
                      data: {
                        category: "CONTENT",
                        entries: [
                          "construction_target",
                          "demo_mode",
                          "intro_te",
                          "intro_en",
                          "history_placeholder_te",
                          "history_placeholder_en",
                        ].map((k) => ({ key: k, value: settingsEdits[k] ?? "" })),
                      },
                    },
                    "Website content settings saved"
                  )
                }
                className="px-5 py-2.5 rounded-full bg-[#4A0E17] text-[#F5D98E] text-xs font-bold cursor-pointer"
              >
                Save Content Settings
              </button>
            </div>
          </div>
        )}

        {/* 15. BANK & PAYMENT SETTINGS */}
        {activeMod === "bank" && (
          <div className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-[#4A0E17]">
              Official Bank, UPI & Contact Settings
            </h2>
            <div className="rounded-2xl bg-white p-6 gold-border-frame space-y-4">
              {[
                "bank_account_name",
                "bank_name",
                "bank_account_number",
                "bank_ifsc",
                "upi_id",
                "trust_reg_note",
                "contact_phone",
                "whatsapp_number",
                "contact_email",
              ].map((key) => (
                <div key={key} className="space-y-1">
                  <label className="block text-xs font-semibold text-[#7A5520] uppercase">
                    {key.replace(/_/g, " ")}
                  </label>
                  <input
                    type="text"
                    value={settingsEdits[key] ?? ""}
                    onChange={(e) =>
                      setSettingsEdits({ ...settingsEdits, [key]: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
                  />
                </div>
              ))}
              {canFinance && (
                <button
                  type="button"
                  onClick={() =>
                    callContentApi(
                      {
                        resource: "setting",
                        action: "UPDATE",
                        data: {
                          category: "BANK",
                          entries: [
                            "bank_account_name",
                            "bank_name",
                            "bank_account_number",
                            "bank_ifsc",
                            "upi_id",
                            "trust_reg_note",
                            "contact_phone",
                            "whatsapp_number",
                            "contact_email",
                          ].map((k) => ({ key: k, value: settingsEdits[k] ?? "" })),
                        },
                      },
                      "Official bank & contact details updated"
                    )
                  }
                  className="px-6 py-2.5 rounded-full bg-[#4A0E17] text-[#F5D98E] text-xs font-bold cursor-pointer"
                >
                  Save Official Trust Settings
                </button>
              )}
            </div>
          </div>
        )}

        {/* 16. ADMIN USERS & ROLES */}
        {activeMod === "users" && isSuperAdmin && (
          <div className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-[#4A0E17]">
              Admin Users & Role-Based Access Control
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await callContentApi(
                  { resource: "adminUser", action: "CREATE", data: newAdmin },
                  "Admin user created"
                );
                setNewAdmin({ name: "", email: "", password: "", role: "CONTENT_EDITOR" });
              }}
              className="rounded-2xl bg-white p-5 gold-border-frame grid grid-cols-1 sm:grid-cols-4 gap-3"
            >
              <input
                required
                placeholder="Full Name"
                value={newAdmin.name}
                onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })}
                className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
              />
              <input
                required
                type="email"
                placeholder="Email"
                value={newAdmin.email}
                onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
              />
              <input
                required
                type="password"
                placeholder="Initial Password"
                value={newAdmin.password}
                onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })}
                className="rounded-lg border border-[#DFD0B4] px-3 py-2 text-xs"
              />
              <div className="flex gap-2">
                <select
                  value={newAdmin.role}
                  onChange={(e) => setNewAdmin({ ...newAdmin, role: e.target.value })}
                  className="rounded-lg border border-[#DFD0B4] px-2 py-2 text-xs flex-1"
                >
                  <option value="CONTENT_EDITOR">CONTENT_EDITOR</option>
                  <option value="TREASURER">TREASURER</option>
                  <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                </select>
                <button
                  type="submit"
                  className="rounded-lg bg-[#4A0E17] text-[#F5D98E] text-xs font-bold px-3 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </form>

            <div className="space-y-2">
              {data.adminUsers.map((u) => (
                <div
                  key={u.id}
                  className="rounded-xl bg-white p-4 gold-border-frame flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-bold text-sm text-[#4A0E17]">{u.name}</p>
                    <p className="text-[#6B4A35]">
                      {u.email} • Role: <strong>{u.role}</strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      callContentApi(
                        {
                          resource: "adminUser",
                          action: "UPDATE",
                          id: u.id,
                          data: { isActive: !u.isActive },
                        },
                        "User status updated"
                      )
                    }
                    className="px-3 py-1 rounded bg-[#F2E8D5] font-semibold cursor-pointer"
                  >
                    {u.isActive ? "Active" : "Disabled"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 17. IMMUTABLE AUDIT LOGS */}
        {activeMod === "audit" && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#4A0E17]">
              Immutable Financial & Admin Audit Logs
            </h2>
            <div className="rounded-2xl bg-white p-4 gold-border-frame divide-y divide-[#F2E8D5] text-xs">
              {data.auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1"
                >
                  <div>
                    <span className="font-mono font-bold text-[#4A0E17] mr-2">
                      [{log.action}]
                    </span>
                    <span>{log.summary}</span>
                    <span className="ml-2 text-[#7A5520]">by {log.actorEmail}</span>
                  </div>
                  <span className="text-[#6B4A35] shrink-0">
                    {new Date(log.createdAt).toLocaleString("en-IN")}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
