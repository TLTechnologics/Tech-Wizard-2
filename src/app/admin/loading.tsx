export default function AdminLoading() {
  return (
    <div className="flex min-h-screen bg-[#0B1220] text-slate-100">
      <aside className="hidden w-64 shrink-0 border-r border-slate-800 bg-[#0F172A] p-4 lg:block">
        <div className="mb-6 flex items-center gap-3 border-b border-slate-800 pb-4">
          <div className="h-9 w-9 animate-pulse rounded-lg bg-slate-800" />
          <div className="space-y-1.5">
            <div className="h-4 w-28 animate-pulse rounded bg-slate-800" />
            <div className="h-3 w-20 animate-pulse rounded bg-slate-800/80" />
          </div>
        </div>
        <div className="space-y-2">
          {Array.from({ length: 7 }).map((_, i) => (
            <div
              key={i}
              className="h-10 w-full animate-pulse rounded-lg bg-slate-800/70"
            />
          ))}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-slate-800 bg-[#0F172A]/80 px-4 sm:px-6">
          <div className="space-y-1.5">
            <div className="h-5 w-48 animate-pulse rounded bg-slate-800" />
            <div className="h-3 w-64 animate-pulse rounded bg-slate-800/70" />
          </div>
          <div className="h-9 w-24 animate-pulse rounded-lg bg-slate-800" />
        </header>

        <main className="flex-1 space-y-5 p-4 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-xl border border-slate-800 bg-[#0F172A]"
              />
            ))}
          </div>
          <div className="h-72 animate-pulse rounded-xl border border-slate-800 bg-[#0F172A]" />
        </main>
      </div>
    </div>
  );
}
