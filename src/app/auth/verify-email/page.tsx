import { AuthForm } from "@/components/auth/auth-form";

export default async function VerifyEmailPage({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const { email = "" } = await searchParams;
  return <AuthForm mode="verify" initialEmail={email} />;
}
