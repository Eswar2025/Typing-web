# PLAN.md — Typoz (C++ & DSA Typing Practice Platform)

> Renamed from CppType. The look and screens were redone in `FRONTEND_PLAN.md`; where the two differ on looks, that file wins.

## 1. Builder Profile
- **Who:** 2nd-year CS student, solo builder, first independent web project.
- **Background:** Familiar with HTML, CSS, JS, and light React/Node concepts.
- **Explanation Style:** Use plain English, keep jargon minimal, and provide exact step-by-step terminal/editor commands when running or testing locally.
- **Goal & Timeline:** Fun weekend project — **4–5 hours** for the working v1 prototype, then expand chapters and features later.

## 2. Problem, Users & Feasibility
- **Who & Exact Moment:** College CS students (the builder and friends) opening their laptops daily for quick C++ syntax and DSA algorithm revision while building typing speed and symbol muscle memory.
- **Current Workaround:** CodeChef/LeetCode problems are too heavy for a quick daily warm-up, and re-solving already-solved HackerRank problems feels clunky and repetitive.
- **Success Sentence:** *This site succeeds if a student can pick an unlocked C++ chapter, read what concept they are about to type, complete a snippet with live keystroke feedback, and earn points toward the next unlock in under 3 clicks.*
- **Feasibility & Budget:** \$0 cost, zero backend APIs, zero OAuth/login, works locally in any browser using `localStorage`. *(Fonts are inside the project, so nothing loads from the internet.)*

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
- **6 levels with 3 stages each:**

  | Level | Stages | Points needed |
  | --- | --- | --- |
  | 1 Input / Output | cin/cout, Fast I/O, getline Strings | 0 |
  | 2 Loops | if/else, for Loop, while Loop | 50 |
  | 3 Two Pointers | Opposite Ends, Fast & Slow, Pair Sum | 100 |
  | 4 Binary Search | Classic Search, Lower Bound, Square Root | 150 |
  | 5 Trees | Inorder Traversal, Tree Height, BST Insert | 200 |
  | 6 Graphs | BFS Traversal, DFS Traversal, Count Components | 250 |

- **Concept Brief:** 1–2 line plain explanation above every code box so the user always knows *what* they are practicing.
- **C++ Typing Engine:** Smooth caret, correct/error character coloring, Backspace support, live WPM & Accuracy, `Esc` to restart, and smart `Enter` auto-indent (automatically advances past leading spaces on the next line).
- **Compact C++ Mini Keyboard:** Positioned at the bottom of Practice Arena (no chapter list below it). Displays `A–Z`, right-side C++ symbol keys (`[ ] ; ' , . /`), and `Shift` / `Space` / `Enter`, highlighting keys live on `keydown`.
- **Stars, points and unlocking (`js/scoring.js`):**
  - Half star (passed): at least 50% of the snippet typed correctly in one run. Full star: the whole snippet at 85% accuracy or more.
  - Next stage: pass the one before it. Next level: pass all stages before it **and** have enough points.
  - Points per stage = best speed score (WPM × accuracy × share typed, 0 below 85% accuracy or 50% typed) + star bonus (10 or 20). Repeats pay only the improvement.
- **After every run:** speed graph, short explanation, and the code with comments.
- **Timer:** 30s, 60s, 120s, or Full (type the snippet once). Large live countdown; the choice is saved in `localStorage`.
- **Theme:** Dark (default) and light, switched from the top right on every page and saved in `localStorage`.
- **Desktop-first with graceful mobile notice:** Narrow screens show a readable layout with *"Best practiced on a physical keyboard"*.

### Cut for Later (v2 — Do NOT Build in v1)
- User authentication / accounts / cloud database
- Additional languages (Python, JavaScript, C)
- Remaining DSA chapters up to Kosaraju's algorithm (data structure supports dropping them into `js/chapters.js` later)
- Animated hands / finger placement overlays
- Sound effects, leaderboards, analytics charts, custom snippet editor

## 5. Numbered Click Path (4 Steps)
1. Open `index.html` → opening image dissolves into the **Quest Map** (Level 1 unlocked at `0 pts`).
2. Click an unlocked chest → opens the **Practice Arena** on the first unfinished topic, auto-focused.
3. Read the 1–2 line Concept Brief and type the C++ snippet while the compact keyboard highlights pressed keys live.
4. Time runs out (or, in Full, the snippet ends) → **Results** displays WPM, Accuracy, the speed graph, points, the star earned, what is still missing, an explanation with commented code, and **Try again** and **Next stage** buttons.

## 6. Architecture, Stack & Rejected Alternatives
- **Chosen Stack:** Plain HTML (`index.html`) + Vanilla ES Modules (`js/*.js`) + plain CSS with a single `css/tokens.css` (CSS variables) + `localStorage` + Localhost.
- **Rejected Alternatives:**
  - *React + Vite:* Adds `npm` build setup not needed for a 4–5 hr first prototype.
  - *Next.js + Database + Auth:* Overkill before the core typing loop is validated; planned for v2.
  - *Pure inline Tailwind hexes:* Rejected to prevent theme drift between Dark and Light modes.

