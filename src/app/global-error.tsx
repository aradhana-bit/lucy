"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw, Sparkles } from "lucide-react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Lucy application error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-screen bg-[#0d080b] text-white">
        <main className="flex min-h-screen items-center justify-center px-5">
          <section className="w-full max-w-md rounded-3xl border border-[#8a304b]/25 bg-[#160d12] p-8 text-center shadow-2xl shadow-black/30">
            <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-[#641d34]/30 text-[#f2c1cc]"><AlertTriangle size={22} /></span>
            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#b96b80]">Lucy AI</p>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight">Something interrupted Lucy.</h1>
            <p className="mt-3 text-sm leading-6 text-zinc-400">An unexpected error stopped this page from loading. Your saved workspace data is not intentionally changed.</p>
            {error.digest && <p className="mt-3 text-[11px] text-zinc-600">Error reference: {error.digest}</p>}
            <button onClick={() => reset()} className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#b96b80] px-4 py-2.5 text-sm font-semibold text-[#1b0b12] transition hover:bg-[#d18a9d]"><RefreshCw size={15} /> Try again</button>
            <p className="mt-7 flex items-center justify-center gap-2 text-[10px] text-zinc-600"><Sparkles size={12} /> Your ideas, one workspace.</p>
          </section>
        </main>
      </body>
    </html>
  );
}
