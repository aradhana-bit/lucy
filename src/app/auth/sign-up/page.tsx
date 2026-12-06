"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, LockKeyhole, Mail, Sparkles, UserRound } from "lucide-react";
import { authClient } from "@/lib/auth/client";

export default function SignUpPage() {
  const router=useRouter();
  const [name,setName]=useState("");
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");

  async function submit(event:React.FormEvent){
    event.preventDefault();
    setLoading(true);
    setError("");
    try{
      const result=await authClient.signUp.email({name,email,password});
      if(result.error) setError(result.error.message||"Could not create your account.");
      else router.replace("/auth/verify-email?email="+encodeURIComponent(email));
    }catch(err){setError(err instanceof Error?err.message:"Something went wrong.");}
    setLoading(false);
  }

  return <main className="flex min-h-screen items-center justify-center bg-[#09090c] px-5 py-12 text-white"><div className="fixed inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(124,58,237,0.18),transparent_48%)]"/><div className="relative w-full max-w-md"><Link href="/" className="mb-8 inline-flex items-center gap-2 text-xs text-zinc-500 hover:text-white"><ArrowLeft size={14}/> Back to Lucy</Link><div className="rounded-3xl border border-white/[0.09] bg-[#111116]/95 p-7 shadow-2xl shadow-black/40 sm:p-9"><div className="mb-8 text-center"><span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-violet-400/15 text-violet-200"><Sparkles size={23}/></span><h1 className="mt-5 text-2xl font-semibold tracking-tight">Create your workspace</h1><p className="mt-2 text-sm text-zinc-500">Start organizing your ideas with Lucy.</p></div>{error&&<p role="alert" className="mb-4 rounded-xl border border-red-400/20 bg-red-400/5 px-3 py-2.5 text-xs leading-5 text-red-200">{error}</p>}<form onSubmit={submit} className="space-y-4"><label className="block"><span className="mb-2 block text-xs font-medium text-zinc-400">Your name</span><span className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 px-3"><UserRound size={16} className="text-zinc-600"/><input required minLength={2} maxLength={80} value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-zinc-700"/></span></label><label className="block"><span className="mb-2 block text-xs font-medium text-zinc-400">Email address</span><span className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 px-3"><Mail size={16} className="text-zinc-600"/><input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-zinc-700"/></span></label><label className="block"><span className="mb-2 block text-xs font-medium text-zinc-400">Password</span><span className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 px-3"><LockKeyhole size={16} className="text-zinc-600"/><input required type="password" minLength={8} autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters" className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-zinc-700"/></span></label><button disabled={loading} className="w-full rounded-xl bg-violet-300 py-3 text-sm font-semibold text-[#171020] transition hover:bg-violet-200 disabled:opacity-50">{loading?"Creating account...":"Create account"}</button></form><p className="mt-6 text-center text-xs leading-5 text-zinc-600">We will send a verification code to your email address.</p><p className="mt-5 text-center text-xs text-zinc-500">Already have an account? <Link href="/auth/sign-in" className="font-medium text-violet-300 hover:text-violet-200">Sign in</Link></p></div></div></main>;
}
