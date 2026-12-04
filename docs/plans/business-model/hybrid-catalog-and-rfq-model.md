# Feature Plan: Hybrid Product Catalog + Multi-Line RFQ Business Model

## 1. Feature Goal
Combine **visual wholesale catalog purchasing** (standardized SKUs with MOQ and volume brackets) with **structured multi-line RFQ sourcing** (custom specs, Bills of Quantities, and competitive vendor bidding) on one platform.

---

## 2. Baseline vs. Target Behavior
* **Current v1:** Freelance-only loop (`Job` -> `Proposal` -> single-lump-sum `Contract`).
* **Target v2:** Buyers choose between:
  1. **Direct Catalog Ordering:** Browse photographed products (`/products`), test volume discounts on the MOQ scrubber, order a paid sample or place a direct tiered PO.
  2. **Multi-Line RFQ Sourcing:** Add multiple SKUs into an RFQ Basket (or upload a custom BOQ CSV), collect itemized vendor quotes, compare in a matrix, and award a PO.

---

## 3. Core Commercial Rules
* **Minimum Order Quantity (MOQ):** Every catalog SKU enforces an MOQ (`moq >= 1`) plus optional `sampleAvailable` (`samplePrice` for 1–5 evaluation units).
* **Incoterms Clarity:** Every product and quote states `EXW`, `FOB`, `CIF`, or `DDP` delivery terms.
* **Seamless Conversion:** Any catalog inquiry can escalate into a custom spec RFQ without re-entering product specs.

---

## 4. Acceptance Criteria
* [ ] Buyers can execute both direct tiered SKU POs and competitive multi-line RFQ awards.
* [ ] Sample order paths remain distinct from bulk MOQ fulfillment rules.
* [ ] Launch taxonomy covers 6–8 physical B2B verticals (Packaging, Textiles/RMG, Industrial Hardware, Corporate IT, PPE/Safety, Raw Materials).
