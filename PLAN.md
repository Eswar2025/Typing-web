# PLAN.md — CppType (C++ & DSA Typing Practice Platform)

## 1. Builder Profile
- **Who:** 2nd-year CS student, solo builder, first independent web project.
- **Background:** Familiar with HTML, CSS, JS, and light React/Node concepts.
- **Explanation Style:** Use plain English, keep jargon minimal, and provide exact step-by-step terminal/editor commands when running or testing locally.
- **Goal & Timeline:** Fun weekend project — **4–5 hours** for the working v1 prototype, then expand chapters and features later.

## 2. Problem, Users & Feasibility
- **Who & Exact Moment:** College CS students (the builder and friends) opening their laptops daily for quick C++ syntax and DSA algorithm revision while building typing speed and symbol muscle memory.
- **Current Workaround:** CodeChef/LeetCode problems are too heavy for a quick daily warm-up, and re-solving already-solved HackerRank problems feels clunky and repetitive.
- **Success Sentence:** *This site succeeds if a student can pick an unlocked C++ chapter, read what concept they are about to type, complete a snippet with live keystroke feedback, and earn points toward the next unlock in under 3 clicks.*
- **Feasibility & Budget:** \$0 cost, zero backend APIs, zero OAuth/login, works locally in any browser using `localStorage`. *(Note: Tailwind Play CDN and Google Fonts load over internet on first fetch; `css/tokens.css` and system font fallbacks keep the app usable on flaky Wi-Fi.)*

## 3. References (Borrow vs. Avoid)
- **`https://monkeytype.com`** — **Borrow:** Minimal, calm, distraction-free typing feel and crisp live typing feedback. **Avoid:** Random English words with no learning context.
- **`https://typing.io` & `https://speedtyper.dev`** — **Borrow:** Real syntax/symbol typing practice. **Avoid:** Dumping unexplained random functions with zero chapter structure or progression.
- **Visual Refs (`.planning/refs/` — visual reference ONLY, never copy into app code):**
  - `.planning/refs/keyboard-ref.png` — Concept for compact on-screen keyboard below the typing box.
  - `.planning/refs/stitch/ChapterMapTreasure.html` — S-curve Treasure Hunt Chapter Map layout.
  - `.planning/refs/stitch/PracticeArena.html` — Distraction-free Practice Arena layout.

## 4. MVP Scope (v1) vs. Cut for Later (v2)
### Must-Have (v1 — 4–5 hr Prototype)
- **2 Views:** `Chapter Map` (Home) and `Practice Arena` (Typing Screen).
- **5 Starter C++ Chapters** (each supporting multiple topic snippets):
  1. `01 · Base Camp` — **Input & Output Basics (`cin` / `cout`)** (`0 pts`, unlocked by default) — topics: `1. cin/cout`, `2. Fast I/O`, `3. getline Strings`
  2. `02 · Forked Trail` — **Conditions & Loops (`if` / `for` / `while`)** (`80 pts`) — topics: `1. if/else`, `2. for Loop`, `3. while Loop`
  3. `03 · Twin Bridges` — **Two Pointers Pattern** (`200 pts`) — topics: `1. Opposite Ends`, `2. Fast & Slow`
  4. `04 · Binary Ridge` — **Binary Search Templates** (`380 pts`) — topics: `1. Classic Search`, `2. Lower Bound`
  5. `05 · BFS Vault` — **Graph Traversal: Breadth-First Search (BFS) with Adjacency List & Queue** (`600 pts`) — topics: `1. BFS Traversal` *(stress-test long title + 16-line snippet with `vector<vector<int>>` & `queue<int>`)*
- **Concept Brief:** 1–2 line plain explanation above every code box so the user always knows *what* they are practicing.
- **C++ Typing Engine:** Smooth caret, correct/error character coloring, Backspace support, live WPM & Accuracy, `Esc` to restart, and smart `Enter` auto-indent (automatically advances past leading spaces on the next line).
- **Compact C++ Mini Keyboard:** Positioned at the bottom of Practice Arena (no chapter list below it). Displays `A–Z`, right-side C++ symbol keys (`[ ] ; ' , . /`), and `Shift` / `Space` / `Enter`, highlighting keys live on `keydown`.
- **Points & Unlock System (`localStorage`):**
  - Pure scoring formula: `accuracy >= 85 ? Math.max(0, Math.round(wpm * (accuracy / 100))) : 0` (never negative).
  - Accuracy `< 85%` awards `0 pts` with a clear retry message.
