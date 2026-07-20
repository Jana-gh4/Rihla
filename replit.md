# Rihla — AI Travel Companion for Riyadh

An AI-powered travel companion that generates personalized Riyadh itineraries through conversational onboarding.

## Architecture

**Monorepo (pnpm workspaces)**

| Package | Path | Purpose |
|---|---|---|
| `@workspace/rihla` | `artifacts/rihla` | React + Vite frontend |
| `@workspace/api-server` | `artifacts/api-server` | Express API |
| `@workspace/db` | `lib/db` | Drizzle ORM + PostgreSQL |
| `@workspace/api-spec` | `lib/api-spec` | OpenAPI spec + codegen |
| `@workspace/api-client-react` | `lib/api-client-react` | Generated React Query hooks |
| `@workspace/api-zod` | `lib/api-zod` | Generated Zod schemas |
| `@workspace/integrations-openai-ai-server` | `lib/integrations-openai-ai-server` | OpenAI SDK (server) |
| `@workspace/replit-auth-web` | `lib/replit-auth-web` | useAuth() hook |

## Key Technologies

- **Auth**: Replit Auth (OIDC/PKCE via openid-client)
- **Database**: Replit PostgreSQL + Drizzle ORM
- **AI**: Replit AI Integrations proxy → OpenAI (env: `AI_INTEGRATIONS_OPENAI_BASE_URL`, `AI_INTEGRATIONS_OPENAI_API_KEY`)
- **Maps**: React-Leaflet + OpenStreetMap (no API key needed)
- **Frontend**: React + Vite, Wouter routing, Tailwind, shadcn/ui, Framer Motion, i18next (AR/EN + RTL)
- **State**: Zustand + React Query

## Workflows

- `artifacts/api-server: API Server` — Express API on `$PORT`
- `artifacts/rihla: web` — Vite dev server on `$PORT`

## API Endpoints

All under `/api`:
- `GET /healthz` — health check
- `GET /login`, `GET /callback`, `GET /logout` — Replit Auth
- `GET /auth/user` — current auth state
- `GET/POST /trips`, `GET/PATCH/DELETE /trips/:id` — saved itineraries
- `POST /plan` — AI itinerary generation (SSE stream)
- `POST /activities/:id/replace` — AI activity replacement (SSE stream)
- `PATCH /activities/:id` — direct activity update
- `GET /explore`, `GET /explore/search` — browse Riyadh places
- `GET/POST /favorites`, `DELETE /favorites/:id` — user favorites
- `GET/PUT /preferences` — user travel preferences
- `GET/POST /openai/conversations`, `POST /openai/conversations/:id/messages` — AI chat (SSE)

## Database Tables

`users`, `sessions` (auth), `conversations`, `messages` (AI chat), `places` (seeded Riyadh data), `trips`, `trip_days`, `activities`, `favorites`, `user_preferences`

## Development

```bash
# Install
pnpm install

# Regenerate API client after openapi.yaml changes
pnpm --filter @workspace/api-spec run codegen

# Push DB schema changes
pnpm --filter @workspace/db run push

# Build API server
pnpm --filter @workspace/api-server run build
```

## User Preferences

- Deep emerald green (`--primary`) + warm gold (`--accent`) brand palette
- Arabic/English i18n with full RTL support
- Maps use OpenStreetMap (no API key required); Google Maps can be integrated later if the user provides a key
