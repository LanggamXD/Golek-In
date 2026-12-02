---
name: "Golek-In Campus Clarity"
description: "A crisp, minimalist light-mode design system for Golek-In, a campus Lost & Found web application built on slate neutrals and vibrant primary blue."
---

## Overview

Golek-In is a campus Lost & Found web application designed for university students and staff. The interface prioritizes rapid visual scanning, high trust, and calm clarity when users are stressed about a lost item or quickly reporting a found one.

The design style is **Minimalist Campus Utility**: crisp white cards (`#FFFFFF`) elevated on a soft slate-gray canvas (`#F8FAFC`), anchored by a vibrant primary blue (`#2563EB`) for primary actions, active navigation, and found-item cues. Generous 16px rounded corners, subtle hairline borders, and soft ambient shadows create a friendly, approachable, and modern desktop experience.

## Colors

The palette pairs a cool slate neutral canvas (`#F8FAFC`) and pure white card surfaces (`#FFFFFF`) with a vibrant primary blue (`#2563EB`) for primary actions and active states. Semantic status colors are reserved strictly for item status badges ("Hilang", "Temuan", "Sudah Kembali") and quick-filter icons.

- **Primary (`#2563EB`):** Used for primary CTA buttons (`+ Buat Laporan`), active navigation links, active category pills, and "Temuan" (Found) cues.
- **Highlight Surface (`#EFF6FF`):** Soft light-blue tint used exclusively for the "Mungkin ini yang kamu cari?" matched-item cards, paired with a soft blue border (`#BFDBFE`).
- **Status Tokens:** Soft tinted backgrounds with high-contrast foreground text for "Hilang" (soft red), "Temuan" (soft blue), and "Sudah Kembali" (soft green).

```yaml
colors:
  brand-blue: "#2563EB"
  highlight-surface: "#EFF6FF"
  highlight-border: "#BFDBFE"
  border-subtle: "#E2E8F0"
  lost-bg: "#FEF2F2"
  lost-fg: "#B91C1C"
  lost-accent: "#EA580C"
  found-bg: "#EFF6FF"
  found-fg: "#1D4ED8"
  returned-bg: "#F0FDF4"
  returned-fg: "#15803D"
  whatsapp-green: "#15803D"
  light:
    primary: "#2563EB"
    on-primary: "#FFFFFF"
    primary-container: "#DBEAFE"
    on-primary-container: "#1E3A8A"
    secondary: "#475569"
    on-secondary: "#FFFFFF"
    secondary-container: "#F1F5F9"
    on-secondary-container: "#334155"
    tertiary: "#EA580C"
    on-tertiary: "#212121"
    error: "#DC2626"
    on-error: "#FFFFFF"
    error-container: "#FEF2F2"
    on-error-container: "#991B1B"
    background: "#F8FAFC"
    on-background: "#0F172A"
    surface: "#F8FAFC"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F1F5F9"
    surface-container: "#E2E8F0"
    surface-container-high: "#CBD5E1"
    on-surface: "#0F172A"
    on-surface-variant: "#64748B"
    outline: "#94A3B8"
    outline-variant: "#E2E8F0"
  dark:
    primary: "#60A5FA"
    on-primary: "#0F172A"
    primary-container: "#1E3A8A"
    on-primary-container: "#DBEAFE"
    secondary: "#94A3B8"
    on-secondary: "#0F172A"
    secondary-container: "#1E293B"
    on-secondary-container: "#E2E8F0"
    tertiary: "#FB923C"
    on-tertiary: "#0F172A"
    error: "#F87171"
    on-error: "#450A0A"
    error-container: "#7F1D1D"
    on-error-container: "#FEE2E2"
    background: "#0F172A"
    on-background: "#F8FAFC"
    surface: "#0F172A"
    surface-container-lowest: "#1E293B"
    surface-container-low: "#1E293B"
    surface-container: "#334155"
    surface-container-high: "#475569"
    on-surface: "#F8FAFC"
    on-surface-variant: "#94A3B8"
    outline: "#64748B"
    outline-variant: "#334155"
```

## Typography

Golek-In uses **Plus Jakarta Sans** for headings, brand titles, card titles, and UI labels, paired with **Inter** for body copy, search inputs, and metadata. All timestamps and numeric counts use `tabular-nums` for clean alignment.

```yaml
typography:
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.3px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.1px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.1px
```

## Layout & Spacing

Desktop-first **Fixed-Max-Width Container** (`1120px` max-width) centered within a `1440px` viewport, with generous horizontal padding and vertical breathing room. A strict 4px/8px spacing scale governs internal card padding (`16px`–`20px`), grid gaps (`20px`–`24px`), and section separation (`32px`–`40px`).

- **Top Navigation Bar:** Sticky full-width `#FFFFFF` bar with a `1px` bottom border (`outline-variant`), housing a centered `1120px` container. No bottom navigation bar on desktop.
- **Content Grids:** 3-column responsive CSS Grid (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`) for both the highlighted match section and the main feed.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 20px
  gutter-2xl: 24px
  section: 32px
  page-y: 32px
  page-x: 24px
```

## Elevation & Depth

Cards sit on a soft slate canvas (`#F8FAFC`) and use crisp `#FFFFFF` surfaces paired with a subtle `1px` border (`#E2E8F0`) and a soft, diffused ambient shadow (`0 1px 3px rgba(15, 23, 42, 0.04), 0 4px 12px rgba(15, 23, 42, 0.03)`). Highlighted match cards use `#EFF6FF` with a `#BFDBFE` border to stand out gently without heavy drop shadows. Hovering an interactive card subtly lifts the shadow.

## Shapes

Friendly, modern rounded geometry centered on `16px` (`rounded-lg`) for item cards and thumbnails (`12px` inner radius for nested 4:3 images), `12px` (`rounded-md`) for search inputs and quick-filter buttons, and `9999px` (`rounded-full`) for category filter pills, status badges, and user avatars.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are crisp and immediate. Hovering cards, buttons, or category pills transitions background color, border color, and shadow smoothly within `150ms` using `ease-out`. Nothing loops or animates purely for decoration.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

All UI copy is written in natural, friendly **Bahasa Indonesia** suitable for Indonesian university students.

- **Tone:** Helpful, clear, and concise. Avoid stiff bureaucratic phrasing.
- **Capitalisation:** Sentence case for placeholders and descriptions; Title Case for navigation items, category pills, and item titles.
- **Status Labels:** Strictly use `Hilang`, `Temuan`, and `Sudah Kembali`.
- **Metadata Format:** Location and relative time separated by a bullet (`Lab Komputer Lt. 2 • 2 jam lalu`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
