# Lucy AI — Chat Engine

## Implementation

- Chat workspace: `/ask`.
- Streaming endpoint: `POST /api/chat`.
- UI streaming and message state: Vercel AI SDK.
- Model provider: OpenAI through `@ai-sdk/openai`.
- Default model: `gpt-4.1-mini`, overridable with `OPENAI_MODEL`.
- API keys remain server-side. Never expose them through a `NEXT_PUBLIC_` variable.
- Chat history is currently held in the browser session only. Persistent conversations are part of the database integration phase.

## Local configuration

Add these values to `.env.local` after installing dependencies:

```env
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4.1-mini
LUCY_AI_ENABLED=false
```

The endpoint deliberately returns HTTP 503 while `LUCY_AI_ENABLED` is not exactly `true`. Keep it disabled until Phase 4 authentication is implemented and the API route enforces a valid user session. This prevents an unauthenticated public endpoint from consuming a deployed API key.

After authentication and authorization are verified, enable the feature in the deployment environment. Do not commit secrets.

## Request safeguards

- Reject malformed request bodies.
- Require between 1 and 40 messages.
- Limit the latest text message to 12,000 characters.
- Limit generated output to 2,000 tokens.
- Return a no-store streaming response.
- The assistant prompt explicitly prohibits claiming unperformed actions.

These limits are input safeguards, not a substitute for authentication, per-user quotas, abuse monitoring, or provider spend limits.

## Verification checklist

- [ ] Install dependencies with `npm install`.
- [ ] Add a valid OpenAI API key to local environment.
- [ ] Keep `LUCY_AI_ENABLED=false` until auth checks are in place.
- [ ] Verify the route returns 503 while disabled.
- [ ] After auth is complete, test a normal prompt and confirm tokens stream into the UI.
- [ ] Test malformed JSON, empty messages, more than 40 messages, and oversized input.
- [ ] Verify the API key is absent from browser bundles and network responses.
- [ ] Add persistence and per-user rate limits before production.

## Current limitation

The chat UI and streaming integration are committed, but live generation is intentionally gated. It has not been tested against a real OpenAI key or a deployed environment in this phase.
