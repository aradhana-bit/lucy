import { ArrowUpRight, Sparkles } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#09090b] text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,rgba(124,58,237,0.18),transparent_55%)]" />
      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col px-6">
        <header className="flex h-20 items-center justify-between border-b border-white/10">
          <Link href="/" className="flex items-center gap-3 font-semibold tracking-tight">
            <span className="flex size-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
              <Sparkles size={19} />
            </span>
            <span className="text-lg">Lucy AI</span>
          </Link>
          <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-zinc-400">
            Development workspace
          </span>
        </header>
        <section className="flex flex-1 flex-col items-start justify-center py-24">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1.5 text-sm text-violet-200">
            <Sparkles size={14} />
            Your AI workforce starts here
          </div>
          <h1 className="max-w-4xl text-5xl font-semibold leading-[1.08] tracking-tight sm:text-7xl">
            Turn your ideas into
            <span className="block bg-gradient-to-r from-violet-300 via-fuchsia-300 to-sky-300 bg-clip-text text-transparent">
              real work.
            </span>
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-8 text-zinc-400">
            Lucy brings intelligent assistance and specialized AI teammates into one workspace.
            We are building the foundation, one reliable piece at a time.
          </p>
          <div className="mt-10 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-zinc-950">
            Workspace foundation ready
            <ArrowUpRight size={16} />
          </div>
        </section>
        <footer className="border-t border-white/10 py-6 text-sm text-zinc-500">
          Lucy AI · The AI Workforce That Builds Your Business
        </footer>
      </div>
    </main>
  );
}
