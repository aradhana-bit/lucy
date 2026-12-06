import { ShieldCheck, UserRound } from "lucide-react";
import { getAppContext } from "@/lib/workspace";

export default async function SettingsPage(){
  const context=await getAppContext();
  if(!context)return null;
  return <div className="mx-auto max-w-3xl space-y-7">
    <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Preferences</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">Settings</h1><p className="mt-2 text-sm text-zinc-500">Your account and workspace information.</p></div>
    <section className="rounded-2xl border border-white/[0.08] bg-[#101014] p-6"><div className="flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-violet-300/10 text-violet-200"><UserRound size={19}/></span><div><h2 className="text-sm font-semibold">Profile</h2><p className="mt-1 text-xs text-zinc-500">Managed by your secure sign-in account.</p></div></div><dl className="mt-6 grid gap-4 sm:grid-cols-2"><div><dt className="text-xs text-zinc-500">Display name</dt><dd className="mt-1 text-sm text-zinc-200">{context.user.name}</dd></div><div><dt className="text-xs text-zinc-500">Email address</dt><dd className="mt-1 text-sm text-zinc-200">{context.user.email}</dd></div><div><dt className="text-xs text-zinc-500">Workspace</dt><dd className="mt-1 text-sm text-zinc-200">{context.workspace.name}</dd></div></dl></section>
    <section className="rounded-2xl border border-white/[0.08] bg-[#101014] p-6"><div className="flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-emerald-300/10 text-emerald-200"><ShieldCheck size={19}/></span><div><h2 className="text-sm font-semibold">Security</h2><p className="mt-1 text-xs text-zinc-500">Authentication is handled by Neon Managed Auth.</p></div></div><p className="mt-5 text-sm leading-6 text-zinc-400">Use the sign-out control in the sidebar when you finish. Your projects and tasks are scoped to your authenticated workspace.</p></section>
  </div>;
}
