import Link from "next/link";
import { ArrowRight, ArrowUpRight, Bot, Code2, Layers3, MessageSquareText, ShieldCheck, Sparkles, Workflow } from "lucide-react";

const capabilities = [
  { icon: MessageSquareText, title: "One place to think", description: "A central assistant experience designed to turn rough ideas into clear next steps." },
  { icon: Bot, title: "Specialist AI teammates", description: "A planned team of focused agents for product, research, development, design, and more." },
  { icon: Workflow, title: "Work that stays organized", description: "A unified direction for projects, tasks, conversations, and useful context." },
];

const roles = ["Product", "Research", "Developer", "Designer", "Marketing", "Finance", "Legal", "QA"];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#09090b] text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_15%_0%,rgba(124,58,237,0.18),transparent_38%),radial-gradient(ellipse_at_90%_45%,rgba(168,85,247,0.08),transparent_35%)]" />
      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col px-5 sm:px-8">
        <header className="flex h-[76px] items-center justify-between border-b border-white/10">
          <Link href="/" className="flex items-center gap-3 font-semibold tracking-tight">
            <span className="flex size-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300 ring-1 ring-violet-300/20"><Sparkles size={19} /></span>
            <span className="text-lg">Lucy<span className="text-violet-300">.</span></span>
          </Link>
          <nav className="flex items-center gap-3">
            <a href="https://github.com/aradhana-bit/lucy" target="_blank" rel="noreferrer" className="hidden text-sm text-zinc-400 transition hover:text-white sm:block">GitHub</a>
            <Link href="/auth/sign-in" className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm font-medium text-zinc-200 transition hover:border-violet-300/40 hover:bg-white/[0.04]">Sign in</Link><Link href="/auth/sign-up" className="inline-flex items-center gap-2 rounded-lg bg-violet-300 px-4 py-2 text-sm font-semibold text-[#171020] transition hover:bg-violet-200">Get started <ArrowUpRight size={15} /></Link>
          </nav>
        </header>

        <section className="grid flex-1 items-center gap-14 py-20 lg:grid-cols-[1.08fr_0.92fr] lg:py-28">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1.5 text-xs font-medium text-violet-200"><Sparkles size={14} /> THE AI WORKFORCE, IN ONE WORKSPACE</div>
            <h1 className="max-w-3xl text-5xl font-semibold leading-[1.06] tracking-[-0.045em] sm:text-6xl xl:text-7xl">Make room for the work <span className="bg-gradient-to-r from-violet-300 via-fuchsia-300 to-sky-300 bg-clip-text text-transparent">that matters.</span></h1>
            <p className="mt-7 max-w-xl text-base leading-8 text-zinc-400 sm:text-lg">Lucy is being built to bring an intelligent assistant and a team of specialized AI agents into one thoughtful workspace — from the first idea to the work that follows.</p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/auth/sign-up" className="inline-flex items-center gap-2 rounded-xl bg-violet-300 px-5 py-3 text-sm font-semibold text-[#171020] shadow-lg shadow-violet-950/30 transition hover:bg-violet-200">Create your workspace <ArrowRight size={16} /></Link>
              <a href="https://github.com/aradhana-bit/lucy" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm font-medium text-zinc-300 transition hover:bg-white/[0.05]">Explore the project <Code2 size={16} /></a>
            </div>
            <p className="mt-5 text-xs text-zinc-600">Early development preview · Core AI features are still in progress</p>
          </div>

          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute -inset-8 rounded-full bg-violet-500/10 blur-3xl" />
            <div className="relative rounded-3xl border border-white/10 bg-[#111016]/95 p-5 shadow-2xl shadow-black/40 sm:p-6">
              <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
                <div className="flex items-center gap-3"><span className="flex size-9 items-center justify-center rounded-xl bg-violet-400/15 text-violet-200"><Sparkles size={18} /></span><div><p className="text-sm font-semibold">Lucy workspace</p><p className="text-xs text-zinc-500">A team built around your goals</p></div></div>
                <span className="rounded-full border border-amber-300/20 bg-amber-300/10 px-2.5 py-1 text-[10px] text-amber-200">Concept preview</span>
              </div>
              <div className="py-6">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-zinc-500">Your specialist team</p>
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  {roles.map((role, index) => <div key={role} className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3"><span className={`flex size-8 items-center justify-center rounded-lg text-xs font-semibold ${["bg-sky-400/15 text-sky-300", "bg-violet-400/15 text-violet-300", "bg-emerald-400/15 text-emerald-300", "bg-pink-400/15 text-pink-300"][index % 4]}`}>{role[0]}</span><span className="text-xs font-medium text-zinc-300">{role}</span></div>)}
                </div>
              </div>
              <div className="rounded-2xl border border-violet-300/15 bg-violet-300/[0.06] p-4"><div className="flex items-center gap-2 text-xs font-medium text-violet-200"><Layers3 size={14} /> One connected workspace</div><p className="mt-2 text-sm leading-6 text-zinc-400">Plan projects, organize tasks, and bring the right specialist into the process.</p></div>
            </div>
          </div>
        </section>

        <section className="border-t border-white/[0.08] py-16 sm:py-20">
          <div className="max-w-2xl"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">A clearer way to work</p><h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Everything starts with a good idea.</h2><p className="mt-4 leading-7 text-zinc-400">Lucy’s product direction is built around three simple principles.</p></div>
          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {capabilities.map(({ icon: Icon, title, description }) => <article key={title} className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6 transition hover:border-violet-300/25 hover:bg-white/[0.04]"><span className="flex size-10 items-center justify-center rounded-xl bg-violet-400/10 text-violet-200"><Icon size={19} /></span><h3 className="mt-5 text-base font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-zinc-400">{description}</p></article>)}
          </div>
        </section>

        <section className="mb-14 flex flex-col justify-between gap-6 rounded-3xl border border-violet-300/15 bg-[linear-gradient(110deg,rgba(91,58,145,0.18),rgba(17,16,22,0.9))] p-7 sm:mb-20 sm:flex-row sm:items-center sm:p-10">
          <div className="max-w-xl"><div className="flex items-center gap-2 text-xs font-medium text-violet-200"><ShieldCheck size={15} /> BUILT IN THE OPEN</div><h2 className="mt-3 text-2xl font-semibold tracking-tight">Follow the build as Lucy grows.</h2><p className="mt-2 text-sm leading-6 text-zinc-400">Explore the code, see what is implemented today, and follow the roadmap on GitHub.</p></div>
          <a href="https://github.com/aradhana-bit/lucy" target="_blank" rel="noreferrer" className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-violet-100">View on GitHub <ArrowUpRight size={16} /></a>
        </section>

        <footer className="flex flex-col gap-2 border-t border-white/10 py-6 text-xs text-zinc-600 sm:flex-row sm:items-center sm:justify-between"><span>Lucy AI · The AI Workforce That Builds Your Business</span><span>Early development preview</span></footer>
      </div>
    </main>
  );
}
