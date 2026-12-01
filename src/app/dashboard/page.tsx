import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { ensureUserWorkspace } from "@/lib/workspace";
import { SignOutButton } from "@/components/auth/sign-out-button";
import {
  Activity,
  ArrowUpRight,
  Bot,
  Brain,
  CheckCircle2,
  Clock3,
  ChevronDown,
  CircleHelp,
  Command,
  FileText,
  FolderKanban,
  LayoutDashboard,
  MessageSquare,
  MoreHorizontal,
  Plus,
  Search,
  Settings2,
  Sparkles,
  Users2,
  Zap,
} from "lucide-react";

const agents = [
  { name: "Product", role: "Plans and prioritizes", initials: "P", tone: "bg-sky-400/15 text-sky-300", status: "Ready" },
  { name: "Research", role: "Finds clarity and insight", initials: "R", tone: "bg-violet-400/15 text-violet-300", status: "Ready" },
  { name: "Developer", role: "Builds and ships", initials: "D", tone: "bg-emerald-400/15 text-emerald-300", status: "Ready" },
  { name: "Designer", role: "Shapes the experience", initials: "D", tone: "bg-pink-400/15 text-pink-300", status: "Ready" },
  { name: "Marketing", role: "Grows your audience", initials: "M", tone: "bg-orange-400/15 text-orange-300", status: "Ready" },
  { name: "Finance", role: "Tracks the numbers", initials: "F", tone: "bg-amber-400/15 text-amber-300", status: "Ready" },
  { name: "Legal", role: "Flags important risks", initials: "L", tone: "bg-indigo-400/15 text-indigo-300", status: "Ready" },
  { name: "QA", role: "Checks every detail", initials: "Q", tone: "bg-teal-400/15 text-teal-300", status: "Ready" },
];

const tasks = [
  { title: "Map the product launch plan", agent: "Product", time: "Today · 10:42 AM", state: "In review", color: "text-amber-300 bg-amber-300/10" },
  { title: "Research competitor positioning", agent: "Research", time: "Today · 9:18 AM", state: "Completed", color: "text-emerald-300 bg-emerald-300/10" },
  { title: "Review onboarding experience", agent: "Designer", time: "Yesterday · 4:36 PM", state: "Completed", color: "text-emerald-300 bg-emerald-300/10" },
];

