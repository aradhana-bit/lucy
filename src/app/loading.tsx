export default function Loading() {
  return (
    <main className="min-h-screen bg-[#0d080b] px-5 py-10 text-white sm:px-8">
      <div className="mx-auto max-w-6xl animate-pulse space-y-8">
        <div className="h-8 w-40 rounded-lg bg-[#641d34]/40" />
        <div className="space-y-3">
          <div className="h-10 w-72 max-w-full rounded-lg bg-white/[0.08]" />
          <div className="h-4 w-96 max-w-full rounded bg-white/[0.05]" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => <div key={index} className="h-32 rounded-2xl border border-white/[0.07] bg-white/[0.025]" />)}
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="h-72 rounded-2xl border border-white/[0.07] bg-white/[0.025]" />
          <div className="h-72 rounded-2xl border border-white/[0.07] bg-white/[0.025]" />
        </div>
      </div>
    </main>
  );
}
