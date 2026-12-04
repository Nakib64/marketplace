# Architectural Design System: European Minimalist Luxury & Product-First B2B UI

> **Design Shift (v2 — B2B Product Procurement):** This specification replaces both the legacy v1 Upwork-style green UI (`#14a800`) and generic dark glassmorphism concepts. The platform is an **image-led, product-based B2B procurement marketplace** crafted to **clean, minimal European industrial and luxury editorial standards** (inspired by Vitra, Braun/Dieter Rams, Rimowa, Polestar, and Aesop).

---

## 1. Core Experience Principles ("Show, Don't Tell")

The interface must never feel "texty" or dense with explanatory paragraphs. Visitors should immediately understand what the platform does through **high-resolution product photography, tactile motion, clear visual hierarchy, and interactive previews**.

1. **Image-First Discovery:**
   * Every product, category, supplier showroom, and homepage module leads with studio-grade photography on clean warm-stone backgrounds.
   * Browse cards display **at most 4 scannable data points**: Product Image (`4:5` or `1:1`), Product Title + Material/SKU subtitle, `৳ Unit Price · MOQ`, and Verified Supplier badge. Multi-sentence descriptions belong inside detail tabs/drawers—never on grid cards.
2. **Architectural Negative Space:**
   * Luxury reads as space. Use generous section rhythm (`py-20` to `py-28`), wide container gutters (`max-w-[1440px]`), and crisp Swiss grid alignment.
   * Replace heavy boxed borders and loud gradients with hairline rules (`1px solid rgba(20, 20, 19, 0.08)`).
3. **Interactive Visual Workflows:**
   * Replace static "How Escrow Works" text boxes with a **tactile interactive procurement preview**: clickable steps showing live Product Selection -> MOQ Tier Slider -> Escrow Lock -> Delivery & GRN Photo Inspection.
4. **Tactile Smoothness & Silence:**
   * Every hover, drawer transition, tab switch, and quantity slider must feel physically weighted, fluid, and responsive.

---

## 2. Typography & Editorial Hierarchy

Contrast timeless European editorial authority with ultra-clean technical specification typography:

* **Font Pairing (via `next/font/google`):**
  * **Display / Editorial Headlines (`--font-display`):** `Cormorant Garamond` or `Instrument Serif` (Weights 400–500) — used exclusively for hero headlines, section titles, and editorial lookbooks. Never over-bolded (`font-normal` or `font-medium`), with tight tracking (`tracking-[-0.03em]`, `leading-[1.04]`).
  * **UI, Specs & Financial Figures (`--font-sans`):** `Plus Jakarta Sans` or `Inter` — crisp, neutral European grotesque sans for navigation, forms, technical specifications, and `tabular-nums` financial ledgers.
* **Type Scale & Discipline:**
  * **Hero Title:** `clamp(2.75rem, 5vw, 4.75rem)`, serif, `-0.03em` tracking.
  * **Section Title:** `2rem`–`3rem`, serif, `-0.025em` tracking.
  * **Technical Overlines & Metadata Chips:** `10px`–`11px`, uppercase, `tracking-[0.16em]`, medium weight (`MOQ 500 UNITS`, `EXW DHAKA`, `ISO 9001`, `LEAD TIME 7D`).
  * **Financial Numbers & Tables:** Always enforce `font-variant-numeric: tabular-nums` so unit prices, VAT, MOQ tiers, and PO totals align vertically across columns.

---

## 3. Color Chemistry (60-30-10 Warm Architectural System)

Eliminate bright SaaS/Upwork greens (`#14a800`), raw `#000000`, and stark `#FFFFFF` page backgrounds.

* **60% Dominant Canvas (Warm Alabaster & Studio Paper):**
  * `--color-background`: `#FAF9F6` (Warm Alabaster page canvas)
  * `--color-surface`: `#FFFFFF` (Pure elevated cards, modals, quote sheets)
  * `--color-surface-studio`: `#F4F3EF` (Studio product image backdrops so cutouts and photos sit seamlessly)
* **30% Structural Stone & Hairlines:**
  * `--color-surface-stone`: `#EAE7E0` (Subtle hover fills, muted tags, skeleton shimmers)
  * `--color-outline-hairline`: `rgba(20, 20, 19, 0.08)` (Fine architectural dividers)
  * `--color-on-surface-muted`: `#63615B` (Secondary captions, unit labels)
* **10% Obsidian Ink & Heritage Accents:**
  * `--color-primary` (Obsidian Ink): `#141413` — primary CTA fills, active states, crisp high-contrast headings.
  * `--color-accent-forest` (Alpine Forest): `#1B3B32` — Escrow Protection, Verified KYB organization badges, confirmed deliveries.
  * `--color-accent-bronze` (Burnished Bronze): `#8B6B43` — Tier highlights, featured industrial collections, editorial callouts.
  * `--color-error` (Venetian Terracotta): `#A63428` — Validation alerts, rejected GRN quantities, circuit-breaker warnings.

---

## 4. Photography & Media Standards

Because the marketplace is now **product-based**, photography is the primary UI component:

