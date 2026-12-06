"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, Mail, Sparkles } from "lucide-react";
import { authClient } from "@/lib/auth/client";

export default function SignInPage() {
  const router = useRouter();
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [showPassword,setShowPassword] = useState(false);
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState("");

  async function submit(event:React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const result = await authClient.signIn.email({email,password});
      if (result.error) setError(result.error.message || "Could not sign in. Check your details and try again.");
      else { router.replace("/dashboard"); router.refresh(); }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
    setLoading(false);
  }

  async function googleSignIn() {
    setLoading(true);
    setError("");
    try {
      const result = await authClient.signIn.social({provider:"google",callbackURL:"/dashboard"});
      if (result.error) setError(result.error.message || "Google sign-in could not start.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in could not start.");
    }
    setLoading(false);
  }

  return <main className="flex min-h-screen items-center justify-center bg-[#09090c] px-5 py-12 text-white"><div className="fixed inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(124,58,237,0.18),transparent_48%)]"/><div className="relative w-full max-w-md"><Link href="/" className="mb-8 inline-flex items-center gap-2 text-xs text-zinc-500 hover:text-white"><ArrowLeft size={14}/> Back to Lucy</Link><div className="rounded-3xl border border-white/[0.09] bg-[#111116]/95 p-7 shadow-2xl shadow-black/40 sm:p-9"><div className="mb-8 text-center"><span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-violet-400/15 text-violet-200"><Sparkles size={23}/></span><h1 className="mt-5 text-2xl font-semibold tracking-tight">Welcome back</h1><p className="mt-2 text-sm text-zinc-500">Sign in to continue to your Lucy workspace.</p></div>
    {error&&<p role="alert" className="mb-4 rounded-xl border border-red-400/20 bg-red-400/5 px-3 py-2.5 text-xs leading-5 text-red-200">{error}</p>}
    <form onSubmit={submit} className="space-y-4"><label className="block"><span className="mb-2 block text-xs font-medium text-zinc-400">Email address</span><span className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 px-3"><Mail size={16} className="text-zinc-600"/><input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-zinc-700"/></span></label><label className="block"><span className="mb-2 block text-xs font-medium text-zinc-400">Password</span><span className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 px-3"><LockKeyhole size={16} className="text-zinc-600"/><input required type={showPassword?"text":"password"} autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Your password" className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-zinc-700"/><button type="button" onClick={()=>setShowPassword(!showPassword)} className="text-zinc-600 hover:text-zinc-300" aria-label="Toggle password visibility">{showPassword?<EyeOff size={16}/>:<Eye size={16}/>}</button></span></label><div className="flex justify-end"><Link href="/auth/forgot-password" className="text-xs text-violet-300 hover:text-violet-200">Forgot password?</Link></div><button disabled={loading} className="w-full rounded-xl bg-violet-300 py-3 text-sm font-semibold text-[#171020] transition hover:bg-violet-200 disabled:opacity-50">{loading?"Signing in...":"Sign in"}</button></form>
    <div className="my-6 flex items-center gap-3"><span className="h-px flex-1 bg-white/[0.08]"/><span className="text-[10px] uppercase tracking-[0.16em] text-zinc-600">or continue with</span><span className="h-px flex-1 bg-white/[0.08]"/></div><button disabled={loading} onClick={googleSignIn} className="w-full rounded-xl border border-white/10 py-3 text-sm font-medium text-zinc-300 transition hover:bg-white/[0.04] disabled:opacity-50">Continue with Google</button><p className="mt-7 text-center text-xs text-zinc-500">New to Lucy? <Link href="/auth/sign-up" className="font-medium text-violet-300 hover:text-violet-200">Create an account</Link></p></div><p className="mt-6 text-center text-[10px] text-zinc-700">Your workspace is protected with Neon Managed Auth.</p></div></main>;
}
