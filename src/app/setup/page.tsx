import Link from "next/link";
import { ShieldCheck, Sparkles } from "lucide-react";

export default function SetupPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#09090c] px-5 text-white">
      <section className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#111116] p-8">
        <span className="flex size-11 items-center justify-center rounded-xl bg-violet-300/10 text-violet-200"><ShieldCheck size={21} /></span>
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">One-time setup</p>
        <h1 className="mt-3 text-2xl font-semibold">Connect Lucy to its secure backend.</h1>
        <p className="mt-3 text-sm leading-6 text-zinc-500">The Neon Auth service is provisioned. Add the server environment variables before enabling account access.</p>
        <div className="mt-6 rounded-xl border border-white/[0.07] bg-[#09090c] p-4 font-mono text-xs leading-7 text-zinc-400">
          NEON_AUTH_BASE_URL<br />
          NEON_AUTH_COOKIE_SECRET<br />
          DATABASE_URL<br />
          DATABASE_URL_UNPOOLED
        </div>
        <p className="mt-5 text-xs leading-5 text-zinc-600">Generate the cookie secret locally with <code className="text-zinc-400">openssl rand -base64 32</code>. Never commit it or paste it into a public file.</p>
        <Link href="/" className="mt-7 inline-flex items-center gap-2 text-xs font-semibold text-violet-300 hover:text-violet-200"><Sparkles size={14} /> Back to Lucy AI</Link>
      </section>
    </main>
  );
}