function Sidebar({ userName }: { userName: string }) {
  const links = [
    { label: "Overview", icon: LayoutDashboard, active: true },
    { label: "Ask Lucy", icon: MessageSquare },
    { label: "History", icon: Clock3 },
    { label: "My agents", icon: Bot },
    { label: "Memory", icon: Brain },
    { label: "Projects", icon: FolderKanban },
    { label: "Documents", icon: FileText },
  ];

  return (
    <aside className="hidden w-[248px] shrink-0 flex-col border-r border-white/[0.07] bg-[#0b0b0e] px-4 py-5 lg:flex">
      <Link href="/" className="mb-9 flex items-center gap-3 px-2">
        <span className="flex size-9 items-center justify-center rounded-xl bg-violet-400/15 text-violet-200 ring-1 ring-violet-300/20">
          <Sparkles size={19} />
        </span>
        <span className="text-[17px] font-semibold tracking-tight text-white">Lucy<span className="text-violet-300">.</span></span>
      </Link>
      <button className="mb-7 flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3 py-3 text-left">
        <span className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-400 to-fuchsia-500 text-xs font-bold text-white">A</span>
          <span><span className="block text-sm font-medium text-white">My workspace</span><span className="block text-xs text-zinc-500">Personal</span></span>
        </span>
        <ChevronDown size={15} className="text-zinc-500" />
      </button>
      <p className="mb-3 px-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-600">Workspace</p>
      <nav className="space-y-1">
        {links.map(({ label, icon: Icon, active }) => (
          <a key={label} href={label === "Overview" ? "/dashboard" : label === "Ask Lucy" ? "/ask" : label === "History" ? "/history" : label === "My agents" ? "/agents" : label === "Memory" ? "/memory" : label === "Projects" ? "/projects" : label === "Documents" ? "/files" : "#"} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] transition ${active ? "bg-violet-400/10 text-violet-200" : "text-zinc-400 hover:bg-white/[0.04] hover:text-white"}`}>
            <Icon size={17} />{label}
          </a>
        ))}
      </nav>
      <div className="mt-9 flex items-center justify-between px-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-600">Your team</p>
        <button aria-label="Add agent" className="text-zinc-500 hover:text-white"><Plus size={15} /></button>
      </div>
      <div className="mt-3 space-y-1">
        {agents.slice(0, 5).map((agent) => (
          <div key={agent.name} className="flex items-center gap-3 rounded-lg px-3 py-2">
            <span className={`flex size-7 items-center justify-center rounded-lg text-[11px] font-semibold ${agent.tone}`}>{agent.initials}</span>
            <span className="text-[13px] text-zinc-400">{agent.name}</span>
            <span className="ml-auto size-1.5 rounded-full bg-emerald-400" />
          </div>
        ))}
        <p className="px-3 pt-2 text-xs text-zinc-600">+ 3 more agents</p>
      </div>
      <div className="mt-auto space-y-1 border-t border-white/[0.07] pt-4">
        <a href="#" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] text-zinc-500 hover:text-white"><Settings2 size={16} /> Settings</a>
        <a href="#" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] text-zinc-500 hover:text-white"><CircleHelp size={16} /> Help center</a>
        <div className="mt-3 flex items-center gap-3 rounded-xl bg-white/[0.04] p-3">
          <span className="flex size-8 items-center justify-center rounded-full bg-zinc-700 text-xs font-semibold text-white">AA</span>
          <span className="min-w-0"><span className="block truncate text-xs font-medium text-white">{userName}</span><span className="block text-[11px] text-zinc-500">Workspace owner</span></span>
          <MoreHorizontal size={16} className="ml-auto text-zinc-500" />
        </div>
      </div>
    </aside>
  );
}

export default async function DashboardPage() {
  if (!auth) redirect("/setup");
  const { data: session } = await auth.getSession();
  if (!session?.user) redirect("/auth/sign-in");
  if (!process.env.DATABASE_URL) redirect("/setup");
  await ensureUserWorkspace({ id: session.user.id, email: session.user.email, name: session.user.name });
  const userName = session.user.name || session.user.email;

  return (
    <main className="flex min-h-screen bg-[#09090c] text-white">
      <Sidebar userName={userName} />
      <section className="min-w-0 flex-1">
        <header className="flex h-[72px] items-center justify-between border-b border-white/[0.07] px-5 sm:px-8">
          <div className="flex items-center gap-2 text-sm text-zinc-500"><Command size={15} /> <span>Workspace</span><span>/</span><span className="text-zinc-200">Overview</span></div>
          <div className="flex items-center gap-3">
            <button aria-label="Search" className="rounded-lg p-2 text-zinc-500 hover:bg-white/[0.05] hover:text-white"><Search size={17} /></button>
            <button className="hidden rounded-lg border border-white/10 px-3 py-2 text-xs text-zinc-300 sm:block">What&apos;s new</button>
            <SignOutButton />
          </div>
        </header>
        <div className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="mb-2 text-sm text-zinc-500">Tuesday, December 1, 2026</p>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-[34px]">Good evening, {userName} <span>✦</span></h1>
              <p className="mt-2 text-sm text-zinc-500">Your workspace is ready. What should we make happen today?</p>
            </div>
            <button className="inline-flex w-fit items-center gap-2 rounded-xl bg-violet-300 px-4 py-2.5 text-sm font-semibold text-[#171020] shadow-lg shadow-violet-950/30 transition hover:bg-violet-200"><Plus size={16} /> New task</button>
          </div>

          <div className="mt-8 overflow-hidden rounded-2xl border border-violet-300/15 bg-[radial-gradient(ellipse_at_80%_20%,rgba(139,92,246,0.2),transparent_45%),linear-gradient(110deg,#171322,#111018_65%,#12101a)] p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-xl">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-200/15 bg-violet-200/[0.08] px-3 py-1 text-[11px] font-medium text-violet-200"><Sparkles size={13} /> YOUR AI WORKFORCE</div>
                <h2 className="text-2xl font-semibold tracking-tight sm:text-[28px]">Big ideas need a great team.</h2>
                <p className="mt-2 text-sm leading-6 text-zinc-400">Tell Lucy what you want to achieve. She&apos;ll help shape the plan and bring the right specialists into the work.</p>
                <a href="/ask" className="mt-5 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-xs font-semibold text-zinc-950 transition hover:bg-violet-100">Start a conversation <ArrowUpRight size={14} /></a>
              </div>
              <div className="hidden size-36 items-center justify-center rounded-full border border-violet-200/10 bg-violet-200/[0.04] md:flex">
                <div className="flex size-24 items-center justify-center rounded-full border border-violet-200/20 bg-violet-300/10 shadow-[0_0_70px_rgba(167,139,250,0.16)]"><Sparkles size={38} className="text-violet-200" /></div>
              </div>
            </div>
          </div>

          <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: "Active projects", value: "03", note: "Across your workspace", icon: FolderKanban, tint: "text-sky-300 bg-sky-300/10" },
              { label: "Tasks in progress", value: "08", note: "2 need your attention", icon: Activity, tint: "text-violet-300 bg-violet-300/10" },
              { label: "Available agents", value: "08", note: "Your specialist team", icon: Users2, tint: "text-emerald-300 bg-emerald-300/10" },
              { label: "Work completed", value: "24", note: "This month", icon: Zap, tint: "text-amber-300 bg-amber-300/10" },
            ].map(({ label, value, note, icon: Icon, tint }) => (
              <div key={label} className="rounded-xl border border-white/[0.07] bg-[#101014] p-5">
                <div className="flex items-center justify-between"><span className="text-xs text-zinc-500">{label}</span><span className={`flex size-8 items-center justify-center rounded-lg ${tint}`}><Icon size={16} /></span></div>
                <p className="mt-4 text-3xl font-semibold tracking-tight">{value}</p>
                <p className="mt-1 text-[11px] text-zinc-600">{note}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
            <section className="rounded-xl border border-white/[0.07] bg-[#101014] p-5 sm:p-6">
              <div className="flex items-center justify-between"><div><h3 className="text-sm font-semibold">Recent work</h3><p className="mt-1 text-xs text-zinc-600">A snapshot of what&apos;s moving</p></div><button className="text-xs text-violet-300 hover:text-violet-200">View all</button></div>
              <div className="mt-5 divide-y divide-white/[0.06]">
                {tasks.map((task) => (
                  <div key={task.title} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3"><span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.05] text-zinc-400"><CheckCircle2 size={16} /></span><span><span className="block text-sm font-medium text-zinc-200">{task.title}</span><span className="mt-1 block text-xs text-zinc-600">{task.agent} agent · {task.time}</span></span></div>
                    <span className={`w-fit rounded-full px-2.5 py-1 text-[10px] font-medium ${task.color}`}>{task.state}</span>
                  </div>
                ))}
              </div>
            </section>
            <section className="rounded-xl border border-white/[0.07] bg-[#101014] p-5 sm:p-6">
              <div className="flex items-center justify-between"><div><h3 className="text-sm font-semibold">Your AI team</h3><p className="mt-1 text-xs text-zinc-600">Specialists ready to collaborate</p></div><a href="#" className="text-xs text-violet-300 hover:text-violet-200">Meet the team</a></div>
              <div className="mt-5 grid grid-cols-2 gap-2.5">
                {agents.map((agent) => (
                  <div key={agent.name} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                    <div className="flex items-center justify-between"><span className={`flex size-8 items-center justify-center rounded-lg text-xs font-semibold ${agent.tone}`}>{agent.initials}</span><span className="size-1.5 rounded-full bg-emerald-400" /></div>
                    <p className="mt-3 text-xs font-medium text-zinc-200">{agent.name}</p>
                    <p className="mt-1 text-[10px] text-zinc-600">{agent.role}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
          <footer className="mt-8 flex flex-col gap-2 border-t border-white/[0.06] pt-5 text-[11px] text-zinc-700 sm:flex-row sm:items-center sm:justify-between"><span>Lucy AI · Your AI workforce</span><span>Built for thoughtful work, not busywork.</span></footer>
        </div>
      </section>
    </main>
  );
}
