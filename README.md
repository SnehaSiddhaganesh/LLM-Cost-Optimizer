# LLM Cost Optimizer

A full-stack web app that helps teams understand, compare and reduce their LLM API spend.

> **Status:** project foundation. Tooling, structure and a health-check API are in place; product features are built on top of this.

## Tech stack

| Layer    | Technology                                                  |
| -------- | ----------------------------------------------------------- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, Recharts       |
| Backend  | Node.js, Express 5, TypeScript, Zod (env validation)        |
| Data     | Supabase (Postgres)                                         |
| AI       | Google Gemini API (`@google/genai`)                         |
| Quality  | Vitest, Testing Library, Supertest, ESLint, Prettier        |

## Project structure

```
llm-cost-optimizer/
├── frontend/                 # React + Vite SPA
│   └── src/
│       ├── components/
│       │   ├── ui/           # Reusable primitives (Card, Badge, ...)
│       │   └── layout/       # App shell, navigation
│       ├── features/         # Feature modules (components + hooks per domain)
│       ├── hooks/            # Shared React hooks
│       ├── lib/              # Third-party client setup (env, supabase)
│       ├── pages/            # Route-level components
│       ├── services/         # API calls to the backend
│       ├── types/            # Shared TypeScript types
│       ├── utils/            # Pure helpers (formatting, calculations)
│       └── test/             # Test setup
├── backend/                  # Express + TypeScript API
│   ├── src/
│   │   ├── config/           # Validated environment config
│   │   ├── controllers/      # Request/response handling
│   │   ├── routes/           # Route definitions
│   │   ├── middleware/       # Error handling, validation, auth
│   │   ├── services/         # Business logic (cost calc, Gemini, ...)
│   │   ├── lib/              # Supabase and Gemini client factories
│   │   ├── types/            # Shared types
│   │   ├── utils/            # Helpers (AppError, ...)
│   │   ├── app.ts            # Express app factory (testable)
│   │   └── server.ts         # HTTP entry point
│   └── tests/                # API tests
└── package.json              # Root scripts to run both apps
```

## Prerequisites

- Node.js 20+ (developed on 22)
- npm 10+
- A [Supabase](https://supabase.com) project (optional for now)
- A [Gemini API key](https://aistudio.google.com/apikey) (optional for now)

## Getting started

```bash
# 1. Install everything (root + frontend + backend)
npm run install:all

# 2. Create env files from the templates
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
# then fill in your Supabase and Gemini values

# 3. Start both apps
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:4000
- Health check: http://localhost:4000/api/health (also available via the frontend proxy at `/api/health`)

The home page shows a live "Backend API: Connected" badge when everything is wired up.

## Environment variables

**`backend/.env`**

| Variable                    | Description                                          | Default                 |
| --------------------------- | ---------------------------------------------------- | ----------------------- |
| `PORT`                      | API port                                             | `4000`                  |
| `CORS_ORIGIN`               | Comma-separated allowed origins                      | `http://localhost:5173` |
| `SUPABASE_URL`              | Supabase project URL                                 | -                       |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (**server only**)          | -                       |
| `GEMINI_API_KEY`            | Gemini API key (**server only**)                     | -                       |
| `GEMINI_MODEL`              | Gemini model name                                    | `gemini-2.5-flash`      |

**`frontend/.env`**

| Variable                 | Description                                              |
| ------------------------ | -------------------------------------------------------- |
| `VITE_SUPABASE_URL`      | Supabase project URL                                     |
| `VITE_SUPABASE_ANON_KEY` | Supabase **anon** key (safe for browsers)                |
| `VITE_API_URL`           | Backend base URL. Leave empty in dev to use the proxy.   |

> Never commit `.env` files. Secrets (service role key, Gemini key) must only live in the backend.

## Scripts

Run from the repository root (each also works inside `frontend/` or `backend/`):

| Command                | What it does                           |
| ---------------------- | -------------------------------------- |
| `npm run dev`          | Start API and web app together         |
| `npm run build`        | Production build of both apps          |
| `npm run lint`         | ESLint on both apps                    |
| `npm run format`       | Prettier write on both apps            |
| `npm run typecheck`    | TypeScript type check on both apps     |
| `npm test`             | Run Vitest on both apps                |

## API

### `GET /api/health`

```json
{
  "status": "ok",
  "service": "llm-cost-optimizer-api",
  "version": "1.0.0",
  "uptime": 42,
  "timestamp": "2026-12-18T10:00:00.000Z"
}
```

## Conventions

- **Path alias:** the frontend uses `@/` for `src/`.
- **ESM:** both packages are ES modules; backend relative imports use the `.js` extension (required by NodeNext).
- **Layering (backend):** routes -> controllers -> services -> lib. Controllers stay thin; business logic lives in services.
- **Errors:** throw `AppError(message, status)`; the central error handler formats the JSON response.
- **Commits:** use [Conventional Commits](https://www.conventionalcommits.org) (`feat:`, `fix:`, `chore:`).
