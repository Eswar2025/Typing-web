# DESIGN.md — Typoz Visual & Component Specification

Matches the built site. `FRONTEND_PLAN.md` explains why it looks this way and lists the image references.

## 1. Visual direction
**A C++ practice site first, a treasure path second.** Deep black (or white) pages, a big headline, real code on the front page, and a curved path of chests that shows progress.

**The color rule:**
- **Gold = learned and earned:** headline, points, progress, finished path, code keywords, timer number.
- **Red (Netflix red, `#E50914`) = act now:** main button, current level and stage, path to the next one, timer bar, pressed key.
- **White (black in light mode) = everything else.**
- Mistakes are the only solid red blocks inside the code.

Dark is the default. Light is available from the button at the top right, and the choice is saved.

## 2. Type
- `Bebas Neue`: `TYPOZ`, the big headline and the level name on the typing page, always in capitals.
- `IBM Plex Sans`: buttons, level names, topic names, explanations.
- `IBM Plex Mono`: code, points, time, WPM, accuracy, file names, small level labels, keycaps.
- Code size depends on screen height and snippet length (`--code-size`, `.stage--long`).
- Nothing below 15px, except small level labels (14px, or 13px on phones) and keycaps on phones.

## 3. Tokens
All colors live in `css/tokens.css`, once for dark and once for light. No color codes in HTML, JS or `css/app.css`.

| Token | Job |
| --- | --- |
| `--bg` `--surface` `--surface-low` `--border` | Page, boxes, quiet fills, thin lines |
| `--text` / `--muted` | Main text, correct code, caret / labels and untyped code |
| `--primary` / `--on-primary` | Main button / text on red |
| `--accent` / `--accent-soft` | Current level, next path, timer bar, pressed key / soft red glow |
| `--gold` / `--gold-fill` / `--gold-soft` | Gold **text** / gold **shapes** / soft gold glow |
| `--error` / `--error-bg` | Mistyped character / solid block behind it |
| `--warning` / `--success` | Last 5 seconds and low accuracy / passed accuracy |
| `--hero-*` | Opening screen, which is always dark |
| `--glow-red` / `--glow-gold` | Two-color glow behind code boxes |
| `--line-active` | Strip behind the line being typed |
| `--locked-chest` | Filter that greys out locked chests |

Gold text and gold shapes need different values, because bright gold text cannot be read on white.

## 4. Screens
- **Top bar** (`js/headerView.js` on the right): points in gold and the light/dark button, on every page.
- **Opening** (`js/introView.js`): pirate image, `TYP` in white and `OZ` in red. Fades in, holds, dissolves. Any key or click skips it. Plays on load only. Goes straight to the map if the image is missing or slow.
- **Quest map** (`js/mapView.js`): on the left, headline, code card with the next snippet, one red button, and two bars that show the stages and points still needed for the next level. On the right, one chest per level joined by a curved path. Each box shows the level number, its three stars, and a short name such as `Trees`. Clicking a closed level says why it is closed.
  - Chest states: done (open chest, all 3 stages passed), open (gold ring), current (red ring and border), next (dashed red ring), locked (grey).
  - Path sizes are in `LAYOUTS` at the top of the file.
- **Typing page** (`js/arenaView.js`): at top left, the three stages as stars on a line. Then a one-line explanation and a code box that looks like an editor: file name, time choices, line numbers. The line being typed is highlighted, and small stars mark where 50% and the end are. Numbers beside it, mini keyboard below.
  - Time choices: 30s, 60s, 120s, Full. Timed runs count down and repeat the snippet until time is up. Full counts up and ends with the snippet.
  - Keywords turn gold once typed correctly (`js/highlight.js`).
  - The caret glides along a line and jumps between lines. Letter keys flash red; wide keys (Space, Enter, Shift) only tint.
  - The top row and explanation fade while typing.
- **Results:** replaces the typing area and scrolls. WPM, accuracy, speed graph, points, what is missing, then buttons. Below them, a short explanation and the same code with comments (`js/explainView.js`).
  - Graph (`js/graphView.js`): gold line = average speed, grey line = speed at that moment, red × = mistake. One scale only.
- **Code boxes:** 20px corners, red to gold edge, red glow at the bottom left and gold at the top right. The glow gets quieter while typing.
- **Stars** (`js/starsView.js`): outline = not passed, half = passed, full = mastered.

## 5. Never do
1. Never put stage names such as `Fast I/O` on the map. Short level names only.
2. Never write color codes outside `css/tokens.css`.
3. Never render C++ code with `innerHTML`. Use `textContent`, so `<iostream>` shows correctly.
4. Never show negative points, or give speed points below 85% accuracy. (A half star still gives its 10 points.)
5. Never put anything below the keyboard except the one-line hint.
6. Never focus a results button automatically. Keys still being typed would press it.
7. Never reset a run when the theme changes.
8. Never open a stage or level by points alone.
9. Never show comments inside the text being typed.
