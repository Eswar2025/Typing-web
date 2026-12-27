# DESIGN.md — CppType Visual & Component Specification

## 1. Visual Direction
**Cartographic Expedition meets Calm Developer IDE:** A clean, hairline-bordered interface combining the S-curve Treasure Hunt Chapter Map (Home) with a distraction-free Practice Arena centered around crisp monospace C++ code and a compact live keyboard at the bottom. Default **Tokyo Night Storm (Dark)** with a 1-click **Catppuccin Latte (Light)** toggle.

## 2. Typography
Load via Google Fonts with offline-safe system fallbacks:
- **Headings / Titles:** `'Newsreader', Georgia, 'Times New Roman', serif`
  - Page H1: `26px / 32px`, weight `700`, tracking `-0.02em`
  - Card Title H2: `17px / 23px`, weight `600`
- **UI Body & Labels:** `'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`
  - Body / Concept Brief: `14px / 20px`, weight `400–500`
  - Pill Tabs & Buttons: `13px / 18px`, weight `600`
  - Micro Hints: `12px / 16px`, weight `500`
- **Code, Metrics & Keycaps:** `'IBM Plex Mono', ui-monospace, 'Cascadia Code', Consolas, monospace`
  - Typing Code Box: `16px / 26px` (compact enough for a 16-line BFS snippet without vertical scrolling), `tabular-nums` on WPM/Acc/Points
  - Keycaps & Trail Tags: `12px / 16px`, weight `500`

## 3. Color Tokens (Dark Default + Light Toggle)
All colors MUST live in `css/tokens.css`. Never hardcode hex codes inside HTML, JS, or component CSS.

| Semantic Token | Job | Dark Default (`:root` — Tokyo Night Storm) | Light (`[data-theme="light"]` — Catppuccin Latte) |
| --- | --- | --- | --- |
| `--bg` | Page canvas | `#1A1B26` | `#EFF1F5` |
| `--surface` | Cards, code box, default keycaps | `#24283B` | `#FFFFFF` |
| `--surface-low` | Pill containers, concept brief, symbol keys | `#1F2335` | `#E6E9EF` |
| `--border` | 1px hairline borders & locked trail | `#3B4261` | `#BCC0CC` |
| `--text` | Primary copy & correctly typed code | `#C0CAF5` | `#4C4F69` |
| `--muted` | Untyped code, hints, locked text | `#737AA2` | `#6C6F85` |
| `--primary` | Active tabs, CTA buttons, cleared trail | `#7AA2F7` | `#1E66F5` |
| `--on-primary` | Text on primary fills | `#15161E` | `#FFFFFF` |
| `--accent` | Caret bar, lit keycap, next-unlock frontier | `#FF9E64` | `#FE640B` |
| `--accent-soft` | Active character caret wash | `rgba(255, 158, 100, 0.20)` | `#FDE2D1` |
| `--error` | Mistyped character text & `<85%` badge | `#F7768E` | `#D20F39` |
| `--error-bg` | Mistyped character highlight fill | `rgba(247, 118, 142, 0.22)` | `#FAD7DF` |
| `--success` | Unlock celebration & `>=85%` pass badge | `#9ECE6A` | `#40A02B` |

## 4. Spacing, Shape & Density
- **Density:** **Compact** — vertical page padding `16px–20px`, section gaps `12px–16px`, card padding `14px–16px`, code box padding `16px 20px`. Target: a 16-line C++ snippet + compact keyboard fit comfortably on a `1366×768` laptop screen without page scroll.
- **Shape & Feel:** **Clean Bordered** — cards & code box `10px` radius, buttons & keycaps `6px–8px` radius, pills `9999px`; `1px solid var(--border)` hairline borders; minimal shadow (`none` on flat cards, subtle `0 8px 24px rgba(0,0,0,0.22)` only on the Results Modal).

