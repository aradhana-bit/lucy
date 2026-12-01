import { auth } from "@/lib/auth/server";

function unavailable() {
  return Response.json({ error: "Authentication is not configured on this deployment." }, { status: 503 });
}

export async function GET(request: Request) {
  const handlers = auth?.handler();
  return handlers ? handlers.GET(request) : unavailable();
}

export async function POST(request: Request) {
  const handlers = auth?.handler();
  return handlers ? handlers.POST(request) : unavailable();
}

export async function PUT(request: Request) {
  const handlers = auth?.handler();
  return handlers ? handlers.PUT(request) : unavailable();
}

export async function DELETE(request: Request) {
  const handlers = auth?.handler();
  return handlers ? handlers.DELETE(request) : unavailable();
}

export async function PATCH(request: Request) {
  const handlers = auth?.handler();
  return handlers ? handlers.PATCH(request) : unavailable();
}