1. **Product Studio Frames:**
   * Aspect ratios: `4:5` (vertical catalog grid) or `1:1` (compact procurement tables & RFQ thumbnails) inside `bg-[#F4F3EF]` frames with subtle `rounded-xl` or sharp `rounded-lg` architectural corners.
   * Zero text overlays cluttering product photos (at most a single restrained `10px` status pill in the top-left corner, e.g., `VERIFIED FACTORY` or `IN STOCK`).
2. **Editorial Category & Supplier Lookbooks:**
   * `16:10` or `3:4` full-bleed photography of materials, manufacturing lines, packaging, and hardware—using subtle dark bottom scrims (`from-black/55 via-black/15 to-transparent`) for crisp white typography.
3. **Inspection & Proof Galleries:**
   * Multi-angle product gallery with smooth crossfade + interactive hover zoom-loupe on product detail pages, and structured photo evidence grids inside Goods Receipt Note (GRN) inspection flows.
4. **Next.js Image Pipeline:**
   * Enforce `next/image` with explicit `sizes`, responsive `aspect-[4/5]` containers, AVIF/WebP delivery, and warm-stone blur placeholders—never unstyled `<img>` tags or raw stock avatars as primary imagery.

---

## 5. Tactile Smoothness & Motion Mechanics ("Touch & Feel")

Use **`motion`** (Framer Motion) paired with unified GPU-composited easing (`[0.22, 1, 0.36, 1]`) and optional inertia smooth scrolling (`lenis`) on marketing/discovery pages:

1. **Image Zoom & Reveal:**
   * Product cards clip their image frame (`overflow-hidden`) and scale smoothly on hover (`scale-[1.035]`, `duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]`) while a subtle `"Quick Inspect"` bar glides up smoothly (`opacity-0 translate-y-2 -> opacity-100 translate-y-0`).
2. **Shared-Layout Tabs (`layoutId`):**
   * Category filters, Spec/Pricing/Reviews tabs, and Milestone stages animate a `1.5px` Obsidian Ink underline smoothly between selections.
3. **Interactive Sliders & Tactile Controls:**
   * **MOQ & Tiered Price Scrubber:** Dragging or stepping order quantity smoothly animates the active bulk price bracket, unit savings percentage, and estimated escrow deposit (`tabular-nums`).
   * **Slide-Over Drawers:** Quick-Inspect Product Drawer and Persistent RFQ Cart Drawer glide smoothly from the right with backdrop blur (`backdrop-blur-md bg-[#141413]/20`).
4. **Micro-Compression & Respect for Accessibility:**
   * Action buttons apply subtle tactile press (`active:scale-[0.985]`).
   * Wrap motion primitives to honor `prefers-reduced-motion: reduce`.

---

## 6. Signature Screen Blueprints

* **Homepage (`/`):**
  * **Editorial Split Hero:** Oversized serif headline + unified Search/SKU/RFQ bar on the left; **curated asymmetric product photography mosaic** with floating live MOQ/escrow tags on the right (replacing hardcoded text cards).
  * **Visual Category Lookbook:** Clean horizontal/grid photography tiles for B2B verticals (Packaging, Textiles, Industrial Hardware, Corporate IT, Raw Materials) with hover image motion.
  * **Curated Product Showcase:** Filterable `4:5` studio product grid with Quick-Inspect Drawer + "Add to RFQ".
  * **Interactive Visual Procurement Walkthrough:** Split interactive widget where clicking Step 1–4 (`Source Product` -> `Bulk Quote & Compare` -> `Escrow PO` -> `Inspect GRN`) smoothly swaps a live visual UI preview on the right.
* **Product Detail (`/products/[slug]`):** Sticky editorial photo gallery on the left; clean specification sheet, interactive MOQ tier pricing calculator, verified supplier KYB card, and `Request Bulk Quote` / `Order Sample` actions on the right.
* **Quote Comparison Matrix (`/buyer/rfqs/[id]/quotes`):** High-clarity architectural table aligning vendor quotes side-by-side (`Unit Price`, `MOQ`, `Lead Time`, `VAT/Shipping`, `Landed Total`, `KYB & Scorecard`) with sticky product thumbnails.

---

## 7. Anti-Patterns (Strictly Forbidden)

1. ❌ **No text-wall cards** — never put 3–4 sentence descriptions, stacked bullet lists, or cluttered tag clouds on browse cards.
2. ❌ **No Upwork-green accents (`#14a800`) or generic neon glows** — stick strictly to Obsidian Ink, Warm Alabaster, Stone, Alpine Forest, and Burnished Bronze.
3. ❌ **No unstyled rectangular image gaps or missing aspect ratios** — every product and supplier card must maintain disciplined aspect proportions with warm-stone shimmer placeholders.
4. ❌ **No abrupt CSS pops or `linear` animations** — all hover, drawer, and tab transitions must use smooth `[0.22, 1, 0.36, 1]` deceleration or calibrated spring physics.
5. ❌ **No decorative bloat** — every badge, rule, and icon must clarify product specs, verification status, pricing tiers, or financial escrow state.
