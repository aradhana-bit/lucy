import { ArrowUpRight, Bot, BriefcaseBusiness, Code2, Compass, Palette, Scale, Search, ShieldCheck, Sparkles, TrendingUp, Wallet } from "lucide-react";
import Link from "next/link";
import { getAgentProfiles } from "@/lib/agents";

const icons = [Sparkles, BriefcaseBusiness, Search, Code2, Palette, TrendingUp, Wallet, Scale, ShieldCheck];
const tones = ["border-violet-300/20 bg-violet-300/10 text-violet-200", "border-sky-300/20 bg-sky-300/10 text-sky-200", "border-violet-300/20 bg-violet-300/10 text-violet-200", "border-emerald-300/20 bg-emerald-300/10 text-emerald-200", "border-pink-300/20 bg-pink-300/10 text-pink-200", "border-orange-300/20 bg-orange-300/10 text-orange-200", "border-amber-300/20 bg-amber-300/10 text-amber-200", "border-indigo-300/20 bg-indigo-300/10 text-indigo-200", "border-teal-300/20 bg-teal-300/10 text-teal-200"];

export default function AgentsPage() {
  const agents = getAgentProfiles();
  return (
    <main className="min-h-screen bg-[#09090c] text-white">
      <header className="flex h-[72px] items-center justify-between border-b border-white/[0.07] px-5 sm:px-8">
        <Link href="/dashboard" className="flex items-center gap-3 text-sm text-zinc-400 transition hover:text-white"><span className="flex size-9 items-center justify-center rounded-xl bg-violet-400/15 text-violet-200"><Sparkles size={18} /></span><span className="font-semibold text-white">Lucy AI</span><span>/</span>My agents</Link>
        <Link href="/ask" className="inline-flex items-center gap-2 rounded-xl bg-violet-300 px-4 py-2.5 text-xs font-semibold text-[#171020] transition hover:bg-violet-200">Ask Lucy <ArrowUpRight size={14} /></Link>
      </header>
      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">Your specialist team</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">A different mind for every challenge.</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-500">Choose a specialist to focus the conversation. Lucy remains your central coordinator, bringing the right perspective to each task.</p>
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {agents.map((agent, index) => {
            const Icon = icons[index] ?? Bot;
            return (
              <article key={agent.id} className="flex min-h-56 flex-col rounded-2xl border border-white/[0.08] bg-[#111116] p-5 transition hover:-translate-y-0.5 hover:border-violet-300/20">
                <div className="flex items-start justify-between"><span className={`flex size-11 items-center justify-center rounded-xl border ${tones[index]}`}><Icon size={20} /></span><span className="rounded-full border border-emerald-300/15 bg-emerald-300/[0.06] px-2.5 py-1 text-[10px] text-emerald-300">Profile ready</span></div>
                <h2 className="mt-5 text-lg font-semibold">{agent.name}</h2>
                <p className="mt-1 text-xs font-medium text-violet-300">{agent.specialty}</p>
                <p className="mt-3 flex-1 text-sm leading-6 text-zinc-500">{agent.description}</p>
                <Link href={`/ask?agent=${agent.id}`} className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-zinc-200 transition hover:text-violet-200">Start with {agent.name} <ArrowUpRight size={14} /></Link>
              </article>
            );
          })}
        </div>
        <p className="mt-8 rounded-xl border border-amber-300/10 bg-amber-300/[0.04] p-4 text-xs leading-5 text-amber-100/60">These are specialist instruction profiles. Tool access, autonomous execution, and shared task handoffs will be added in the orchestration and execution phases.</p>
      </section>
    </main>
  );
}
