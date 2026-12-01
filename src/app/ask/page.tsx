import { AskLucyClient } from "./chat-client";

const allowedAgents = ["lucy", "product", "research", "developer", "designer", "marketing", "finance", "legal", "qa"];

export default async function AskLucyPage({ searchParams }: { searchParams: Promise<{ agent?: string; conversationId?: string }> }) {
  const { agent, conversationId } = await searchParams;
  const initialAgentId = agent && allowedAgents.includes(agent) ? agent : "lucy";
  return <AskLucyClient initialAgentId={initialAgentId} initialConversationId={conversationId ?? null} />;
}
