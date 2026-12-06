import { ResetPasswordForm } from "@/components/reset-password-form";

export default async function ResetPasswordPage({searchParams}:{searchParams:Promise<{[key:string]:string|string[]|undefined}>}){
  const params=await searchParams;
  const value=params.email;
  const email=Array.isArray(value)?value[0]||"":value||"";
  return <ResetPasswordForm initialEmail={email}/>;
}
