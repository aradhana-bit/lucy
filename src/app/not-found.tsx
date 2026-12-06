import Link from "next/link";
import { ArrowLeft, SearchX, Sparkles } from "lucide-react";

export default function NotFound(){
  return <main className="flex min-h-screen items-center justify-center bg-[#09090c] px-5 text-white"><div className="max-w-md text-center"><span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-violet-300/10 text-violet-200"><SearchX size={22}/></span><p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">404 · Page not found</p><h1 className="mt-3 text-3xl font-semibold tracking-tight">This page isn&apos;t in the workspace.</h1><p className="mt-3 text-sm leading-6 text-zinc-500">The link may be outdated, or the page may have moved.</p><Link href="/" className="mt-7 inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-zinc-200 hover:bg-white/[0.05]"><ArrowLeft size={15}/> Back to Lucy</Link><p className="mt-8 flex items-center justify-center gap-2 text-[10px] text-zinc-700"><Sparkles size={12}/> Lucy AI</p></div></main>;
}
