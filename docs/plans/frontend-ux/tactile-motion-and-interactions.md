# Feature Plan: Tactile Smoothness & Motion Mechanics

## 1. Feature Goal
Make touching, scrolling, hovering, and inspecting products feel physically smooth, silent, and refined—eliminating jarring jumps and static forms.

---

## 2. Baseline vs. Target Behavior
* **Current v1:** Basic CSS `150ms` border color changes (`frontend/package.json` has no `motion` or smooth-scroll library).
* **Target v2:**
  * **Unified Motion Library (`motion`):** Wrapped in `<MotionConfig reducedMotion="user">` inside `Providers.tsx`, calibrated to luxury deceleration `cubic-bezier(0.22, 1, 0.36, 1)`.
  * **Studio Hover Zoom (`StudioImageFrame`):** `overflow-hidden` frames smoothly scale photography (`scale-[1.035]`, `700ms`) while gliding up a subtle `"Quick Inspect"` trigger.
  * **Shared-Layout Tabs (`SlidingTabs`):** `layoutId` hairline indicators glide cleanly across Category, Spec, and Milestone tabs.
  * **Slide-Over Drawers (`SlideOverDrawer`):** Quick-Inspect Product Drawer and Persistent RFQ Basket Drawer glide from the right over `backdrop-blur-md bg-[#141413]/20`.
  * **Interactive Controls:** Tactile `active:scale-[0.985]` button feedback, gallery hover zoom-loupe on `/products/[slug]`, and real-time animated **`MoqTierScrubber`**.

---

## 3. Acceptance Criteria
* [ ] Only GPU-composited properties (`transform`, `opacity`, `clip-path`) are animated.
* [ ] `prefers-reduced-motion: reduce` disables spatial motion automatically.
* [ ] Warm-stone shimmer skeletons match exact image aspect ratios (`4:5` / `1:1`) with zero layout shift.
