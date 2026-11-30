export default function PublicLoading() {
  return (
    <div className="min-h-screen bg-[#0B192C] text-[#E8EDF4]">
      <div className="h-16 border-b border-[#D6AD60]/20 bg-[#0A1628]/90 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between">
          <div className="h-8 w-40 animate-pulse rounded-lg bg-white/10" />
          <div className="hidden gap-4 lg:flex">
            <div className="h-4 w-16 animate-pulse rounded bg-white/10" />
            <div className="h-4 w-16 animate-pulse rounded bg-white/10" />
            <div className="h-4 w-20 animate-pulse rounded bg-white/10" />
            <div className="h-4 w-20 animate-pulse rounded bg-white/10" />
          </div>
          <div className="h-8 w-28 animate-pulse rounded-lg bg-[#D6AD60]/20" />
        </div>
      </div>

      <main className="mx-auto max-w-4xl px-4 pt-24 pb-16 sm:px-6 sm:pt-28">
        <div className="mx-auto mb-8 flex max-w-xl flex-col items-center gap-3">
          <div className="h-3 w-48 animate-pulse rounded bg-[#D6AD60]/25" />
          <div className="h-9 w-72 animate-pulse rounded-lg bg-white/10 sm:w-96" />
          <div className="h-4 w-full max-w-md animate-pulse rounded bg-white/10" />
        </div>
        <div className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-6">
          <div className="h-6 w-48 animate-pulse rounded bg-white/10" />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="h-11 animate-pulse rounded-lg bg-white/10" />
            <div className="h-11 animate-pulse rounded-lg bg-white/10" />
            <div className="h-11 animate-pulse rounded-lg bg-white/10" />
            <div className="h-11 animate-pulse rounded-lg bg-white/10" />
          </div>
          <div className="h-11 w-44 animate-pulse rounded-lg bg-[#D6AD60]/25" />
        </div>
      </main>
    </div>
  );
}
