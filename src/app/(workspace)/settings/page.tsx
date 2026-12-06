import { getAppContext } from "@/lib/workspace";
import { SettingsForm } from "@/components/settings-form";

export default async function SettingsPage(){
  const context=await getAppContext();
  if(!context)return null;
  return <SettingsForm user={context.user} workspace={context.workspace}/>;
}