## 5. Component Specifications
- **Top Navbar:** Max width `1024px` (Map) / `896px` (Arena). Left: brand or `← Chapters` back button. Center (Arena only): **Pill Tabs** for chapter topics. Right: Live metrics (`WPM · Acc% · pts`) + compact Light/Dark toggle icon button.
- **Chapter Map (Home):**
  - Compact **Progress Strip** (`Next milestone: Ch X — Y / Z pts` + `6px` height progress bar).
  - **Filter Pill Tabs:** `Full Trail (5)` · `Unlocked` · `Uncharted`.
  - **S-Curve Treasure Trail Grid:** 3-column desktop grid (`1 → 2 → 3` top row, `5 ← 4` bottom row + Trail Legend) with subtle SVG dot grid and winding trail paths (`solid var(--primary)` unlocked, `dashed var(--accent)` active frontier, `dashed var(--border)` locked).
  - **Chapter Card Variants:**
    - *Unlocked:* `var(--surface)` fill, `1px solid var(--primary)` (or `var(--border)` hovering to `var(--primary)`), clickable topic pills, solid primary **Practice →** CTA.
    - *Next Milestone (Locked):* `var(--surface)` fill, `1px dashed var(--accent)` border, *"X pts away"* label, lock icon, non-interactive.
    - *Uncharted (Locked):* `var(--surface-low)` fill, `1px solid var(--border)`, `opacity: 0.78`, lock badge (`XXX pts`).
- **Practice Arena (Typing View):**
  - **Concept Brief Bar:** Compact 1–2 line `var(--surface-low)` bar above the code box.
  - **Code Typing Box:** `var(--surface)` with `1px solid var(--border)` (focus ring `var(--primary)`). Typed chars = `var(--text)`; active char = `2px` left border `var(--accent)` + `var(--accent-soft)` background; wrong char = `var(--error)` on `var(--error-bg)`; untyped chars = `var(--muted)`.
  - **Compact C++ Mini Keyboard (Bottom ONLY — no chapter cards below it):** 4 centered rows (`Q–P + [ ]`, `A–L + ; '`, `Z–M + , . /`, `Shift + Space + Enter`). Key height `34px`, letter keys `var(--surface)`, symbol/modifier keys `var(--surface-low)`. Active press lights keycap with `var(--accent)` background and crisp contrasting text for `110ms`.
  - **Results Modal:** Clean centered overlay card showing WPM, Accuracy, Points Earned (`+XX pts` in `var(--success)` or `0 pts — Need ≥85% accuracy` in `var(--error)`), Unlock Banner if a new chapter unlocked, and **Retry** / **Next Topic** / **Chapter Map** buttons.

## 6. Interactive States & The 1 Memorable Moment
- **States:** All buttons/pills have `150ms` hover transitions and `2px solid var(--primary)` `focus-visible` outlines. Locked cards use `aria-disabled="true"` and `cursor: not-allowed`. Cold-start (`0 pts`) shows a subtle *"Start at Base Camp to earn your first points"* nudge.
- **The 1 Memorable Moment:** Crossing a chapter's point threshold on snippet completion flashes a crisp **"New Chapter Unlocked!"** banner inside the Results Modal and turns that node on the S-curve Treasure Trail from a dashed frontier into a live solid-bordered destination.

## 7. Five "Never Do" Rules
1. **Never** put chapter cards or extra navigation underneath the Practice Arena keyboard → **Instead:** keep the Practice Arena strictly focused on Brief → Code Box → Compact Keyboard → 1-line shortcut hint.
2. **Never** hardcode hex colors inside HTML classes or JS strings → **Instead:** reference `var(--token)` from `css/tokens.css` so Tokyo Night Storm and Catppuccin Latte stay 100% consistent.
3. **Never** render C++ snippets with raw `innerHTML` → **Instead:** create `<span>` elements using `.textContent` so `<iostream>`, `<<`, and `>>` always display accurately.
4. **Never** show negative points or silently award points on `<85%` accuracy → **Instead:** clamp points to `>= 0` and display an explicit `<85% accuracy · 0 pts` status pill.
5. **Never** copy HTML/JS files from `.planning/` into the app → **Instead:** treat `.planning/refs/` strictly as visual inspiration and build clean, semantic files from scratch.

## 8. Token Wiring Rule
- Define all color, typography, radius, and spacing tokens once in **`css/tokens.css`** under `:root` (Tokyo Night Storm Dark) and `[data-theme="light"]` (Catppuccin Latte Light).
- Configure Tailwind or semantic classes in `css/app.css` to consume `var(--...)` variables exclusively. Zero one-off hex overrides in components.