- **Light / Dark Theme Toggle:** Default **Tokyo Night Storm (Dark)** + toggleable **Catppuccin Latte (Light)** saved in `localStorage`.
- **Desktop-first with graceful mobile notice:** Narrow screens show a readable layout with *"Best practiced on a physical keyboard"*.

### Cut for Later (v2 — Do NOT Build in v1)
- User authentication / accounts / cloud database
- Additional languages (Python, JavaScript, C)
- Remaining DSA chapters up to Kosaraju's algorithm (data structure supports dropping them into `js/chapters.js` later)
- Animated hands / finger placement overlays
- Sound effects, leaderboards, analytics charts, custom snippet editor

## 5. Numbered Click Path (4 Steps)
1. Open `index.html` → land on **Chapter Map** (`01 · Base Camp` unlocked at `0 pts`; filter tabs: `Full Trail`, `Unlocked`, `Uncharted`).
2. Click an unlocked chapter card (or a topic pill on it) → opens **Practice Arena** with topic 1 active and auto-focused.
3. Read the 1–2 line Concept Brief and type the C++ snippet while the compact keyboard highlights pressed keys live.
4. Finish the final character → **Results Modal** displays WPM, Accuracy, Points Earned (or `<85%` notice), and newly unlocked chapter banner (if threshold crossed), with **Retry**, **Next Topic**, and **Back to Map** actions.

## 6. Architecture, Stack & Rejected Alternatives
- **Chosen Stack:** Plain HTML (`index.html`) + Vanilla ES Modules (`js/*.js`) + Tailwind Play CDN + single `css/tokens.css` (CSS variables) + `localStorage` + Localhost.
- **Rejected Alternatives:**
  - *React + Vite:* Adds `npm` build setup not needed for a 4–5 hr first prototype.
  - *Next.js + Database + Auth:* Overkill before the core typing loop is validated; planned for v2.
  - *Pure inline Tailwind hexes:* Rejected to prevent theme drift between Dark and Light modes.

### Folder Layout
```text
├── index.html          # Single-page shell switching between Chapter Map & Practice Arena
├── css/
│   ├── tokens.css      # :root (Tokyo Night Storm) + [data-theme="light"] (Catppuccin Latte)
│   └── app.css         # Caret animation, compact keyboard grid, S-curve trail SVG helpers
├── js/
│   ├── chapters.js     # Static array of 5 C++ chapters & real topic snippets (easy to extend)
│   ├── storage.js      # Safe try/catch localStorage wrapper ("cpptype_progress_v1")
│   ├── scoring.js      # Pure WPM, accuracy, points (>=85% gate, >=0), & unlock helpers
│   ├── mapView.js      # Renders Chapter Map, progress bar, filter tabs, & S-curve trail
│   ├── arenaView.js    # Renders Practice Arena, typing engine, auto-indent, keyboard, & Results Modal
│   └── main.js         # View router (hash/state), theme toggle, & boot initialization
├── .gitignore          # Excludes .env, .planning/, node_modules/, .DS_Store
├── .env.example        # Documents that v1 uses zero secrets
├── PLAN.md
├── DESIGN.md
└── README.md
```

## 7. Data Contract & Safety Rules
- **Chapter Record (`js/chapters.js`):** `{ id: string, order: number, trailName: string, title: string, unlockPoints: number, topics: [{ id: string, label: string, brief: string, code: string }] }`.
- **Client Storage (`localStorage` key `"cpptype_progress_v1"`):**
  `{ totalPoints: number, completedTopics: string[], bestByTopic: Record<string, { wpm: number, accuracy: number }>, theme: "dark" | "light" }`.
