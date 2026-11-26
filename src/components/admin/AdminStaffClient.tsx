"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, UserPlus } from "lucide-react";

interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: "SUPER_ADMIN" | "EVENT_ADMIN" | "CHECKIN_STAFF";
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export function AdminStaffClient() {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"EVENT_ADMIN" | "CHECKIN_STAFF" | "SUPER_ADMIN">(
    "CHECKIN_STAFF"
  );
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadStaff = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/staff");
      const data = (await res.json()) as { staff?: StaffMember[] };
      setStaff(data.staff ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStaff();
  }, [loadStaff]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Unable to create staff account.");
        return;
      }
      setName("");
      setEmail("");
      setPassword("");
      setMessage("Staff account created successfully.");
      await loadStaff();
    } finally {
      setCreating(false);
    }
  };

  const toggleActive = async (member: StaffMember) => {
    setError(null);
    setMessage(null);
    const res = await fetch(`/api/admin/staff/${member.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !member.isActive }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Unable to update staff status.");
    } else {
      await loadStaff();
    }
  };

  return (
    <div className="space-y-6">
      {message && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/40 p-3 text-xs text-emerald-200">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-3 text-xs text-rose-200">
          {error}
        </div>
      )}

      {/* Create Staff Form */}
      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-xl border border-slate-800 bg-[#0F172A] p-5"
      >
        <h2 className="text-sm font-semibold text-white">
          Create Authorized Staff Account
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full Name"
            className="rounded-lg border border-slate-700 bg-[#0B1220] px-3 py-2 text-sm text-white"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Staff Email"
            className="rounded-lg border border-slate-700 bg-[#0B1220] px-3 py-2 text-sm text-white"
          />
          <input
            type="password"
            required
            minLength={10}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (min 10 chars)"
            className="rounded-lg border border-slate-700 bg-[#0B1220] px-3 py-2 text-sm text-white"
          />
          <select
            value={role}
            onChange={(e) =>
              setRole(
                e.target.value as "SUPER_ADMIN" | "EVENT_ADMIN" | "CHECKIN_STAFF"
              )
            }
            className="rounded-lg border border-slate-700 bg-[#0B1220] px-3 py-2 text-sm text-white"
          >
            <option value="CHECKIN_STAFF">Check-In Staff</option>
            <option value="EVENT_ADMIN">Event Admin</option>
            <option value="SUPER_ADMIN">Super Admin</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-400">
            Check-In Staff can validate and scan QR tickets only; they cannot
            approve projects or edit event configuration.
          </p>
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center gap-2 rounded-lg bg-[#D6AD60] px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-[#E4B83F]"
          >
            {creating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <UserPlus className="h-3.5 w-3.5" />
            )}
            Add Staff Member
          </button>
        </div>
      </form>

      {/* Staff List Table */}
      <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0F172A]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-800 bg-[#0B1220] text-xs uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-4 py-3">Name & Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Last Login</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                  Loading staff accounts...
                </td>
              </tr>
            ) : (
              staff.map((m) => (
                <tr key={m.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-white">{m.name}</p>
                    <p className="text-xs text-slate-400">{m.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold text-[#D6AD60]">
                    {m.role.replaceAll("_", " ")}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        m.isActive
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-slate-700 text-slate-400"
                      }`}
                    >
                      {m.isActive ? "Active" : "Disabled"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-400">
                    {m.lastLoginAt
                      ? new Date(m.lastLoginAt).toLocaleString()
                      : "Never"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => void toggleActive(m)}
                      className="rounded border border-slate-700 px-3 py-1 text-xs text-slate-200 hover:bg-slate-800"
                    >
                      {m.isActive ? "Disable" : "Enable"}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
