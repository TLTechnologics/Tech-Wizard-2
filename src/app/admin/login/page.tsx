"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Lock } from "lucide-react";
import { TechWizardLogo } from "@/components/public/TechWizardLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json()) as {
        user?: { role: string };
        error?: string;
      };

      if (!res.ok || !data.user) {
        setError(data.error || "Sign in failed.");
        return;
      }

      if (data.user.role === "CHECKIN_STAFF") {
        router.push("/admin/check-in");
      } else {
        router.push("/admin");
      }
      router.refresh();
    } catch {
      setError("Unable to reach authentication service.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B1220] px-4 py-8 text-slate-100">
      <div className="w-full max-w-md rounded-xl border border-slate-800 bg-[#0F172A] p-5 shadow-2xl sm:p-8">
        <div className="flex items-center gap-3 border-b border-slate-800 pb-5">
          <TechWizardLogo size="md" eager />
          <div className="min-w-0">
            <h1 className="text-lg font-bold tracking-tight text-white">
              TECH WIZARD 2027
            </h1>
            <p className="text-xs text-slate-400">
              LJCCA &amp; AiRA Lab — Event Management Sign-In
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-950/40 p-3 text-xs text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400">
              Staff Email
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@techwizard-ljcca.example"
              className="min-h-[44px] w-full rounded-lg border border-slate-700 bg-[#0B1220] px-3.5 py-2.5 text-base text-white focus:border-[#D6AD60] focus:outline-none sm:text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400">
              Password
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="min-h-[44px] w-full rounded-lg border border-slate-700 bg-[#0B1220] px-3.5 py-2.5 text-base text-white focus:border-[#D6AD60] focus:outline-none sm:text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#D6AD60] py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-[#E4B83F] disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Lock className="h-4 w-4" />
            )}
            Sign In to Dashboard
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-4 text-xs text-slate-400">
          <Link href="/" className="hover:text-[#D6AD60]">
            ← Back to Public Event Site
          </Link>
          <span>Role-Based Access Control</span>
        </div>
      </div>
    </div>
  );
}
