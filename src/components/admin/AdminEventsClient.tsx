"use client";

import { useCallback, useEffect, useState } from "react";
import { Lock, Save, ShieldAlert } from "lucide-react";

interface EventItem {
  id: string;
  dayNumber: number;
  eventDate: string;
  displayDate: string;
  title: string;
  description: string;
  accessCategory: string;
  accessLabel: string;
  isExternalAllowed: boolean;
  registrationOpen: boolean;
  capacity: number;
  issuedTickets: number;
}

interface SettingItem {
  key: string;
  value: string;
  description: string | null;
}

export function AdminEventsClient() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [canOverride, setCanOverride] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Access rule override modal
  const [overrideTarget, setOverrideTarget] = useState<EventItem | null>(null);
  const [overrideExternal, setOverrideExternal] = useState(false);
  const [overridePhrase, setOverridePhrase] = useState("");
  const [overridePassword, setOverridePassword] = useState("");
  const [overrideReason, setOverrideReason] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/events");
      const data = (await res.json()) as {
        events?: EventItem[];
        settings?: SettingItem[];
        canOverrideAccessRules?: boolean;
      };
      setEvents(data.events ?? []);
      setCanOverride(Boolean(data.canOverrideAccessRules));
      const map: Record<string, string> = {};
      for (const s of data.settings ?? []) {
        map[s.key] = s.value;
      }
      setSettings(map);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const saveEvent = async (ev: EventItem) => {
    setMessage(null);
    setError(null);
    const res = await fetch("/api/admin/events", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventId: ev.id,
        title: ev.title,
        description: ev.description,
        capacity: Number(ev.capacity),
        registrationOpen: ev.registrationOpen,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Failed to update event.");
    } else {
      setMessage(`Saved changes for ${ev.displayDate}.`);
      await loadData();
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    const updates = Object.entries(settings).map(([key, value]) => ({
      key,
      value,
    }));
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ updates }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Failed to update settings.");
    } else {
      setMessage("Site configuration & contact details updated.");
    }
  };

  const submitOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideTarget) return;
    setError(null);
    setMessage(null);

    const res = await fetch("/api/admin/events", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventId: overrideTarget.id,
        overrideAccessRule: true,
        isExternalAllowed: overrideExternal,
        confirmationPhrase: overridePhrase,
        currentPassword: overridePassword,
        reason: overrideReason,
      }),
    });

    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Access rule override failed.");
      return;
    }

    setOverrideTarget(null);
    setOverridePhrase("");
    setOverridePassword("");
    setOverrideReason("");
    setMessage(
      `Protected access rule updated for ${overrideTarget.displayDate} with full audit log.`
    );
    await loadData();
  };

  if (loading) {
    return <p className="text-sm text-slate-400">Loading event settings...</p>;
  }

  return (
    <div className="space-y-8">
      {message && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/40 p-3.5 text-xs text-emerald-200">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-3.5 text-xs text-rose-200">
          {error}
        </div>
      )}

      {/* System Settings Form */}
      <form
        onSubmit={saveSettings}
        className="space-y-4 rounded-xl border border-slate-800 bg-[#0F172A] p-6"
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-sm font-semibold text-white">
              Venue, Contact Details, Social Links & Registration Switches
            </h2>
            <p className="text-xs text-slate-400">
              Changes reflect immediately across the public site and generated
              visitor PDF tickets.
            </p>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#D6AD60] px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-[#E4B83F]"
          >
            <Save className="h-3.5 w-3.5" />
            Save Settings
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-slate-400">
              Event Location / Venue
            </label>
            <input
              type="text"
              value={settings.event_location ?? ""}
              onChange={(e) =>
                setSettings((s) => ({ ...s, event_location: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-700 bg-[#0B1220] px-3 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-400">
              Contact Email
            </label>
            <input
              type="email"
              value={settings.contact_email ?? ""}
              onChange={(e) =>
                setSettings((s) => ({ ...s, contact_email: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-700 bg-[#0B1220] px-3 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-400">
              Contact Phone
            </label>
            <input
              type="text"
              value={settings.contact_phone ?? ""}
              onChange={(e) =>
                setSettings((s) => ({ ...s, contact_phone: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-700 bg-[#0B1220] px-3 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-400">
              Instagram URL
            </label>
            <input
              type="url"
              value={settings.social_instagram ?? ""}
              onChange={(e) =>
                setSettings((s) => ({ ...s, social_instagram: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-700 bg-[#0B1220] px-3 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-400">
              LinkedIn URL
            </label>
            <input
              type="url"
              value={settings.social_linkedin ?? ""}
              onChange={(e) =>
                setSettings((s) => ({ ...s, social_linkedin: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-700 bg-[#0B1220] px-3 py-2 text-sm text-white"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-slate-400">
              Tech Gallery Subtitle
            </label>
            <input
              type="text"
              value={settings.tech_gallery_subtitle ?? ""}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  tech_gallery_subtitle: e.target.value,
                }))
              }
              className="w-full rounded-lg border border-slate-700 bg-[#0B1220] px-3 py-2 text-sm text-white"
            />
          </div>

          <label className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#0B1220] p-3 text-xs">
            <input
              type="checkbox"
              checked={(settings.project_registration_open ?? "true") === "true"}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  project_registration_open: e.target.checked ? "true" : "false",
                }))
              }
            />
            <span>Public Project Registration Open</span>
          </label>

          <label className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#0B1220] p-3 text-xs">
            <input
              type="checkbox"
              checked={(settings.visitor_registration_open ?? "true") === "true"}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  visitor_registration_open: e.target.checked ? "true" : "false",
                }))
              }
            />
            <span>External Visitor Ticket Registration Open</span>
          </label>
        </div>
      </form>

      {/* 7-Day Event Schedule Controls */}
      <div className="space-y-4">
        <h2 className="text-sm font-semibold text-white">
          Official 7-Day Schedule & Capacity Controls
        </h2>
        {events.map((ev) => (
          <div
            key={ev.id}
            className="rounded-xl border border-slate-800 bg-[#0F172A] p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <span className="text-xs font-bold uppercase text-[#D6AD60]">
                  Day {ev.dayNumber} • {ev.displayDate}
                </span>
                <p className="text-xs text-slate-400">
                  Access: {ev.accessLabel} • Issued Passes: {ev.issuedTickets}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {canOverride ? (
                  <button
                    type="button"
                    onClick={() => {
                      setOverrideTarget(ev);
                      setOverrideExternal(!ev.isExternalAllowed);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-950/30 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-900/40"
                  >
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Modify Access Rule
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <Lock className="h-3 w-3" />
                    Access Rule Locked (Super Admin)
                  </span>
                )}
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-4">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs text-slate-400">
                  Event Title
                </label>
                <input
                  type="text"
                  value={ev.title}
                  onChange={(e) =>
                    setEvents((prev) =>
                      prev.map((item) =>
                        item.id === ev.id
                          ? { ...item, title: e.target.value }
                          : item
                      )
                    )
                  }
                  className="w-full rounded-lg border border-slate-700 bg-[#0B1220] px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Capacity
                </label>
                <input
                  type="number"
                  min={10}
                  max={10000}
                  value={ev.capacity}
                  onChange={(e) =>
                    setEvents((prev) =>
                      prev.map((item) =>
                        item.id === ev.id
                          ? { ...item, capacity: Number(e.target.value) }
                          : item
                      )
                    )
                  }
                  className="w-full rounded-lg border border-slate-700 bg-[#0B1220] px-3 py-2 text-sm text-white"
                />
              </div>

              <div className="flex items-end">
                <label className="flex w-full items-center gap-2 rounded-lg border border-slate-700 bg-[#0B1220] px-3 py-2 text-xs text-slate-200">
                  <input
                    type="checkbox"
                    checked={ev.registrationOpen}
                    onChange={(e) =>
                      setEvents((prev) =>
                        prev.map((item) =>
                          item.id === ev.id
                            ? { ...item, registrationOpen: e.target.checked }
                            : item
                        )
                      )
                    }
                  />
                  <span>Registration Open</span>
                </label>
              </div>

              <div className="sm:col-span-3">
                <label className="mb-1 block text-xs text-slate-400">
                  Description
                </label>
                <input
                  type="text"
                  value={ev.description}
                  onChange={(e) =>
                    setEvents((prev) =>
                      prev.map((item) =>
                        item.id === ev.id
                          ? { ...item, description: e.target.value }
                          : item
                      )
                    )
                  }
                  className="w-full rounded-lg border border-slate-700 bg-[#0B1220] px-3 py-2 text-sm text-white"
                />
              </div>

              <div className="flex items-end justify-end">
                <button
                  type="button"
                  onClick={() => void saveEvent(ev)}
                  className="rounded-lg bg-[#D6AD60] px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-[#E4B83F]"
                >
                  Update Day {ev.dayNumber}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Super Admin Explicit Authorization Override Modal */}
      {overrideTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form
            onSubmit={submitOverride}
            className="w-full max-w-lg space-y-4 rounded-2xl border border-amber-500/50 bg-[#0F172A] p-6 shadow-2xl"
          >
            <h3 className="text-base font-bold text-amber-300">
              Explicit Authorization Required — {overrideTarget.displayDate}
            </h3>
            <p className="text-xs text-slate-300">
              Modifying external visitor access restrictions updates database
              policies directly. Re-verify your Super Admin password and enter
              the confirmation phrase.
            </p>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                External Visitor Access
              </label>
              <select
                value={overrideExternal ? "true" : "false"}
                onChange={(e) => setOverrideExternal(e.target.value === "true")}
                className="w-full rounded-lg border border-slate-700 bg-[#0B1220] px-3 py-2 text-sm text-white"
              >
                <option value="false">Restricted (LJCCA Only)</option>
                <option value="true">Allowed (LJCCA + External Visitors)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Type: AUTHORIZE ACCESS RULE OVERRIDE
              </label>
              <input
                type="text"
                required
                value={overridePhrase}
                onChange={(e) => setOverridePhrase(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#0B1220] px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Audit Reason (min 10 chars)
              </label>
              <input
                type="text"
                required
                minLength={10}
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#0B1220] px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Confirm Super Admin Password
              </label>
              <input
                type="password"
                required
                value={overridePassword}
                onChange={(e) => setOverridePassword(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#0B1220] px-3 py-2 text-sm text-white"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setOverrideTarget(null)}
                className="rounded-lg border border-slate-700 px-4 py-2 text-xs text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950"
              >
                Authorize Change
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
