"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Activity, Bot, FolderKanban, LayoutDashboard, LogOut, Menu, MessageSquare, Settings, Sparkles, X, CheckSquare } from "lucide-react";
import { authClient } from "@/lib/auth/client";

const navigation = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/chat", label: "Ask Lucy", icon: MessageSquare },
  { href: "/agents", label: "AI team", icon: Bot },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/tasks", label: "Tasks", icon: CheckSquare },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children, user, workspaceName }: { children: React.ReactNode; user: { name: string; email: string; image: string | null }; workspaceName: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setSigningOut(true);
    await authClient.signOut();
    router.replace("/auth/sign-in");
    router.refresh();
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <Link href="/" className="mb-8 flex items-center gap-3 px-3">
        <span className="flex size-10 items-center justify-center rounded-xl bg-violet-400/15 text-violet-200 ring-1 ring-violet-300/20"><Sparkles size={20} /></span>
        <span className="text-lg font-semibold tracking-tight">Lucy<span className="text-violet-300">.</span></span>
      </Link>
      <div className="mb-7 rounded-xl border border-white/[0.08] bg-white/[0.035] p-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500">Workspace</p>
        <p className="mt-1 truncate text-sm font-medium text-zinc-100">{workspaceName}</p>
      </div>
      <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-600">Workspace menu</p>
      <nav className="space-y-1">
        {navigation.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href + "/"));
          return <Link key={href} href={href} onClick={() => setMobileOpen(false)} className={"flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition " + (active ? "bg-violet-400/10 text-violet-200 ring-1 ring-violet-300/10" : "text-zinc-400 hover:bg-white/[0.045] hover:text-white")}><Icon size={17} />{label}</Link>;
        })}
      </nav>
      <div className="mt-auto rounded-2xl border border-violet-300/10 bg-violet-300/[0.045] p-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-violet-200"><Activity size={14} /> Early access</div>
        <p className="mt-2 text-xs leading-5 text-zinc-500">Lucy is evolving. Some AI capabilities are still being connected.</p>
      </div>
      <div className="mt-4 flex items-center gap-3 border-t border-white/[0.07] pt-4">
        <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-violet-400/15 text-sm font-semibold text-violet-200">{user.image ? <img src={user.image} alt="" className="size-full object-cover" /> : user.name.slice(0, 1).toUpperCase()}</span>
        <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-white">{user.name}</span><span className="block truncate text-[11px] text-zinc-500">{user.email}</span></span>
        <button onClick={signOut} disabled={signingOut} aria-label="Sign out" className="rounded-lg p-2 text-zinc-500 transition hover:bg-white/[0.06] hover:text-white disabled:opacity-50"><LogOut size={16} /></button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#09090c] text-white">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] border-r border-white/[0.07] bg-[#0b0b0f] p-5 lg:block">{sidebar}</aside>
      <div className="lg:pl-[260px]">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-white/[0.07] bg-[#09090c]/90 px-5 backdrop-blur-xl sm:px-8">
          <button onClick={() => setMobileOpen(true)} className="rounded-lg p-2 text-zinc-400 hover:bg-white/[0.06] lg:hidden" aria-label="Open menu"><Menu size={19} /></button>
          <div className="hidden items-center gap-2 text-xs text-zinc-500 sm:flex"><span>Lucy workspace</span><span>/</span><span className="text-zinc-300">{navigation.find(item => item.href === pathname)?.label || "Workspace"}</span></div>
          <span className="ml-auto rounded-full border border-emerald-300/15 bg-emerald-300/[0.06] px-3 py-1 text-[10px] font-medium text-emerald-200">Workspace connected</span>
        </header>
        <main className="mx-auto w-full max-w-[1500px] px-5 py-8 sm:px-8 lg:px-10">{children}</main>
      </div>
      {mobileOpen && <div className="fixed inset-0 z-40 bg-black/70 lg:hidden" onClick={() => setMobileOpen(false)}><div className="h-full w-[290px] border-r border-white/10 bg-[#0b0b0f] p-5" onClick={event => event.stopPropagation()}><div className="mb-4 flex justify-end"><button onClick={() => setMobileOpen(false)} className="rounded-lg p-2 text-zinc-400 hover:bg-white/10" aria-label="Close menu"><X size={18} /></button></div>{sidebar}</div></div>}
    </div>
  );
}
