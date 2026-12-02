---
name: "Golek-In Campus Design System"
description: "Minimalist, high-trust light-mode mobile design system for Golek-In, a campus Lost & Found web application."
---

## Overview

Golek-In is a campus Lost & Found web application designed for university students and staff who need to quickly report or recover misplaced belongings. The visual personality is crisp, approachable, and trustworthy—combining clean white surfaces over a soft slate-gray canvas with vibrant primary blue accents and generous 16px rounded corners. The interface prioritizes effortless scannability on mobile viewports so stressed students can search, filter, and spot their items in seconds.

## Colors

The palette pairs a crisp white card surface (`#FFFFFF`) and soft slate-gray app background (`#F8FAFC`) with a vibrant primary blue (`#2563EB`) for active navigation, primary actions, and found-item cues. Semantic status tints (soft red/orange for lost items, soft blue for found items, soft green for returned items) provide instant visual categorization while maintaining WCAG AA text contrast.

```yaml
colors:
  primary: "#2563EB"
  on-primary: "#FFFFFF"
  primary-soft: "#EEF0FF"
  on-primary-soft: "#003EA8"
  primary-tint: "#DBE1FF"
  surface: "#F8FAFC"
  on-surface: "#0F172A"
  surface-card: "#FFFFFF"
  on-surface-card: "#0F172A"
  surface-muted: "#F1F5F9"
  on-surface-muted: "#475569"
  outline: "#E2E8F0"
  outline-subtle: "#F1F5F9"
  lost-soft: "#FFEDEA"
  on-lost-soft: "#93000B"
  lost-accent: "#DC2626"
  orange-soft: "#FFEDE7"
  on-orange-soft: "#A73A00"
  found-soft: "#EEF0FF"
  on-found-soft: "#003EA8"
  returned-soft: "#DCFCE7"
  on-returned-soft: "#166534"
  whatsapp: "#15803D"
```

## Typography

Plus Jakarta Sans anchors headings, section titles, and interactive labels with friendly geometric clarity, while Inter handles body copy, item metadata, and timestamps for optimal legibility at small mobile sizes.

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.2px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  title-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.2px
```

## Layout & Spacing

The layout uses a mobile-first single-column fluid grid (`max-w-md` centered on larger viewports) with 16px horizontal page margins and a strict 4px/8px spacing rhythm. Bottom-docked navigation reserves 88px of bottom clearance on `<main>` so the last feed card never sits behind the elevated action bar.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 20px
  2xl: 24px
  3xl: 32px
```

## Elevation & Depth

Depth is achieved through crisp white cards (`#FFFFFF`) resting on the soft slate-gray canvas (`#F8FAFC`), paired with subtle 1px hairline borders (`#E2E8F0`) and diffused soft shadows (`shadow-sm` and custom soft ambient elevation on the floating "+" action button and bottom navigation bar). Highlighted match cards use a subtle light-blue tint border (`#DBE1FF`) to distinguish them without heavy drop shadows.

## Shapes

Cards, quick-filter buttons, and search inputs use a generous 16px (`rounded-lg`) corner radius for a friendly, modern mobile feel. Nested thumbnails step down to 12px (`rounded-md`), while filter chips, status badges, and avatars use full pill rounding (`rounded-full`).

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

Interactions are crisp and immediate. Tap states on quick-filter cards, category chips, and feed items respond within 120ms using subtle scale or background color transitions (`transform` and `opacity` only), while the elevated "+" report button provides a tactile press feedback.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

Copy is written in natural, concise Indonesian tailored to a university campus community. Tone is helpful, calm, and clear—avoiding bureaucratic phrasing. Item titles describe the object and key visual detail concisely (e.g., "Flashdisk Sandisk Hitam 32GB"), locations use familiar campus landmarks (e.g., "Lab Komputer Lt. 2", "Perpustakaan Pusat"), and timestamps use compact relative phrasing ("2 jam lalu", "15 menit lalu").

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Avatar** → `@components/avatar.html` — `avatar-image`, `avatar-editable`
- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