- **Safe C++ DOM Rendering:** Never inject C++ code via raw `innerHTML` (angle brackets like `<iostream>` or `vector<int>` will break HTML parsing). Build character `<span>` nodes using `.textContent`.
- **Resilient Storage:** Wrap `JSON.parse` / `localStorage` access in `try/catch`; fall back cleanly to `{ totalPoints: 0, completedTopics: [], bestByTopic: {}, theme: "dark" }`.
- **No Secrets:** v1 has zero API keys or backend endpoints. Keep `.env` and `.planning/` ignored in `.gitignore`.

## 8. Milestones
### M0 — Setup Checklist
- Verify `git status` is clean inside the workspace.
- Create `.gitignore` (must ignore `.env`, `.planning/`, `node_modules/`, `.DS_Store`) and `.env.example`.
- Scaffold folder structure (`index.html`, `css/tokens.css`, `css/app.css`, `js/*.js`).
- Verify local boot via VS Code **Live Server** extension OR running `npx -y serve .` in the project folder and opening the localhost URL with 0 console errors.

### M1 — Core Happy Path End-to-End
- Load all 5 chapters in `js/chapters.js` (with real, syntactically valid C++ snippets).
- Render **Chapter Map** with S-curve trail, progress strip, and unlocked/locked cards.
- Clicking Chapter 1 opens **Practice Arena** with Concept Brief, C++ typing box (typed/caret/error/untyped states, Backspace, `Enter` auto-indent, `Esc` restart), live WPM/Accuracy, and **Compact C++ Mini Keyboard** lighting up on `keydown`.
- Completing a snippet calculates points (`>=85%` gate, never negative), persists to `localStorage`, shows **Results Modal**, and unlocks Chapter 2 once `80 pts` is reached.

### M2 — Complete v1 Polish & Edge Cases
- Wire all 5 chapters' topic switcher pills, **Filter Tabs** (`Full Trail` / `Unlocked` / `Uncharted`), and **Tokyo Night Storm ↔ Catppuccin Latte** theme toggle (persisted in `localStorage`).
- Handle all edge cases: `<85%` accuracy warning (`0 pts`), `0 pts` first-time nudge, corrupted `localStorage` recovery, refreshing mid-run without losing saved points, and mobile physical-keyboard banner.

### M3 — QA & Documentation
- Verify compact density on laptop viewport (`1366×768` / `1440×900`) so the 16-line Chapter 5 BFS snippet + mini keyboard fit cleanly.
- Update `README.md` with project description, screenshot placeholder/path, and 3-step local run commands.

## 9. Human-Owned Manual Test & Launch Checklist
- [ ] **Cold start (`0 pts`):** Clear `localStorage`, reload → only Chapter 1 is unlocked, `0 pts` shown, no errors.
- [ ] **Bad / low-accuracy run:** Intentionally mistype so accuracy `< 85%` → Results Modal awards `0 pts` (never negative) and shows retry prompt.
- [ ] **Unlock flow:** Earn `>= 80 pts` → Chapter 2 unlocks immediately and persists after full page reload (`F5`).
- [ ] **Long content stress test:** Open Chapter 5 (*Graph Traversal: Breadth-First Search (BFS) with Adjacency List & Queue*) → title wraps cleanly, 16-line snippet + compact keyboard stay usable without broken layout.
- [ ] **C++ symbols & indentation:** Type `#include <iostream>`, `<<`, `>>`, `{`, `}`, `;`, and press `Enter` → angle brackets render verbatim, `Enter` auto-indents leading spaces, and symbol keys light up on the mini keyboard.
- [ ] **Double-click & restart:** Rapidly press `Esc` or click **Retry** / topic pills → timer resets cleanly, no duplicate event listeners or stuck highlights.
- [ ] **Refresh mid-run:** Reload halfway through a snippet → run resets cleanly while previously earned points remain intact.
- [ ] **Theme toggle:** Switch Dark (Tokyo Night Storm) ↔ Light (Catppuccin Latte) → all text, caret, error highlights, and keycaps stay high-contrast; choice persists on reload.
- [ ] **Responsive & keyboard navigation:** Check desktop (`1440px`), 13" laptop (`1280px`), and mobile (`390px`, shows physical-keyboard note); Tab through buttons; verify **0 browser console errors**.
- [ ] **`README.md` ready:** Includes 3-step run instructions and a screenshot of the working app.
