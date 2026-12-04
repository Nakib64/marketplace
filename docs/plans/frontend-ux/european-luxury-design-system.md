# Feature Plan: European Minimalist Luxury Design System

## 1. Feature Goal
Replace the legacy Upwork-green (`#14a800`) and text-heavy styling in `frontend/app/globals.css` and `frontend/app/layout.tsx` with a **clean, architectural European minimal luxury visual language**.

---

## 2. Baseline vs. Target Behavior
* **Current v1:** `#14a800` / `#13544e` green theme, `.upwork-card` borders, single `Montserrat` font, text-box-heavy components.
* **Target v2 (see [`design-patterns.md`](../../frontend/design-patterns.md)):**
  * **60-30-10 Warm Architectural Palette:** Warm Alabaster (`#FAF9F6`), Studio Paper (`#F4F3EF`) for product backdrops, Structural Stone (`#EAE7E0`), `1px` hairlines (`rgba(20, 20, 19, 0.08)`), **Obsidian Ink (`#141413`)** CTAs, **Alpine Forest (`#1B3B32`)** escrow/KYB trust badges, and **Burnished Bronze (`#8B6B43`)** tier highlights.
  * **Typography Pairing:** `Cormorant Garamond` / `Instrument Serif` display headlines (`tracking-[-0.03em]`, normal/medium weight) + `Plus Jakarta Sans` / `Inter` specs & `tabular-nums` ledgers.
  * **Zero Text-Wall Cards:** Browse grids cap at 4 scannable data points (`Photo`, `Title/Material`, `৳ Price · MOQ`, `Verified Badge`).

---

## 3. Implementation Surface
* `frontend/app/globals.css` (`@theme` CSS variables, remove `.upwork-card`)
* `frontend/app/layout.tsx` (dual `next/font/google` loading, updated B2B metadata & JSON-LD)
* `frontend/components/ui/` (`Button.tsx`, `Badge.tsx`, `Card.tsx`, `Input.tsx`, `SpecTable.tsx`, `ImageFrame.tsx`)

---

## 4. Acceptance Criteria
* [ ] Zero `#14a800` or Upwork utility classes remain in `frontend/`.
* [ ] All financial columns, prices, and MOQ steps render with `tabular-nums`.
* [ ] All pages maintain `<120 LOC` pure Server Component `page.tsx` orchestrators.
