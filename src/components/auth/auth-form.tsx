"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, LoaderCircle, Sparkles } from "lucide-react";
import { authClient } from "@/lib/auth/client";

type AuthFormProps = {
  mode: "sign-in" | "sign-up" | "verify";
};

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const isSignUp = mode === "sign-up";
  const isVerify = mode === "verify";

  useEffect(() => {
    if (isVerify) {
      const requestedEmail = new URLSearchParams(window.location.search).get("email");
      if (requestedEmail) setEmail(requestedEmail);
    }
  }, [isVerify]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setPending(true);
    try {
      if (isVerify) {
        const result = await authClient.emailOtp.verifyEmail({ email: email.trim(), otp: otp.trim() });
        if (result.error) {
          setError(result.error.message || "That verification code is invalid or expired.");
        } else {
          router.replace("/dashboard");
          router.refresh();
        }
      } else if (isSignUp) {
        const result = await authClient.signUp.email({ name: name.trim(), email: email.trim(), password });
        if (result.error) {
          setError(result.error.message || "We couldn't create your account.");
        } else {
          router.push(`/auth/verify-email?email=${encodeURIComponent(email.trim())}`);
        }
      } else {
        const result = await authClient.signIn.email({ email: email.trim(), password });
        if (result.error) {
          setError(result.error.message || "Email or password is incorrect.");
        } else {
          router.replace("/dashboard");
          router.refresh();
        }
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#09090c] px-5 py-12 text-white">
      <div className="w-full max-w-md">
        <Link href="/" className="mx-auto mb-8 flex w-fit items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-violet-400/15 text-violet-200"><Sparkles size={19} /></span>
          <span className="text-lg font-semibold tracking-tight">Lucy AI</span>
        </Link>
        <div className="rounded-2xl border border-white/[0.08] bg-[#111116] p-7 shadow-2xl shadow-black/30 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">{isVerify ? "Email verification" : isSignUp ? "Create your workspace" : "Welcome back"}</p>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight">{isVerify ? "One last step." : isSignUp ? "Build something brilliant." : "Sign in to Lucy."}</h1>
          <p className="mt-2 text-sm leading-6 text-zinc-500">{isVerify ? "Enter the one-time code we sent to your email address." : isSignUp ? "Create your account and meet your AI workforce." : "Your ideas and your AI team are waiting."}</p>
          <form onSubmit={submit} className="mt-7 space-y-4">
            {isSignUp && <label className="block space-y-2"><span className="text-xs font-medium text-zinc-300">Full name</span><input required autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} className="w-full rounded-xl border border-white/10 bg-[#09090c] px-4 py-3 text-sm outline-none transition focus:border-violet-300/40" placeholder="Your name" /></label>}
            <label className="block space-y-2"><span className="text-xs font-medium text-zinc-300">Email address</span><input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded-xl border border-white/10 bg-[#09090c] px-4 py-3 text-sm outline-none transition focus:border-violet-300/40" placeholder="you@example.com" /></label>
            {!isVerify ? <label className="block space-y-2"><span className="text-xs font-medium text-zinc-300">Password</span><input required type="password" minLength={8} autoComplete={isSignUp ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-xl border border-white/10 bg-[#09090c] px-4 py-3 text-sm outline-none transition focus:border-violet-300/40" placeholder="At least 8 characters" /></label> : <label className="block space-y-2"><span className="text-xs font-medium text-zinc-300">Verification code</span><input required inputMode="numeric" autoComplete="one-time-code" maxLength={8} value={otp} onChange={(event) => setOtp(event.target.value)} className="w-full rounded-xl border border-white/10 bg-[#09090c] px-4 py-3 text-sm tracking-[0.3em] outline-none transition focus:border-violet-300/40" placeholder="Enter code" /></label>}
            {error && <p role="alert" className="rounded-lg border border-red-400/20 bg-red-400/[0.06] p-3 text-xs text-red-300">{error}</p>}
            {message && <p role="status" className="rounded-lg border border-emerald-400/20 bg-emerald-400/[0.06] p-3 text-xs leading-5 text-emerald-200">{message}</p>}
            <button type="submit" disabled={pending} className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-300 px-4 py-3 text-sm font-semibold text-[#171020] transition hover:bg-violet-200 disabled:cursor-not-allowed disabled:opacity-60">{pending && <LoaderCircle size={16} className="animate-spin" />}{isVerify ? "Verify email" : isSignUp ? "Create account" : "Sign in"}{!pending && <ArrowRight size={16} />}</button>
          </form>
          <p className="mt-6 text-center text-xs text-zinc-500">{isVerify ? "Already verified?" : isSignUp ? "Already have an account?" : "New to Lucy?"} <Link href={isVerify || isSignUp ? "/auth/sign-in" : "/auth/sign-up"} className="font-semibold text-violet-300 hover:text-violet-200">{isVerify || isSignUp ? "Sign in" : "Create an account"}</Link></p>
        </div>
        <p className="mt-5 text-center text-[10px] text-zinc-700">By continuing, you agree to use Lucy responsibly and keep your account secure.</p>
      </div>
    </main>
  );
}
