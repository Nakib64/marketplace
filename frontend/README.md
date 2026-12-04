# Consumer Web Application (`frontend/`)

Customer-facing Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS v4 application running on port `3000`. It hosts public discovery pages, authenticated buyer/client and talent/supplier dashboards, real-time messaging, contracts/orders, and wallet flows.

---

## Directory Menu

| Folder | What Happens Here | Link |
|---|---|---|
| `app/` | Next.js App Router pages (pure Server Component orchestrators) | [frontend/app/](./app) |
| `features/` | Domain-driven business slices (`api`, `hooks`, `schemas`, `components`) | [frontend/features/README.md](./features/README.md) |
| `components/` | Shared `AppShell`, navigation, providers & reusable UI primitives | [frontend/components/](./components) |
| `lib/` | Axios client with silent refresh, TanStack Query & Socket.io manager | [frontend/lib/](./lib) |
| `public/` | Static assets and brand imagery | [frontend/public/](./public) |
| `stores/` | Global Zustand session & UI state stores | [frontend/stores/](./stores) |
| `types/` | Shared global TypeScript interfaces | [frontend/types/](./types) |

---

## Related Documentation

* **Frontend Architecture & Coding Rules:** [docs/frontend/README.md](../docs/frontend/README.md)
* **European Minimalist Luxury Design System:** [docs/frontend/design-patterns.md](../docs/frontend/design-patterns.md)
* **v2 B2B Frontend UX Plans:** [docs/plans/frontend-ux/README.md](../docs/plans/frontend-ux/README.md)

---

## Quick Start

1. Install dependencies: `npm install`
2. Configure `.env.local`:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000
   NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
   ```
3. Run dev server: `npm run dev` (opens `http://localhost:3000`)
4. Verify types & build: `npx tsc --noEmit` and `npm run build`
