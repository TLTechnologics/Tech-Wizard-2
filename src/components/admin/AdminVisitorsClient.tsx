"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, Search } from "lucide-react";

interface VisitorItem {
  id: string;
  ticketNumber: string;
  visitDate: string;
  status: string;
  issuedAt: string;
  fullName: string;
  email?: string;
  whatsappNumber?: string;
  collegeName: string;
  courseDepartment: string;
  semesterYear: string;
  checkedInAt: string | null;
  checkedInBy: string | null;
}

export function AdminVisitorsClient({ canExport }: { canExport: boolean }) {
  const [items, setItems] = useState<VisitorItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [visitDate, setVisitDate] = useState("");
  const [checkedIn, setCheckedIn] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const loadVisitors = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ page: String(page) });
      if (search.trim()) qs.set("search", search.trim());
      if (visitDate) qs.set("visitDate", visitDate);
      if (checkedIn) qs.set("checkedIn", checkedIn);

      const res = await fetch(`/api/admin/visitors?${qs.toString()}`);
      const data = (await res.json()) as {
        items?: VisitorItem[];
        pagination?: { total: number; totalPages: number };
      };
      setItems(data.items ?? []);
      setTotal(data.pagination?.total ?? 0);
      setTotalPages(data.pagination?.totalPages ?? 1);
    } finally {
      setLoading(false);
    }
  }, [page, search, visitDate, checkedIn]);

  useEffect(() => {
    void loadVisitors();
  }, [loadVisitors]);

  const exportUrl = (() => {
    const qs = new URLSearchParams({ format: "csv" });
    if (search.trim()) qs.set("search", search.trim());
    if (visitDate) qs.set("visitDate", visitDate);
    if (checkedIn) qs.set("checkedIn", checkedIn);
    return `/api/admin/visitors?${qs.toString()}`;
  })();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#0F172A] p-4">
        <div className="grid flex-1 gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search className="absolute top-3 left-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search Name, College, Ticket ID..."
              className="w-full rounded-lg border border-slate-700 bg-[#0B1220] py-2 pr-3 pl-9 text-sm text-white focus:border-[#D6AD60] focus:outline-none"
            />
          </div>

          <select
            value={visitDate}
            onChange={(e) => {
              setVisitDate(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-700 bg-[#0B1220] px-3 py-2 text-sm text-white"
          >
            <option value="">All Tech Gallery Dates</option>
            <option value="2027-01-21">21 January 2027</option>
            <option value="2027-01-22">22 January 2027</option>
          </select>

          <select
            value={checkedIn}
            onChange={(e) => {
              setCheckedIn(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-700 bg-[#0B1220] px-3 py-2 text-sm text-white"
          >
            <option value="">All Check-In Statuses</option>
            <option value="yes">Checked In</option>
            <option value="no">Not Yet Checked In</option>
          </select>
        </div>

        {canExport && (
          <a
            href={exportUrl}
            className="inline-flex items-center gap-2 rounded-lg bg-[#D6AD60] px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-[#E4B83F]"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </a>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0F172A]">
        <div className="thin-scrollbar overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 bg-[#0B1220] text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3">Ticket ID</th>
                <th className="px-4 py-3">Visitor Name & Contact</th>
                <th className="px-4 py-3">College & Program</th>
                <th className="px-4 py-3">Visit Date</th>
                <th className="px-4 py-3">Check-In Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-400">
                    Loading visitor tickets...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-400">
                    No matching visitor tickets found.
                  </td>
                </tr>
              ) : (
                items.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-800/35">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-[#D6AD60]">
                      {v.ticketNumber}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-white">{v.fullName}</p>
                      <p className="text-xs text-slate-400">
                        {v.email} • {v.whatsappNumber}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-slate-200">{v.collegeName}</p>
                      <p className="text-xs text-slate-400">
                        {v.courseDepartment} • {v.semesterYear}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-200">
                      {v.visitDate === "2027-01-21"
                        ? "21 January 2027"
                        : "22 January 2027"}
                    </td>
                    <td className="px-4 py-3">
                      {v.status === "CHECKED_IN" ? (
                        <div>
                          <span className="inline-block rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                            CHECKED IN
                          </span>
                          {v.checkedInAt && (
                            <p className="mt-1 text-[11px] text-slate-400">
                              {new Date(v.checkedInAt).toLocaleString()}
                            </p>
                          )}
                        </div>
                      ) : (
                        <span className="inline-block rounded-full bg-slate-700/60 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300">
                          {v.status}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-slate-800 px-4 py-3 text-xs text-slate-400">
          <span>
            Showing {items.length} of {total} tickets (Page {page} of{" "}
            {totalPages})
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded border border-slate-700 px-3 py-1 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded border border-slate-700 px-3 py-1 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
