---
name: "MERIDIAN Vibrant Matte"
description: "100% flat matte tactile finish with Warm Chalk canvas, Slate-Putty bands, Obsidian Indigo ink, Matte Cobalt actions, Vermilion Coral highlights, and Jade Emerald verification."
---

# MERIDIAN Vibrant Matte Design System

## Overview

This alternative design system for **MERIDIAN** applies a **100% Vibrant Matte Finish**: flat, opaque pigment fills, velvety chalk-paper backgrounds, and crisp 1px solid borders (`#E2E5EC`). Glossy gradients, glassmorphism blur, neon glow effects, and heavy drop shadows are strictly avoided. Hierarchy comes from sharp tonal surface steps and confident solid pigment accents.

## Colors

- **Surfaces:** Matte Warm Chalk (`surface`: `#F7F6F2`), Crisp Matte White (`surface-elevated`: `#FFFFFF`), Matte Cool Slate-Putty (`surface-secondary`: `#ECEFF4`), Matte Obsidian Indigo (`dark-surface`: `#121524`).
- **Pigment Accents:** Vibrant Matte Cobalt (`primary`: `#254EDB`, hover `#1D3EB5`), Matte Vermilion Coral (`coral`: `#E85D3F`, accessible dark coral `#B93B21`, soft tint `#FDECE7`), Matte Jade Emerald (`jade`: `#0F9D68`, accessible dark jade `#0A784E`, soft tint `#E4F7EF`), Matte Saffron Gold (`saffron`: `#E59500`, accessible dark saffron `#945C00`, soft tint `#FEF4DF`).

```yaml
colors:
  primary: "#254EDB"
  primary-hover: "#1D3EB5"
  on-primary: "#FFFFFF"
  surface: "#FCFCFD"
  surface-elevated: "#FFFFFF"
  surface-secondary: "#F3F5F8"
  on-surface: "#121524"
  on-surface-muted: "#52586B"
  outline: "#E4E7EE"
  outline-strong: "#C7CDD8"
  dark-surface: "#121524"
  dark-surface-elevated: "#1C2136"
  on-dark-surface: "#FFFFFF"
  on-dark-muted: "#B4BAC9"
  dark-outline: "#2A3047"
  coral: "#E85D3F"
  coral-text: "#B93B21"
  coral-tint: "#FDECE7"
  on-coral: "#232323"
  jade: "#0F9D68"
  jade-text: "#0A784E"
  jade-tint: "#E4F7EF"
  on-jade: "#232323"
  saffron: "#E59500"
  saffron-text: "#945C00"
  saffron-tint: "#FEF4DF"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
```

## Typography

High-contrast **Plus Jakarta Sans** ExtraBold/Bold display headings paired with clean **Plus Jakarta Sans** body and UI controls, using `tabular-nums` for all BDT (`৳`) pricing, MOQs, and fulfillment metrics.

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 56px
    fontWeight: 800
    lineHeight: 62px
    letterSpacing: -1.4px
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 38px
    letterSpacing: -0.6px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 38px
    fontWeight: 800
    lineHeight: 44px
    letterSpacing: -0.8px
  headline-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 800
    lineHeight: 34px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: -0.3px
  headline-xs:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: -0.2px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 15px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 23px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.3px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 1.0px
```

## Layout & Spacing

1440px desktop container (`max-w-[1360px]`) with `40px` horizontal padding (`20px` on mobile) and a 12-column grid with `24px` gutters.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section-md: 64px
  section-lg: 96px
  page-margin: 40px
```

## Elevation & Depth

100% flat matte layering: opaque surface steps (`surface` -> `surface-secondary` -> `surface-elevated`) and crisp `1px` solid borders (`outline`). No `backdrop-blur`, no translucent glassmorphism, no glossy gradients, and no drop shadows.

## Shapes

Pill buttons (`rounded-full`), crisp matte cards (`rounded-md` / `rounded-xl`), and solid matte pigment chips.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 16px
  lg: 24px
  xl: 32px
  full: 9999px
```

## Motion & Micro-interaction

Snappy, flat color and subtle scale transitions (`150ms`) without layout shift.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
```

## Voice & Content Strategy

Direct, high-contrast institutional procurement copy in BDT (`৳`) with `tabular-nums`.
