# Frontend Architecture & Engineering Guidelines

The frontend application is constructed with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **Tailwind CSS v4**, paired with **`motion`** for tactile micro-interactions and `next/image` studio media pipelines.

---

## Directory Navigation

```
docs/frontend/
├── README.md                          # You are here: Frontend Architecture Overview
├── design-patterns.md                 # Master Directive: European Minimalist Luxury & Product-First UI
└── work-patterns.md                   # Core Engineering: Max 120 LOC, Server Components, Media & Motion
```

---

## The 5 Foundational Frontend Principles

1. **Max ~120 Lines Per File:** No component, hook, or utility may become a monolithic blob. If a file grows past ~120 lines, decompose it into focused sub-components, motion primitives, or custom hooks.
2. **The "Orchestrator" Page Pattern (Pure Server Components):**
   * All `page.tsx` files **must be pure Server Components (NO `'use client'`)**.
   * Every `page.tsx` exports typed SEO `metadata: Metadata = { title, description }`.
   * Serves as an executive summary / table of contents that can be understood in 15 seconds.
3. **Interactive State & Tactile Motion Belong in Client Component Leaves:**
   * Any interactivity (`useState`, `onClick`, `useForm`, `useMutation`, motion drawers, MOQ sliders, image zoom) must be encapsulated in a dedicated Client Component leaf (`'use client'`) inside `features/<domain>/components/`.
4. **Strict Layer Separation:**
   * `utils/`: Business logic, MOQ tier pricing, VAT/escrow formulas, currency formatters (pure TypeScript).
   * `hooks/`: React state, TanStack queries/mutations, form controllers.
   * `components/`: Visual presentation, studio photography frames, and motion leaves (no direct HTTP calls).
   * `api/`: Pure HTTP functions using the centralized Axios client.
   * `schemas/`: Zod schemas mirroring backend NestJS DTOs.
5. **Image-First European Minimalism:**
   * Lead with studio product photography (`4:5` / `1:1`), generous architectural negative space (`#FAF9F6` Warm Alabaster, `#141413` Obsidian Ink), editorial serif + precision grotesque sans typography (`tabular-nums`), and silky `[0.22, 1, 0.36, 1]` transitions—never wall-of-text cards.
