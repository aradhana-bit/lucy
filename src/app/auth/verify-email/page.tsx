import { VerifyEmailForm } from "@/components/verify-email-form";

export default async function VerifyEmailPage({searchParams}:{searchParams:Promise<{[key:string]:string|string[]|undefined}>}){
  const params=await searchParams;
  const value=params.email;
  const email=Array.isArray(value)?value[0]||"":value||"";
  return <VerifyEmailForm initialEmail={email}/>;
}
