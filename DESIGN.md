# AgriAI Pro v4.6 — Global Design System Specification

## Aesthetic Direction
Premium agricultural SaaS telemetry workspace built on translucent layered surfaces over serene botanical and terraced agricultural landscapes.
- **Typography**: `Plus Jakarta Sans` (display & interface UI), `Inter` / `Manrope` (supporting prose), `JetBrains Mono` (tabular telemetry counters, pins, SQLite IDs).
- **Primary Accents**: Deep Emerald (`#10b981` / `#059669`), Forest (`#06140e`), Natural Sage (`#2f6b3f`), Soft Lime (`#a3e635`), Cyan Precision (`#0ea5e9`).
- **Motion Craft**: Controlled `180ms cubic-bezier(0.22, 1, 0.36, 1)` surface transitions; respects `@media (prefers-reduced-motion: reduce)`.

## Global Semantic Tokens (`css/design-system.css`)
- `--ds-bg-page`, `--ds-bg-surface`, `--ds-bg-card`, `--ds-bg-elevated`, `--ds-bg-subtle`, `--ds-bg-input`
- `--ds-border`, `--ds-border-strong`
- `--ds-text-primary`, `--ds-text-secondary`, `--ds-text-muted`, `--ds-text-inverse`
- `--ds-accent`, `--ds-accent-hover`, `--ds-accent-soft`, `--ds-lime`, `--ds-lime-soft`
- `--ds-radius`, `--ds-blur`, `--ds-shadow-card`, `--ds-space-card`, `--ds-grid-gap`
- `--ds-bg-image`, `--ds-bg-opacity`, `--ds-bg-overlay`, `--ds-bg-position`

## Master Themes
1. **Agri Emerald** (Dark) — `#06140e`, emerald frosted glass, lime CTAs, `emerald-fields.svg`.
2. **Natural Earth** (Light) — `#f3efe6` warm beige, `#2f6b3f` forest olive, `earth-terraces.svg`.
3. **Minimal Comfort** (Light) — `#f6f8f6` clean off-white, `#0f766e` spruce teal, `greenhouse-canopy.svg`.
4. **Midnight Farm OS** (Dark) — `#040911` nocturnal deep slate, `#22c55e` + `#38bdf8`, `midnight-farm.svg`.
5. **Premium Glass** (Dark) — `#071915`, `24px` heavy frosted blur, crisp white edges, `village-landscape.svg`.
6. **Scientific Intelligence** (Dark) — `#07131d`, `#0ea5e9` GIS cyan, compact precision density, `scientific-grid.svg`.

## Responsive & Accessibility Rules
- Contrast ratio minimum `>= 4.5:1` across all 6 themes and both Light/Dark overrides; Tailwind utility classes inside `#app-workspace` remap automatically via semantic tokens.
- 12-column responsive `.widget-grid-12`: desktop `3/4/6/8/12` col spans, tablet `<= 1279px` adapts 3/4 to 6-col, mobile `<= 767px` full-width `12/12`.
- All tabular telemetry numbers lock `font-variant-numeric: tabular-nums` and preserve layout stability during live updates.
