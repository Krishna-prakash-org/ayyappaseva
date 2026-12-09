"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ShieldCheck,
  Building2,
  CreditCard,
  AlertTriangle,
  FileText,
  Lock,
} from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { PURPOSE_LABELS, formatINR } from "@/lib/format";

interface SandboxOrder {
  mode: string;
  keyId: string | null;
  orderId: string;
  referenceNumber: string;
  amountPaise: number;
  amountInr: number;
  sandboxTestToken: { paymentId: string; signature: string } | null;
}

export function DonationFormWidget({
  settings,
  onSuccessRefresh,
}: {
  settings: Record<string, string>;
  onSuccessRefresh?: () => void;
}) {
  const { lang } = useLanguage();

  const [donorName, setDonorName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [amount, setAmount] = useState<number>(1116);
  const [purpose, setPurpose] = useState("CONSTRUCTION");
  const [message, setMessage] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [consentToPublish, setConsentToPublish] = useState(true);
  const [paymentTab, setPaymentTab] = useState<"ONLINE" | "BANK_TRANSFER">("ONLINE");
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "NET_BANKING" | "CARD">("UPI");
  const [utrNumber, setUtrNumber] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [sandboxModal, setSandboxModal] = useState<SandboxOrder | null>(null);
  const [completedResult, setCompletedResult] = useState<{
    referenceNumber: string;
    status: string;
    amount: number;
    message: string;
  } | null>(null);

  const presets = [501, 1116, 2500, 5000, 11116, 25000];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (paymentTab === "BANK_TRANSFER") {
        const res = await fetch("/api/donations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            donorName,
            mobile,
            email,
            amount,
            purpose,
            message,
            isAnonymous,
            consentToPublish,
            paymentMethod: "BANK_TRANSFER",
            utrNumber,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to submit bank transfer reference.");
        }
        setCompletedResult({
          referenceNumber: data.referenceNumber,
          status: data.status,
          amount,
          message: data.message,
        });
        onSuccessRefresh?.();
        return;
      }

      // Online gateway flow: create server-side order first
      const orderRes = await fetch("/api/donations/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          donorName,
          mobile,
          email,
          amount,
          purpose,
          message,
          isAnonymous,
          consentToPublish,
          paymentMethod,
        }),
      });
      const orderData = (await orderRes.json()) as SandboxOrder & { error?: string };
      if (!orderRes.ok) {
        throw new Error(orderData.error || "Could not initialize payment order.");
      }

      if (orderData.mode === "RAZORPAY" && orderData.keyId) {
        // Real Razorpay checkout script loader if configured in production
        const loaded = await new Promise<boolean>((resolve) => {
          if ((window as unknown as { Razorpay?: unknown }).Razorpay) {
            resolve(true);
            return;
          }
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = () => resolve(true);
          script.onerror = () => resolve(false);
          document.body.appendChild(script);
        });

        if (!loaded) {
          throw new Error("Unable to load payment gateway checkout.");
        }

        const Rzp = (
          window as unknown as {
            Razorpay: new (opts: Record<string, unknown>) => { open: () => void };
          }
        ).Razorpay;

        const rzp = new Rzp({
          key: orderData.keyId,
          amount: orderData.amountPaise,
          currency: "INR",
          name: "Ayyappa Swamy Temple, Esukathageli",
          description: PURPOSE_LABELS[purpose]?.en || purpose,
          order_id: orderData.orderId,
          prefill: { name: donorName, contact: mobile, email },
          handler: async (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            const vRes = await fetch("/api/donations/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
              }),
            });
            const vData = await vRes.json();
            if (vRes.ok) {
              setCompletedResult({
                referenceNumber: vData.referenceNumber,
                status: "VERIFIED",
                amount,
                message:
                  "Payment verified cryptographically. Your temple donation receipt is ready.",
              });
              onSuccessRefresh?.();
            } else {
              setError(vData.error || "Payment verification failed.");
            }
          },
        });
        rzp.open();
      } else {
        // Open Server-Signed Sandbox Verification Prompt (never auto-marks verified without verify API!)
        setSandboxModal(orderData);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  const confirmSandboxPayment = async () => {
    if (!sandboxModal?.sandboxTestToken) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/donations/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: sandboxModal.orderId,
          paymentId: sandboxModal.sandboxTestToken.paymentId,
          signature: sandboxModal.sandboxTestToken.signature,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Verification failed");
      }
      setSandboxModal(null);
      setCompletedResult({
        referenceNumber: data.referenceNumber,
        status: "VERIFIED",
        amount: sandboxModal.amountInr,
        message:
          lang === "te"
            ? "శాండ్‌బాక్స్ (DEMO) చెల్లింపు సర్వర్ ద్వారా ధృవీకరించబడింది. రశీదు సిద్ధంగా ఉంది."
            : "Sandbox (DEMO) payment verified via server HMAC signature. Official receipt generated.",
      });
      onSuccessRefresh?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification error");
    } finally {
      setSubmitting(false);
    }
  };

  if (completedResult) {
    return (
      <div className="rounded-2xl bg-white p-6 sm:p-8 gold-border-frame text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#4A0E17]">
          {completedResult.status === "VERIFIED"
            ? lang === "te"
              ? "విరాళం విజయవంతంగా నమోదైంది"
              : "Donation Verified & Recorded"
            : lang === "te"
              ? "బ్యాంక్ విరాళం పరిశీలనకు సమర్పించబడింది"
              : "Bank Transfer Reference Submitted"}
        </h3>
        <p className="text-sm text-[#4E3121] max-w-md mx-auto">
          {completedResult.message}
        </p>
        <div className="inline-block rounded-xl bg-[#FAF4E8] border border-[#C89B3C]/45 px-6 py-4 text-left space-y-1 text-sm">
          <p>
            <span className="text-[#7A5520]">Reference No:</span>{" "}
            <strong className="font-mono text-[#4A0E17]">
              {completedResult.referenceNumber}
            </strong>
          </p>
          <p>
            <span className="text-[#7A5520]">Amount:</span>{" "}
            <strong>{formatINR(completedResult.amount)}</strong>
          </p>
          <p>
            <span className="text-[#7A5520]">Status:</span>{" "}
            <strong>{completedResult.status}</strong>
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href={`/donations/receipt/${completedResult.referenceNumber}`}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#4A0E17] text-[#F5D98E] text-sm font-semibold hover:bg-[#641522]"
          >
            <FileText className="w-4 h-4" />
            <span>
              {lang === "te" ? "రశీదు డౌన్‌లోడ్ చేయండి" : "View / Download Receipt"}
            </span>
          </Link>
          <button
            type="button"
            onClick={() => {
              setCompletedResult(null);
              setUtrNumber("");
              setMessage("");
            }}
            className="px-5 py-3 rounded-full border border-[#4A0E17]/30 text-sm font-semibold text-[#4A0E17] hover:bg-[#FAF4E8] cursor-pointer"
          >
            {lang === "te" ? "మరొక విరాళం ఇవ్వండి" : "Make Another Contribution"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white p-6 sm:p-8 gold-border-frame">
      {/* Payment Mode Switch */}
      <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F2E8D5] border border-[#DFD0B4] mb-6">
        <button
          type="button"
          onClick={() => setPaymentTab("ONLINE")}
          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            paymentTab === "ONLINE"
              ? "bg-[#4A0E17] text-[#F5D98E] shadow"
              : "text-[#4E3121] hover:text-[#4A0E17]"
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>
            {lang === "te" ? "ఆన్‌లైన్ (UPI / కార్డ్)" : "Online (UPI / Bank / Card)"}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setPaymentTab("BANK_TRANSFER")}
          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            paymentTab === "BANK_TRANSFER"
              ? "bg-[#4A0E17] text-[#F5D98E] shadow"
              : "text-[#4E3121] hover:text-[#4A0E17]"
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>
            {lang === "te" ? "నేరుగా బ్యాంక్ ట్రాన్స్‌ఫర్" : "Direct Bank Transfer"}
          </span>
        </button>
      </div>

      {paymentTab === "BANK_TRANSFER" && (
        <div className="mb-6 rounded-xl bg-[#FAF4E8] border border-[#C89B3C]/45 p-4 space-y-2 text-xs sm:text-sm">
          <div className="flex items-center gap-2 font-semibold text-[#4A0E17]">
            <AlertTriangle className="w-4 h-4 text-[#D96B27]" />
            <span>
              {lang === "te"
                ? "ట్రస్ట్ బ్యాంక్ వివరాలు (అడ్మిన్ ద్వారా అప్‌డేట్ అవుతాయి)"
                : "Official Temple Trust Bank Details (Editable in Admin)"}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-[#3B2314]">
            <p>
              <strong>Account Name:</strong> {settings.bank_account_name}
            </p>
            <p>
              <strong>Bank:</strong> {settings.bank_name}
            </p>
            <p>
              <strong>Account No:</strong> {settings.bank_account_number}
            </p>
            <p>
              <strong>IFSC:</strong> {settings.bank_ifsc}
            </p>
            <p className="sm:col-span-2">
              <strong>UPI ID:</strong> {settings.upi_id}
            </p>
          </div>
          <p className="text-[11px] text-[#7A5520] pt-1">
            {settings.trust_reg_note}
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Purpose */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#7A5520] mb-1.5">
            {lang === "te" ? "విరాళం ఉద్దేశ్యం *" : "Donation Purpose *"}
          </label>
          <select
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            className="w-full rounded-xl border border-[#DFD0B4] bg-[#FAF4E8]/50 px-3.5 py-2.5 text-sm text-[#2B180E] focus:outline-none focus:border-[#4A0E17]"
          >
            {Object.entries(PURPOSE_LABELS).map(([key, labels]) => (
              <option key={key} value={key}>
                {lang === "te" ? labels.te : labels.en}
              </option>
            ))}
          </select>
        </div>

        {/* Amount Presets */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#7A5520] mb-1.5">
            {lang === "te" ? "విరాళం మొత్తం (₹) *" : "Contribution Amount (INR) *"}
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-2.5">
            {presets.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setAmount(p)}
                className={`py-2 px-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                  amount === p
                    ? "bg-[#4A0E17] text-[#F5D98E] border-[#4A0E17]"
                    : "bg-[#FAF4E8] text-[#4A0E17] border-[#DFD0B4] hover:border-[#C89B3C]"
                }`}
              >
                {formatINR(p)}
              </button>
            ))}
          </div>
          <input
            type="number"
            min={11}
            required
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="w-full rounded-xl border border-[#DFD0B4] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#2B180E] focus:outline-none focus:border-[#4A0E17]"
            placeholder="Enter custom amount in ₹"
          />
        </div>

        {/* Donor Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#4E3121] mb-1">
              {lang === "te" ? "దాత పేరు *" : "Donor Full Name *"}
            </label>
            <input
              type="text"
              required
              value={donorName}
              onChange={(e) => setDonorName(e.target.value)}
              className="w-full rounded-xl border border-[#DFD0B4] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4A0E17]"
              placeholder={lang === "te" ? "మీ పూర్తి పేరు" : "Enter your name"}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4E3121] mb-1">
              {lang === "te" ? "మొబైల్ నంబర్ *" : "Mobile Number *"}
            </label>
            <input
              type="tel"
              required
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              className="w-full rounded-xl border border-[#DFD0B4] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4A0E17]"
              placeholder="10-digit mobile number"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#4E3121] mb-1">
              {lang === "te" ? "ఇమెయిల్ (ఐచ్ఛికం)" : "Email (Optional, for receipt)"}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[#DFD0B4] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4A0E17]"
              placeholder="devotee@example.com"
            />
          </div>
          {paymentTab === "ONLINE" ? (
            <div>
              <label className="block text-xs font-semibold text-[#4E3121] mb-1">
                {lang === "te" ? "చెల్లింపు విధానం" : "Preferred Method"}
              </label>
              <select
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(e.target.value as "UPI" | "NET_BANKING" | "CARD")
                }
                className="w-full rounded-xl border border-[#DFD0B4] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4A0E17]"
              >
                <option value="UPI">UPI (GPay / PhonePe / Paytm)</option>
                <option value="NET_BANKING">Net Banking</option>
                <option value="CARD">Debit / Credit Card</option>
              </select>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-[#4E3121] mb-1">
                {lang === "te"
                  ? "UTR / ట్రాన్సాక్షన్ రిఫరెన్స్ నంబర్ *"
                  : "UTR / Bank Reference Number *"}
              </label>
              <input
                type="text"
                required
                value={utrNumber}
                onChange={(e) => setUtrNumber(e.target.value)}
                className="w-full rounded-xl border border-[#DFD0B4] px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:border-[#4A0E17]"
                placeholder="e.g. 429100928371"
              />
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#4E3121] mb-1">
            {lang === "te" ? "భక్తి సందేశం / గోత్రం (ఐచ్ఛికం)" : "Message / Prayer (Optional)"}
          </label>
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-xl border border-[#DFD0B4] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4A0E17]"
            placeholder={lang === "te" ? "స్వామియే శరణం అయ్యప్ప" : "Swamiye Saranam Ayyappa"}
          />
        </div>

        {/* Consent & Anonymity Checkboxes */}
        <div className="space-y-2.5 pt-1 text-xs sm:text-sm text-[#3B2314]">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="mt-1 accent-[#4A0E17]"
            />
            <span>
              {lang === "te"
                ? "గుప్త దాతగా (Anonymous) నా విరాళాన్ని నమోదు చేయండి."
                : "Make this an Anonymous donation (hide my name publicly)."}
            </span>
          </label>
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={consentToPublish}
              onChange={(e) => setConsentToPublish(e.target.checked)}
              className="mt-1 accent-[#4A0E17]"
            />
            <span>
              {lang === "te"
                ? "పారదర్శక దాతల కృతజ్ఞతా వేదికపై నా పేరు & విరాళం చూపడానికి అంగీకరిస్తున్నాను (మొబైల్ నంబర్ ఎప్పుడూ బహిర్గతం చేయబడదు)."
                : "I consent to display my name and amount on the public Donor Appreciation Wall (mobile & email are never published)."}
            </span>
          </label>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs sm:text-sm text-red-800">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#4A0E17] to-[#6B1522] text-[#F5D98E] border border-[#D4AF37]/60 font-bold text-sm sm:text-base shadow-lg hover:brightness-110 disabled:opacity-60 transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <Lock className="w-4 h-4" />
          <span>
            {submitting
              ? lang === "te"
                ? "ప్రాసెస్ అవుతోంది..."
                : "Processing..."
              : paymentTab === "BANK_TRANSFER"
                ? lang === "te"
                  ? "బ్యాంక్ రిఫరెన్స్ సమర్పించండి"
                  : "Submit Bank Transfer Reference"
                : lang === "te"
                  ? `${formatINR(amount)} విరాళం సమర్పించండి`
                  : `Proceed to Donate ${formatINR(amount)}`}
          </span>
        </button>

        <p className="text-[11px] text-center text-[#7A5520] flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>
            {lang === "te"
              ? "సర్వర్-సైడ్ సంతకం ధృవీకరణ తర్వాత మాత్రమే విరాళం విజయవంతమైనట్లు పరిగణించబడుతుంది."
              : "Donations are marked verified only after server-side signature or treasurer verification."}
          </span>
        </p>
      </form>

      {/* Sandbox Gateway Verification Modal (when live Razorpay keys are not set) */}
      {sandboxModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FAF4E8] border-2 border-[#C89B3C] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <span className="inline-block px-2.5 py-1 rounded bg-[#4A0E17] text-[#F5D98E] text-[10px] font-bold tracking-wider uppercase">
              TEST SANDBOX GATEWAY (NO REAL CHARGE)
            </span>
            <h4 className="font-display text-2xl font-bold text-[#4A0E17]">
              Complete Server-Verified Test Payment
            </h4>
            <p className="text-xs text-[#4E3121] leading-relaxed">
              Live payment gateway keys are not configured in <code>.env</code> yet.
              Confirming below simulates a payment callback and verifies the{" "}
              <strong>HMAC-SHA256 signature</strong> on the backend before updating
              totals.
            </p>
            <div className="rounded-xl bg-white border border-[#DFD0B4] p-3.5 text-xs space-y-1">
              <p>
                <strong>Order ID:</strong> <span className="font-mono">{sandboxModal.orderId}</span>
              </p>
              <p>
                <strong>Reference:</strong>{" "}
                <span className="font-mono">{sandboxModal.referenceNumber}</span>
              </p>
              <p>
                <strong>Amount:</strong> {formatINR(sandboxModal.amountInr)}
              </p>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSandboxModal(null)}
                className="flex-1 py-2.5 rounded-full border border-[#4A0E17]/30 text-xs font-semibold text-[#4A0E17] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmSandboxPayment}
                disabled={submitting}
                className="flex-1 py-2.5 rounded-full bg-[#4A0E17] text-[#F5D98E] text-xs font-bold cursor-pointer"
              >
                {submitting ? "Verifying..." : "Verify Test Payment"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
