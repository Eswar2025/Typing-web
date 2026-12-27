# CppType — C++ & DSA Typing Practice

A distraction-free typing practice platform for CS students to build C++ syntax and DSA muscle memory (`#include <iostream>`, `<<`, `>>`, `vector<vector<int>>`, `queue<int>`, and more) while progressing through an expedition-style chapter map.

![CppType Screenshot](docs/screenshot.png)
*(Take a screenshot of the Chapter Map or Practice Arena and save it to `docs/screenshot.png` to display it here.)*

## Features (v1)
- **S-Curve Chapter Map:** 5 progressive C++ & DSA chapters (`Base Camp` → `Forked Trail` → `Twin Bridges` → `Binary Ridge` → `BFS Vault`) with `Full Trail`, `Unlocked`, and `Uncharted` filters.
- **Practice Arena:** Plain-English Concept Brief above every snippet, live WPM & Accuracy, Backspace support, smart `Enter` auto-indent, and `Esc` quick restart.
- **Compact C++ Mini Keyboard:** Highlights letters, C++ symbol keys (`[ ] ; ' , . /` and shifted symbols `{ } : " < > ?`), `Shift`, `Space`, and `Enter` live on every keystroke.
- **Points & Unlocks (`localStorage`):** Earn points when accuracy is `>= 85%` (`round(wpm * accuracy / 100)`, never negative) to unlock new chapters with progress saved locally.
- **Dark & Light Themes:** 1-click toggle between **Tokyo Night Storm (Dark)** and **Catppuccin Latte (Light)**, persisted in `localStorage`.

## Run Locally (3 Steps)
Because CppType uses native ES modules (`type="module"`), serve it over localhost instead of double-clicking `index.html`:

1. Open a terminal in the project folder:
   ```bash
   cd "Eswar Version"
   ```
2. Start a local static server (or use VS Code's **Live Server** extension on `index.html`):
   ```bash
   npx -y serve .
   ```
3. Open the printed `http://localhost:3000` URL in your browser and start at **01 · Base Camp**.

## Tech Stack
- Plain HTML (`index.html`) + Vanilla ES Modules (`js/*.js`)
- Tailwind Play CDN wired to semantic CSS variables in `css/tokens.css`
- Zero backend, zero login, zero API keys — 100% browser `localStorage`