### Folder Layout
```text
├── index.html          # Single-page shell
├── assets/             # Opening image, chests
│   └── fonts/          # Font files and their licenses
├── css/
│   ├── tokens.css      # All colors, fonts, sizes
│   └── app.css         # All component styles
├── js/
│   ├── chapters.js     # 6 levels, 18 stages: code, comments, explanations
│   ├── storage.js      # Safe try/catch localStorage wrapper ("cpptype_progress_v1")
│   ├── scoring.js      # All rules: WPM, accuracy, stars, points, what is open
│   ├── mapView.js      # Quest map: headline, code card & chest trail
│   ├── arenaView.js    # Typing page, timer, typing engine, keyboard, results
│   ├── introView.js    # Opening image
│   ├── trailView.js    # The three stages as chests on a small path
│   ├── headerView.js   # Points, light/dark button, profile picture on every page
│   ├── highlight.js    # Finds C++ keywords to color
│   ├── starsView.js    # Star shapes
│   ├── chestScene.js   # Chest animation after a run
│   ├── resultButtons.js # Try again and the arrow sign
│   ├── graphView.js    # Speed graph on the results
│   ├── explainView.js  # Explanation and commented code
│   ├── dom.js          # Small DOM helpers
│   └── main.js         # Switches views, theme & boot
├── .gitignore          # Excludes .env, .planning/, node_modules/, .DS_Store
├── .env.example        # Documents that v1 uses zero secrets
├── PLAN.md
├── DESIGN.md
└── README.md
```

## 7. Data Contract & Safety Rules
- **Chapter Record (`js/chapters.js`):** `{ id, order, title, shortName, fileName, unlockPoints, topics: [{ id, label, brief, code, notes: string[], explain: { does, how: string[], when, speed? } }] }`. Lines are written as `[code, comment]`, so comments always stay on the right line.
- **Client Storage (`localStorage` key `"cpptype_progress_v1"`):**
  `{ stages: Record<string, { star: 1 | 2, speedScore: number }>, totalPoints: number, theme: "dark" | "light", timeMode: 30 | 60 | 120 | "full" }`. `totalPoints` is always added up again from `stages`. The older format is converted once, with a copy kept in `cpptype_progress_v1_backup`. The key keeps its old name so saved points survive the rename. For the same reason, chapter ids never change: Graphs is still `ch-05` although it is now Level 6.
- **Safe C++ DOM Rendering:** Never inject C++ code via raw `innerHTML` (angle brackets like `<iostream>` or `vector<int>` will break HTML parsing). Build character `<span>` nodes using `.textContent`.
- **Resilient Storage:** Wrap `JSON.parse` / `localStorage` access in `try/catch`; fall back cleanly to `{ stages: {}, totalPoints: 0, theme: "dark", timeMode: 30 }`.
- **No Secrets:** v1 has zero API keys or backend endpoints. Keep `.env` and `.planning/` ignored in `.gitignore`.

## 8. Milestones
> History of the first prototype (5 chapters, old themes). The current site is described in `DESIGN.md`.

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
- [ ] **Low-accuracy run:** Mistype on purpose so accuracy is below 85% → half star at most, no speed points.
- [ ] **No shortcuts:** Type one word and stop, many times → no star, no points, nothing opens.
- [ ] **Unlock flow:** Pass 1.1, 1.2 and 1.3 with at least 50 points → Level 2 opens and stays open after a reload (`F5`).
- [ ] **Longest snippet:** Open 6.1 BFS Traversal → all 16 lines and the keyboard fit on a laptop.
- [ ] **C++ symbols & indentation:** Type `#include <iostream>`, `<<`, `>>`, `{`, `}`, `;`, and press `Enter` → angle brackets render verbatim, `Enter` auto-indents leading spaces, and symbol keys light up on the mini keyboard.
- [ ] **Double-click & restart:** Rapidly press `Esc` or click **Try again** / the stage chests → timer resets cleanly, no duplicate event listeners or stuck highlights.
- [ ] **Refresh mid-run:** Reload halfway through a snippet → run resets cleanly while previously earned points remain intact.
- [ ] **Timer:** Pick 30s and type → the countdown stops the run at 0 and shows results; the choice persists on reload.
- [ ] **Theme:** Switch light/dark on the map, during a run, and after a run → nothing resets and the choice stays after a reload.
- [ ] **Responsive & keyboard navigation:** Check desktop (`1440px`), 13" laptop (`1280px`), and mobile (`390px`, shows physical-keyboard note); Tab through buttons; verify **0 browser console errors**.
- [ ] **`README.md` ready:** Includes 3-step run instructions and a screenshot of the working app.
