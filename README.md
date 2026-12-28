# Typoz — C++ & DSA Typing Practice

Practice typing real C++ and DSA code, earn points, and open treasure chests along the way.

![Typoz quest map](docs/screenshot.png)

## Features
- **Quest map:** 6 levels: Input / Output, Loops, Two Pointers, Binary Search, Trees and Graphs. Each has 3 stages, and each stage earns a star.
- **Timer:** 30, 60 or 120 seconds, or type the full snippet with no limit.
- **Typing page:** large live time, WPM and accuracy, automatic indentation on `Enter`, and `Esc` to restart.
- **Looks like an editor:** file names, line numbers, and C++ keywords that light up as you type them.
- **Light and dark:** switch with the button at the top right. Your choice is saved.
- **Mini keyboard:** lights up the keys you press, including C++ symbols.
- **Fair progress:** type at least half of a stage to open the next one. A new level needs all 3 stages and enough points. Only your best run counts, so repeating an easy stage does not help.
- **Chest animation:** pass a stage and its chest opens in front of you. Any click skips it.
- **After every run:** your speed graph with mistakes marked, next to the same code with simple comments and a short explanation.
- Everything is saved in your browser.

## Run Locally (3 Steps)
Because Typoz uses native ES modules (`type="module"`), serve it over localhost instead of double-clicking `index.html`:

1. Open a terminal in the project folder:
   ```bash
   cd typing_web_2026
   ```
2. Start a local static server (or use VS Code's **Live Server** extension on `index.html`):
   ```bash
   npx -y serve .
   ```
3. Open the printed `http://localhost:3000` URL in your browser and start at **Level 1**.

## Tech Stack
- Plain HTML (`index.html`) + Vanilla ES Modules (`js/*.js`)
- Plain CSS, with all colors in `css/tokens.css`
- Fonts included in `assets/fonts/` (Open Font License), so it also looks right offline
- Zero backend, zero login, zero API keys — 100% browser `localStorage`
