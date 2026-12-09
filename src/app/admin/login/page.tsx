"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, ArrowLeft, ShieldCheck } from "lucide-react";
import { TempleLogo } from "@/components/TempleLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Invalid login credentials");
      }
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen maroon-surface flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-[#FAF4E8] rounded-2xl border-2 border-[#C89B3C] p-7 sm:p-9 shadow-2xl space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A0E17] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Temple Site</span>
          </Link>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#7A5520]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>RBAC Protected</span>
          </span>
        </div>

        <div className="text-center space-y-2">
          <TempleLogo className="w-14 h-14 mx-auto" />
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#4A0E17]">
            Temple Trust Admin Portal
          </h1>
          <p className="text-xs text-[#6B4A35]">
            Ayyappa Swamy Temple, Esukathageli • Secure Governance Login
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#4E3121] mb-1">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@ayyappatempleesukathageli.org"
              className="w-full rounded-xl border border-[#DFD0B4] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4E3121] mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full rounded-xl border border-[#DFD0B4] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-800">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-[#4A0E17] text-[#F5D98E] font-bold text-sm hover:bg-[#641522] flex items-center justify-center gap-2 cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            <span>{loading ? "Signing In..." : "Sign In to Admin"}</span>
          </button>
        </form>

        <div className="rounded-xl bg-[#F2E8D5] border border-[#DFD0B4] p-3.5 text-[11px] text-[#4E3121] space-y-1">
          <p className="font-bold text-[#4A0E17]">
            Development Demo Credentials (Change before production):
          </p>
          <p>
            <strong>Super Admin:</strong> admin@ayyappatempleesukathageli.org /{" "}
            <code>AyyappaAdmin@2026</code>
          </p>
          <p>
            <strong>Treasurer:</strong> treasurer@ayyappatempleesukathageli.org /{" "}
            <code>Treasurer@2026</code>
          </p>
        </div>
      </div>
    </div>
  );
}
