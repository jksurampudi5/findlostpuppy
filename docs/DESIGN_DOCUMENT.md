# Design System & UX Specification — FindLostPuppy

| Metadata | Value |
| :--- | :--- |
| **Theme** | Obsidian Titanium (Dark Surfaces + High-Contrast Signal Accents) |
| **Version** | `v1.0.17` |
| **Updated** | 2026-12-21 |
| **Viewports** | `320px` (Compact Mobile) to `1440px+` (Desktop), Android Cutout Safe |

---

## 1. Design Pillars
1. **Obsidian Titanium Surfaces:** Deep slate/charcoal surfaces (`#09090B` base, `#18181B` cards, `#27272A` borders) reduce glare in outdoor searches and save OLED battery.
2. **Signal Color Discipline:**
   - **Emergency Orange (`#FF6600` / `#FF7900`):** Primary CTAs, active navigation tabs, SOS flyers.
   - **Rescue Emerald (`#10B981`):** `SAFE` status badges, verified checks, active presence dots.
   - **Alert Crimson (`#EF4444`):** `LOST` alerts, critical warnings, delete actions.
3. **Thumb-Zone Ergonomics:** Primary controls, Back/Close headers, and the Quick Capture FAB sit within comfortable one-handed reach, respecting `env(safe-area-inset-*)` on Android 14–16.
4. **Fluid Motion:** Spring-inspired transitions (`cubic-bezier(0.16, 1, 0.3, 1)`), `180ms–350ms` micro-interactions, and `prefers-reduced-motion` support.

---

## 2. Core Tokens
```css
:root {
  --bg-primary: #09090B;
  --bg-surface: #18181B;
  --bg-surface-elevated: #27272A;
  --text-primary: #F4F4F5;
  --text-secondary: #A1A1AA;
  --accent-orange: #FF6600;
  --signal-green: #10B981;
  --signal-red: #EF4444;
  --border-subtle: rgba(255, 255, 255, 0.08);
}
```

---

## 3. Navigation & Component Patterns
- **Desktop Sidebar & Mobile Bottom Dock (`SidebarNav.tsx`):** Single-source navigation across Owner Profile, Location, Pet Choice, Homepage, Capture, Travel Tracker, Admin (when authorized), and Feedback, with automatic `onError` avatar fallbacks.
- **Onboarding Header:** Back button left, centered step title, Close/Skip right.
- **Homepage Status Cards:** Neutral summary cards (**Sightings**, **Safe Pets**, **Missing Pets**, **Adoptions**) opening bounded, scrollable modals with single-modal visibility and grouped sightings tabs.
- **3D Map & Travel Tracker (`/navigate`):** Full-viewport MapLibre GL canvas with floating HUD overlay, turn cues, and proximity indicators.
- **Admin Portal (`/admin`):** Metric cards, newest-first sortable data tables, `All / Missing Pets / Safe Pets` alert filters, and tabbed Admin Shortcuts.
