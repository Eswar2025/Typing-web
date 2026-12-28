# DESIGN.md — Typoz Visual & Component Specification

Matches the built site. `FRONTEND_PLAN.md` explains why it looks this way and lists the image references.

## 1. Visual direction
**A C++ practice site first, a treasure path second.** Deep black (or white) pages, a big headline, real code on the front page, and a curved path of chests that shows progress.

**The color rule:**
- **Gold = learned and earned:** headline, points, progress, finished path, code keywords, timer number and line, selected time, line being typed, result band.
- **Red (Netflix red, `#E50914`) = act now:** main button on the map, current level, path to the next one, pressed key.
- **White (black in light mode) = everything else.** Comments and quiet sentences are warm grey.
- **On the results page,** red is only the left tip of the main button and the glow at the code box. No solid red button there, and no green or pink anywhere.
- Mistakes are the only solid red blocks inside the code.

Dark is the default. Light is available from the button at the top right, and the choice is saved.

## 2. Type
The font files are in `assets/fonts/`, with their licenses, so the site looks right offline and with blockers. Never load them from Google.

- `Bebas Neue`: `TYPOZ`, headline, level name, points, big numbers, result title and section titles. Words are always in capitals.
- `IBM Plex Sans`: buttons, map level names, stage names, number labels, explanations.
- `IBM Plex Mono`: code, comments (italic), time choices, graph axis, file names, small level labels, keycaps.
- Code size depends on screen height and snippet length (`--code-size`, `.stage--long`).
- Nothing below 15px, except commented code on the results page (14px), small level labels (14px, or 13px on phones) and keycaps on phones.

## 3. Tokens
All colors live in `css/tokens.css`, once for dark and once for light. No color codes in HTML, JS or `css/app.css`.

| Token | Job |
| --- | --- |
| `--bg` `--surface` `--surface-low` `--border` | Page, boxes, quiet fills, thin lines |
| `--text` / `--muted` | Main text, correct code, caret / labels and untyped code |
| `--primary` / `--on-primary` | Main button / text on red |
| `--quiet` | Warm grey for comments and quiet sentences |
| `--accent` / `--accent-soft` | Current level, next path, pressed key / soft red glow |
| `--gold` / `--gold-fill` / `--gold-soft` | Gold **text** / gold **shapes** / soft gold glow |
| `--error` / `--error-bg` | Mistyped character / solid block behind it |
| `--hero-*` | Opening screen, which is always dark |
| `--glow-red` / `--glow-gold` | Two-color glow behind code boxes |
| `--line-active` / `--gold-tint` | Strip behind the line being typed / fill of the selected time |
| `--band` / `--band-edge` | Result band: gold light / border |
| `--scene-light` | Light behind the large chest in the chest animation |
| `--sign-edge` / `--sign-fill` | Arrow sign: edge and shade, a little red on the left, then gold |
| `--corner-light` | Faint gold light in the top left corner of the typing and results pages |
| `--path-ahead` | Dashed path to a locked stage |
| `--locked-chest` | Filter that greys out locked chests |

Gold text and gold shapes need different values, because bright gold text cannot be read on white.

## 4. Screens
- **Top bar** (`js/headerView.js` on the right): points in gold, the light/dark button and the profile circle, on every page. The circle is only a picture until accounts exist (phase 2): not clickable, and hidden from screen readers.
- **Opening** (`js/introView.js`): pirate image, `TYP` in white and `OZ` in red. Fades in, holds, dissolves. Any key or click skips it. Plays on load only. Goes straight to the map if the image is missing or slow.
- **Quest map** (`js/mapView.js`): on the left, headline, code card with the next snippet, one red button, and two bars that show the stages and points still needed for the next level. On the right, one chest per level joined by a curved path. Each box shows the level number, its three stars, and a short name such as `Trees`. Clicking a closed level says why it is closed.
  - Chest states: done (open chest, all 3 stages passed), open (gold ring), current (red ring and border), next (dashed red ring), locked (grey).
  - Path sizes are in `LAYOUTS` at the top of the file.
- **Typing page** (`js/arenaView.js`): at the top, a round back button, the level title, and the stage trail (`js/trailView.js`). Then a one-line explanation and a code box that looks like an editor: file name, time choices, line numbers. The line being typed is highlighted, and small stars mark where 50% and the end are. Numbers beside it, mini keyboard below.
  - Stage trail: three small chests on a winding path. Passed = open chest, open = closed chest, locked = grey chest with a dashed path. The selected one has a warm light behind it. Each open stage shows its star after its name. Narrow windows show only the selected name.
  - Timer line: gold. In the last 5 seconds the big number turns white and pulses.
  - Time choices: 30s, 60s, 120s, Full. Timed runs count down and repeat the snippet until time is up. Full counts up and ends with the snippet.
  - Keywords turn gold once typed correctly (`js/highlight.js`).
  - The caret glides along a line and jumps between lines. Letter keys flash red; wide keys (Space, Enter, Shift) only tint.
  - The top row and explanation fade while typing.
- **Chest animation** (`js/chestScene.js`): a large closed chest shakes, opens with the result in big letters, then shrinks into its place in the result band. After that the numbers count up and the graph draws itself.
  - Full (2.5s) for a first pass or a new level, short (1.2s) for a new best, none otherwise or with reduced motion.
  - A click, Enter, Space or Tab skips it after 0.8s. Letters never do. Esc starts a new run.
  - The run is saved before it starts.
- **Results:** replaces the typing area. May scroll, but everything except the end of the code and `When to use it` starts on the first screen.
  - Result band on top, centered: a chest (open if the stage is passed), a title such as `CHEST 1.2 OPENED +50`, one sentence.
  - Left: WPM, accuracy, typed and seconds, the graph, then the buttons. This side stays in view while the right side scrolls.
  - Right: `How it works`, the code with comments, `When to use it`, `How fast it is` (`js/explainView.js`).
  - Buttons (`js/resultButtons.js`): quiet `Try again` on the left, main button on the right. Going forward it is an arrow sign with the next chest and its name. Trying again it is a plain box. There is no `Map` button, because the back button does that.
  - Comments line up beside the code. If a long line leaves no room, its comment goes on the next line. On phones all comments do.
  - Below 1280px wide it becomes one column: band, numbers, graph, buttons, explanation.
  - Graph (`js/graphView.js`): gold line = average speed, grey line = speed at that moment, white dot (black in light mode) = mistake. One scale only.
- **Code boxes:** 20px corners, red to gold edge, red glow at the bottom left and gold at the top right. The glow gets quieter while typing.
- **Stars** (`js/starsView.js`), on the map and after stage names: outline = not passed, half = passed, full = mastered.

## 5. Never do
1. Never put stage names such as `Fast I/O` on the map. Short level names only.
2. Never write color codes outside `css/tokens.css`.
3. Never render C++ code with `innerHTML`. Use `textContent`, so `<iostream>` shows correctly.
4. Never show negative points, or give speed points below 85% accuracy. (A half star still gives its 10 points.)
5. Never put anything below the keyboard except the one-line hint.
6. Never focus a results button automatically, and never let letters skip the chest animation. People are often still typing when time runs out.
7. Never reset a run when the theme changes.
8. Never open a stage or level by points alone.
9. Never show comments inside the text being typed.
10. Never make a comment so long that it is cut off beside its code. Check at 1280px wide.
