# FRONTEND_PLAN.md — Typoz

**Part A is version 3 (stars, stricter points, speed graph): built.** `DESIGN.md` describes the site as it is now.
**Part B is version 2 (Option D): built.** Version 3 was made on top of it.

Where the two parts disagree, Part A wins. Where this file disagrees with `DESIGN.md` or `PLAN.md`, this file wins.

---

# Part A — Version 3: stars, stricter points, speed graph

## A1. What changes

| Request | Plan |
| --- | --- |
| Speed graph after each run, like Monkeytype | Graph on the results screen (A5) |
| Simple `//` comments, not typed | After every run, below the graph: a short explanation and the code with comments (A6) |
| Three stages per level, shown as 3 stars | Every level gets exactly 3 stages, one star each (A2) |
| No skipping stages | Each stage opens only after the one before it is passed (A2) |
| Next level needs stages **and** points | All 3 stages passed, plus enough points (A2) |
| Stricter points | Only your best run on each stage counts (A3) |
| Stage row on the typing page looks boring | Becomes a small path of stars, matching the map (A7) |
| Code box looks boring | Rounder corners, red and gold glow, highlighted line (A8) |
| Netflix red | Replaces the current red everywhere (A9) |

## A2. Stages, stars and unlocking

**How it worked in version 2, and why it had to change:** levels opened by points alone, and every run added points. In a 30s run, typing one word earned a few points and marked the stage as finished. Repeating that opened every level.

### New rules
Stages are small levels inside each level, numbered `2.1`, `2.2`, `2.3`.

- **Next stage:** pass the stage before it.
- **Next level:** pass **all 3 stages** of the level before it **and** have enough points. Points alone never open anything.

| Star | Meaning | How |
| --- | --- | --- |
| Empty | Not passed | — |
| Half | **Passed. The next stage opens.** | Type at least 50% of the snippet correctly in one run |
| Full | Mastered | Type the whole snippet with at least 85% accuracy in one run |

| To open | Stages passed | Total points |
| --- | --- | --- |
| Level 2 | All of Level 1 | 50 |
| Level 3 | All of Levels 1–2 | 100 |
| Level 4 | All of Levels 1–3 | 150 |
| Level 5 | All of Levels 1–4 | 200 |
| Level 6 | All of Levels 1–5 | 250 |

These numbers are lower than today's (80 to 850) because each stage now pays only once (A3).

- **Nobody gets stuck:** three full stars always give at least 60 points, however slowly you type.
- **Half stars can be enough:** 50% of each stage at about 15 WPM and 90% accuracy gives 51 points. Careless runs below 85% accuracy give only 30, which is not enough.
- A star never goes down after a worse run.
- **What 50% means:** correct characters ÷ all characters in the snippet. Random typing fails because the characters must match. Spaces added automatically by `Enter` do not count on either side.
- In timed runs, only the first copy of the snippet counts towards the star.
- Every passed stage can be replayed at any time.

### 30 seconds is often too short
Speed needed to pass (half the snippet) in one run:

| Snippet | 30s | 60s |
| --- | --- | --- |
| cin/cout (shortest) | 21 WPM | 11 WPM |
| for Loop | 31 WPM | 16 WPM |
| Classic Search | 54 WPM | 27 WPM |
| BFS Traversal (longest) | 69 WPM | 34 WPM |

A beginner would get stuck without knowing why, so:
- A small half star sits beside the line where 50% is reached, and a full star beside the last line. The goal is always visible.
- If time runs out before 50%, the results say `You typed 38%. Reach 50% to pass.` and the main button is `Try again in Full`, which has no time limit.

### Three stages in every level
Five new stages bring the total from 13 to 18. New ones go last in their level.

| Level | Stage 1 | Stage 2 | Stage 3 |
| --- | --- | --- | --- |
| 1 Input / Output | cin/cout | Fast I/O | getline Strings |
| 2 Loops | if/else | for Loop | while Loop |
| 3 Two Pointers | Opposite Ends | Fast & Slow | **Pair Sum** |
| 4 Binary Search | Classic Search | Lower Bound | **Square Root** (search on the answer) |
| 5 Trees | Inorder Traversal | Tree Height | **BST Insert** |
| 6 Graphs | BFS Traversal | **DFS Traversal** | **Count Components** |

New snippets: at most 14 lines, 55 characters per line, and each must compile.

## A3. Points

**Points for a stage = best speed score + star bonus.** The total adds up all stages.

- **Speed score:** WPM × accuracy × share of the snippet typed. It is 0 below 85% accuracy or below 50% typed.
- **Star bonus:** 10 for a half star, 20 for a full star.
- **Repeats pay only the improvement** over your best.

| Run | Today | New |
| --- | --- | --- |
| 40 WPM, 95%, whole snippet, first time | +38 | **+58** (38 + 20) |
| The same run again | +38 | **+0** |
| 46 WPM, 95%, whole snippet, after that | +44 | **+6** (44 − 38) |
| 40 WPM, 95%, half the snippet, first time | +38 | **+29** (19 + 10) |
| Whole snippet at 80% accuracy, first time | 0 | **+10** (half star only) |
| One word typed in a 30s run | A few points, stage finished | **0 points, no star** |

- The share typed is capped at 100%, so repeated copies in a timed run add nothing extra.
- Spaces added by `Enter` stop counting towards WPM. They currently do, which makes speeds slightly too high.
- When a run is not a new best, the results say `Best: 58 points` instead of `+0`.

## A4. Existing progress

- Every stage already finished gets a **half star**, so nobody starts over. Replaying it can earn the full star.
- A stage that was already finished stays open, even if a new stage before it is not passed yet or the new total is too low.
- Points are recalculated with the new rule from saved best runs, so **old totals will usually drop**. The old data is copied once to `cpptype_progress_v1_backup` first.
- The storage key and all level and stage ids stay the same.

## A5. Results and speed graph

```text
┌──────────────────────────────────────────────────────────────────────────┐
│ 2.2 · for Loop                                            ★  ⯪  ☆        │
│                                                                          │
│  62        80 ┤            ╭──╮      ╭─────                              │
│  wpm       60 ┤   ╭────────╯  ╰──────╯                                   │
│            40 ┤ ╭─╯      ×                ×                              │
│  96%       20 ┤╭╯                                                        │
│  accuracy   0 ┼──────┬──────┬──────┬──────┬──────                        │
│               0      5      10     15     20 seconds                     │
│               ━ average speed   ─ speed at that moment   × mistake       │
│                                                                          │
│  +58 points     100% typed     3 mistakes     24 seconds                 │
│  [ Next stage ]  [ Try again ]  [ Map ]          See explanation ↓       │
└──────────────────────────────────────────────────────────────────────────┘
```

- **Average speed:** gold line, 2px, with a soft gold fill below. It ends at the final WPM, so the graph and the big number always agree.
- **Speed at that moment:** thin grey line, measured over the last 3 seconds so it does not jump wildly.
- **Mistakes:** a red `×` on the average line at each second that had one.
- One scale only, in WPM. Accuracy stays a number and never becomes a second scale.
- **Hover, or arrow keys when focused:** a vertical line and a small box with the second, both speeds and the number of mistakes.
- Light mode uses the darker `--gold` for the line, because bright gold on white is too faint.
- Runs longer than 60 seconds are grouped into at most 60 points. Runs under 3 seconds show no graph.
- The line draws from left to right once, in about 0.6 seconds. No animation with reduced motion.
- Screen readers get one sentence instead: average speed, fastest moment and number of mistakes.
- Drawn as plain SVG. No chart library.

The star earned in this run fills with a short pop.

| Situation | Main button | Message |
| --- | --- | --- |
| Passed, more stages left | `Next stage` | — |
| Passed Stage 3, enough points | `Next level` | `Level 3 unlocked` |
| Passed Stage 3, too few points | `Improve 2.1` (your lowest-scoring stage) | `12 more points to open Level 3` |
| Not passed | `Try again`, or `Try again in Full` | `You typed 38%. Reach 50% to pass.` |

## A6. Explanation and commented code

Shown **after every run**, passed or not, directly below the graph and buttons. `See explanation ↓` scrolls to it. The code box stays clean while typing.

```text
 WHAT THIS CODE DOES
 Adds all the numbers from 1 to n.

 How it works                          When to use it
 1. sum starts at 0.                   When you know how many times
 2. The loop visits each number.       something should repeat.
 3. Each number is added to sum.

 ┌ loops.cpp ─────────────────────────────────────────────────────────────┐
 │ 4      int n, sum = 0;                  // sum starts empty            │
 │ 5      cin >> n;                        // read the last number        │
 │ 6      for (int i = 1; i <= n; ++i) {   // go from 1 up to n           │
 │ 7          sum += i;                    // add this number to the sum  │
 │ 8      }                                                               │
 │ 9      cout << sum << "\n";             // print the answer            │
 └────────────────────────────────────────────────────────────────────────┘
```

- **Explanation:** what it does (1 sentence), how it works (2 to 4 short steps), when to use it (1 sentence). For algorithms, also the speed, such as `O(log n)`, with its meaning in plain words.
- **Comments:** one per line, in simple words, at most 32 characters. They say why the line is there, not just what the symbols are. Lines with only a closing bracket have none.
- Comments line up in one column, muted, while the code is in full color with gold keywords.
- Nothing here is typed, and it never affects WPM, accuracy or the 50%.
- On phones, the code scrolls sideways inside its own box.

## A7. Stage row (the part in the screenshot)

Now: plain grey words, with a grey box around the selected one.

```text
 ← Map    LEVEL 2                 ★━━━━━━━━━━━━⯪┄┄┄┄┄┄┄┄┄┄┄┄☆
          LOOPS             2.1 if/else  2.2 for Loop  2.3 while Loop
```

- **A small version of the map path:** three stars joined by a line, with the stage number and name under each.
- The level name sits beside it in the headline font.

| Stage | Star | Line leading to it | Name |
| --- | --- | --- | --- |
| Passed | Gold, half or full | Solid gold | Normal |
| Selected | Red ring and soft red glow | — | Bright and bold |
| Open, not passed | White outline | Dotted red | Normal |
| Locked | Grey outline | Thin grey | Muted |

- Clicking a locked stage shakes it and shows `Pass 2.2 first`.
- On phones, only the selected stage shows its name.

**On the map:** each level box shows its three stars where `1 / 3` is now. A chest opens when all three stages are passed. Under the red button, two thin gold bars show both conditions, so it is always clear what is missing:

```text
 To open Level 3
 Stages  ▓▓▓▓▓▓▓░░░  2 / 3
 Points  ▓▓▓▓▓▓▓▓░░  88 / 100
```

Clicking a locked level shakes it and shows `Pass all 3 stages of Level 2 first` or `12 more points needed`.

## A8. Code box

- **Corners:** 20px instead of 10px. The code card on the map gets the same.
- **Glow in two colors:** Netflix red from the bottom left, gold from the top right, both wide and soft.
- **Border:** a thin line that fades from red to gold.
- **Line being typed:** a faint strip behind it and a red line number.
- The glow drops to about 60% while typing, so the code stays the focus. It never moves or flashes.

| Token (new) | Dark | Light |
| --- | --- | --- |
| `--radius-box` | `20px` | `20px` |
| `--glow-red` | `rgba(229, 9, 20, 0.50)` | `rgba(229, 9, 20, 0.26)` |
| `--glow-gold` | `rgba(217, 162, 58, 0.36)` | `rgba(208, 154, 48, 0.34)` |
| `--line-active` | `rgba(255, 255, 255, 0.05)` | `rgba(0, 0, 0, 0.04)` |

Starting values: `box-shadow: -18px 22px 60px -18px var(--glow-red), 18px -14px 60px -22px var(--glow-gold)`. Adjust by eye.

## A9. Netflix red

`#E50914` replaces the current reds. What red means does not change.

| Token | Dark | Light |
| --- | --- | --- |
| `--primary`, `--accent`, `--error-bg` | `#E50914` | `#E50914` |
| `--primary-hover` | `#B20710` | `#B20710` |
| `--accent-soft` | `rgba(229, 9, 20, 0.38)` | `rgba(229, 9, 20, 0.25)` |
| `--hero-red` (`OZ` on the opening) | `#E50914` | `#E50914` |
| `--warning` (red text) | `#FF5C6C`, no change | `#B20710` |

White text on this red has a contrast of 4.8 (4.5 is the minimum). Red shapes have at least 4.0 on both backgrounds (3 is the minimum).

## A10. Files

| File | Change |
| --- | --- |
| `js/chapters.js` | 5 new stages, new `unlockPoints`, and for each stage an explanation and a `notes` list of comments |
| `js/scoring.js` | Share typed, stars, new points, which stages and levels are open |
| `js/storage.js` | Star and best score per stage, one-time conversion and backup |
| `js/graphView.js` (new) | The speed graph |
| `js/starsView.js` (new) | Star shapes, used by the map, stage row and results |
| `js/explainView.js` (new) | Explanation and commented code |
| `js/arenaView.js` | Stage row, goal marks, active line, speed recording, results |
| `js/mapView.js` | Stars in boxes, two progress bars, locking |
| `js/main.js` | Check that a stage is open before showing it |
| `css/tokens.css`, `css/app.css` | Netflix red, glow, corners, new parts |
| `DESIGN.md`, `PLAN.md`, `README.md` | Update after building |

Easy mistakes to avoid:
1. Keep comments separate from the snippet text, or they would have to be typed.
2. Best run means best **score**. Today the fastest run is kept, even one with poor accuracy.
3. The glow must not be cut off by the box around it, or create sideways scrolling.

## A11. Build order

Each step ends with a working site.

- **S1 — Rules:** scoring, stars, unlocking, old progress. *Done when repeating one word 50 times opens nothing, and passing every stage once at 50%, 90% accuracy and 15 WPM reaches Level 6.*
- **S2 — Content:** 5 new stages, 18 explanations and their comments. *Done when all 18 snippets compile, with and without comments.*
- **S3 — Look:** Netflix red, code box, stage row, stars and bars on the map.
- **S4 — Results:** speed graph, stars, messages, explanation and commented code.
- **S5 — Checks and docs.**

## A12. Final checks

- [ ] A stage or level cannot be opened early by clicking, by replaying another stage, or by having many points.
- [ ] All 3 stages passed but too few points: the next level stays locked, and the site says how many are missing.
- [ ] 49% typed does not pass. 50% does.
- [ ] Repeating the same run adds 0 points.
- [ ] Old progress converts once, keeps finished stages, and the backup exists.
- [ ] The last point of the graph equals the WPM shown, for 30s, 60s, 120s and Full.
- [ ] Mistakes are easy to see on the graph, in both modes.
- [ ] The explanation and commented code appear after every run, and comments line up in every snippet.
- [ ] Typing, Backspace, `Enter` auto-indent, `Esc` and the timer work as before.
- [ ] Everything fits at 1366×650, 1536×730 and 1920×1080, and works at 390px wide, in both modes.
- [ ] No browser console errors.

---

# Part B — Version 2 (Option D: half red, half gold)

**Status: built.** All steps V1 to V5 are done. `DESIGN.md` describes the site as it is now; this file records the decisions behind it.

**The target picture is `.planning/refs/option-d-half-red-half-gold.png`.** If this text and the picture disagree, ask.

**Goal:** at first glance, the site should say "practice C++ by typing it". The chests and the path show progress, but they are not the whole story.

## 1. What was wrong in version 1, and the fix

| Problem in version 1 | Fix in version 2 |
| --- | --- |
| Yellow on black looks like Monkeytype | Deep black and white, with red and gold sharing the accents |
| Looks like a treasure game, not a coding site | C++ headline, a real code card, code editor details |
| Nothing says what each level teaches | Every level shows a short name, such as `Input / Output` or `Trees` |
| Map page looks empty | Code card on the left, wider path on the right |
| Path is too straight | Strong S-curves across a wider area |
| Points are on the left | Points at the top right, on every page, and large |
| Light mode and its button were removed | Both return, with a new white, red and gold light theme |
| Chests were cut from someone else's mockup | New chests made for Typoz |

**Staying the same:** the path-of-levels idea, the opening and its timing, timer choices (30s, 60s, 120s, Full), typing rules, scoring, and the mini keyboard.

## 2. Decisions made

- **Colors:** Option D, half red and half gold. Options A, B, C and E were compared and not chosen.
- **Levels:** Trees is added as Level 5. Graphs becomes Level 6.
- **Themes:** dark is the default, and light is available from a button.

## 3. References

| Reference | Borrow | Do not borrow |
| --- | --- | --- |
| `.planning/refs/option-d-half-red-half-gold.png` | Everything: this is the target | — |
| Monochrome Studio screenshot (shared in chat) | Tall two-color headline, thin vertical background lines, strong contrast | Round badge, menu links |
| `web_type_ui.webp`, right phone | Curved path with a small box beside each stop | Yellow color, phone layout |
| Monkeytype (`PLAN.md`) | Calm typing area and big live numbers | Its yellow and dark grey look, random words |
| typing.io and speedtyper.dev (`PLAN.md`) | Real code with its symbols | Code with no explanation or order |
| Code editors such as VS Code | File name bar, line numbers, colored keywords | Side panels, menus, icons |

## 4. Colors

### The rule
- **Gold = learned and earned:** headline, points, progress, finished path, code keywords, timer number.
- **Red = act now:** main button, current level, path to the next level, timer bar, pressed key.
- **White (black in light mode) = everything else:** titles, code, WPM, accuracy, selected time.
- **Mistakes are the only solid red blocks inside the code**, so they cannot be confused with anything else.

### Values
Keep the existing token names in `css/tokens.css` and add the new ones. No color codes anywhere else.

| Token | Dark | Light | Used for |
| --- | --- | --- | --- |
| `--bg` | `#040404` | `#FFFFFF` | Page |
| `--surface` | `#0E0E0F` | `#FFFFFF` | Code box, level boxes, keys |
| `--surface-low` | `#1A1A1C` | `#EDEDED` | File name bar, progress track, selected topic |
| `--border` | `#323234` | `#D0D0D0` | Thin lines, locked path |
| `--text` | `#FFFFFF` | `#0A0A0A` | Main text, correct code, caret |
| `--muted` | `#A0A0A4` | `#5E5E5E` | Labels, code not typed yet |
| `--primary` | `#C8102E` | `#C8102E` | Main button |
| `--on-primary` | `#FFFFFF` | `#FFFFFF` | Text on red |
| `--accent` | `#D8142E` | `#C8102E` | Current level, next path, timer bar, pressed key |
| `--accent-soft` | `rgba(216, 20, 46, 0.38)` | `rgba(200, 16, 46, 0.25)` | Glow under the current chest |
| `--gold` (new) | `#E0AE4A` | `#80590A` | Gold **text** |
| `--gold-fill` (new) | `#D9A23A` | `#D09A30` | Gold **shapes**: finished path, rings, progress bar |
| `--error` | `#FFFFFF` | `#FFFFFF` | Mistyped character |
| `--error-bg` | `#D0001C` | `#D0001C` | Solid block behind it |
| `--warning` (new) | `#FF5C6C` | `#C8102E` | Red **text**: last 5 seconds, accuracy below 85% |
| `--success` | `#7FCB8A` | `#1F7A3A` | Accuracy of 85% or more, on the results |

- The opening always uses `#F2F4F7` for `TYP` and `#E3203A` for `OZ`, in both modes, because its image is always dark. Store them as `--hero-text` and `--hero-red`.
- **Gold text and gold shapes need different values.** Bright gold text on white cannot be read.
- `--glow` was removed.

Contrast was calculated for these pairs. Normal text is at least 5.2 (4.5 is the minimum). `OZ` at 4.4 and the red path at 4.0 are large text and shapes, where the minimum is 3.

## 5. Fonts

| Font | Used for | Sizes at 1440×810 |
| --- | --- | --- |
| `Bebas Neue` | `TYPOZ` and the big headline only | Opening 300px, headline 92px, top bar 42px |
| `IBM Plex Sans` | Buttons, level names, topic names, explanations | Button 21px, level name 20px, explanation 18px |
| `IBM Plex Mono` | Code, points, timer, WPM, accuracy, `Level 1`, file names, keys | Timer 92px, WPM 64px, accuracy 40px, points 38px, code 20px, small labels 16px |

- Load from Google Fonts: `Bebas Neue` (400), `IBM Plex Sans` (400, 500, 600), `IBM Plex Mono` (400, 500, 600). Remove `Outfit`.
- Fallback for `Bebas Neue`: `'Arial Narrow', Impact, sans-serif`.
- On smaller screens sizes go down, but nothing goes below 15px, except small level labels (14px, 13px on phones) so `100 to go` fits, and keycaps on phones.

## 6. Images

The final artwork is ready in `.planning/refs/art/`. While building, convert it to WebP and put it in `assets/`.

| Source in `.planning/refs/art/` | Site file | Notes |
| --- | --- | --- |
| `pirate-half.png` | `assets/hero-pirate.webp` (replace) | Black and white, red headband, gold lantern and coins |
| `mix-closed.png` | `assets/chest-closed.webp` (replace) | Black wood, gold bands, red lock |
| `mix-open.png` | `assets/chest-open.webp` (replace) | Same chest, with gold coins and red gems |

- Both chests are 512×512 with a transparent background, so they stay sharp and work in both modes. They were made for Typoz as 3D models.
- `.planning/` is ignored by git, so the finals must be copied into `assets/` to be saved in the project.
- Delete `assets/contours.svg`, which is no longer used. Keep `assets/hero-pirate.png`, the original upload.
- The pirate image is 1344×756, so it is slightly soft on a 1920px screen, and a small ✦ mark is faintly visible at the bottom right. A larger export without the mark could replace it later.

**Chest looks, all from the same two images:**

| State | Dark mode | Light mode |
| --- | --- | --- |
| Done | Open chest | Open chest |
| Open | Closed chest | Closed chest |
| Next | `brightness(0.72)` | `brightness(0.72)` |
| Locked | `grayscale(1) brightness(0.5)` | `grayscale(1) contrast(0.35) brightness(1.55)` |

Do not use opacity for locked chests, because the path would show through them.

## 7. Quest map

```text
┌──────────────────────────────────────────────────────────────────────────┐
│ TYPOZ  C++ typing practice                             142 points   [☀]  │
│                                                                          │
│ LEARN C++                    ┌──────────────────┐                        │
│ BY TYPING IT                 │ Level 1    3 / 3 │ (chest)╮               │
│                              │ Input / Output   │        ╰───────╮       │
│ ┌ loops.cpp ───────────────┐ └──────────────────┘            (chest) ┌───────────────┐
│ │ 1  #include <iostream>   │                                    │    │ Level 2 1 / 3 │
│ │ 2  using namespace std;  │                          ╭─────────╯    │ Loops         │
│ │ 3  int main() {          │ ┌──────────────────┐     │              └───────────────┘
│ │ 4      int n, sum = 0;   │ │ Level 3 58 to go │ (chest)╮               │
│ │ 5      cin >> n;▌        │ │ Two Pointers     │        ╰───────╮       │
│ └──────────────────────────┘ └──────────────────┘            (chest) ... │
│ [     Continue Level 2     ]                                             │
│ ▓▓▓▓▓▓▓░░░░░  58 points to Level 3                                       │
└──────────────────────────────────────────────────────────────────────────┘
```

### Top bar
- **Left:** `TYPOZ`, then `C++ typing practice` in small code font. On the typing page this becomes `← Map` and the topics.
- **Right, on every page:** points in gold, then the light/dark button (46px).

### Left side (450px)
- Headline: `LEARN C++` in white (black in light mode), `BY TYPING IT` in gold.
- **Code card:** the first 5 lines of the snippet you will type next, with a file name, line numbers, gold keywords and a blinking caret. This does the most to make it look like a coding site.
- **Red button:** `Start Level 1`, `Continue Level 2` or `Replay Level 2`.
- Gold progress bar with `58 points to Level 3`.

### Level boxes
Two lines: small `Level 1` with its progress on the right, then the short name in bold.

| Level | Short name | File name | Unlocks at |
| --- | --- | --- | --- |
| 1 | Input / Output | `input_output.cpp` | 0 |
| 2 | Loops | `loops.cpp` | 80 |
| 3 | Two Pointers | `two_pointers.cpp` | 200 |
| 4 | Binary Search | `binary_search.cpp` | 380 |
| 5 | **Trees (new)** | `trees.cpp` | 600 |
| 6 | Graphs | `graphs.cpp` | 850 (was Level 5 at 600) |

- **Trees** has two topics: `Inorder Traversal` and `Tree Height`, up to 12 lines each. It comes before Graphs because trees are usually learned first.
- Topic names such as `Fast I/O` stay off the map. They appear after opening a level.
- Locked names are readable but muted, so students can see what is coming.

### The path

| State | Ring under chest | Line to it | Box | Top right of box |
| --- | --- | --- | --- | --- |
| Done | Gold | Solid gold | Normal | `3 / 3` in gold |
| Current | Red, glowing, slow pulse | Solid gold | Red border | `1 / 3` in gold |
| Other open levels | Gold | Solid gold | Normal | `0 / 2` in gold |
| Next | Dashed red | Dotted red | Normal | `58 to go` in gold |
| Locked | Grey | Thin grey | Muted | Points needed, muted |

| Screen | Path width | Chest x positions | Height per level | Chest | Box |
| --- | --- | --- | --- | --- | --- |
| Tall (810px and up) | 800px | 265, 550, 300, 570, 255, 535 | 116px | 104px | 196px |
| Short (650px) | 760px | 250, 520, 285, 540, 240, 505 | 96px | 80px | 178px |

- Positions are uneven on purpose, so it looks like a trail and not a zigzag.
- The line leaves a chest downwards, sweeps sideways and enters the next one from above. With `h` as the height per level: `C x1 (y1 + 1.05h), x2 (y2 - 1.05h), x2 y2`.
- Boxes stay on the outer side of each bend, so the line never crosses them.
- Both sizes showed all 6 levels without scrolling in the previews.
- From 960px to 1280px wide, reduce the swing. Below that, stack the left side above the path as now.

### Background
Thin vertical lines in `--border` at about 32% strength, on the map and typing page.

## 8. Typing page

```text
┌──────────────────────────────────────────────────────────────────────────┐
│ ← Map   if/else  [for Loop]  while Loop                142 points   [☀]  │
│                                                                          │
│ Accumulate the sum from 1 to n with a classic for loop.                  │
│ ┌ loops.cpp ───────────────────────── [30s] 60s 120s  Full ┐             │
│ │ 1  #include <iostream>                                   │  18 seconds │
│ │ 2  using namespace std;                                  │  74 wpm     │
│ │ 3  int main() {                                          │  98% accuracy
│ └──────────────────────────────────────────────────────────┘             │
│                      [ mini keyboard ]                                   │
└──────────────────────────────────────────────────────────────────────────┘
```

- **Editor look:** a bar on top of the code box holds the file name and the time choices, and lines are numbered. The numbers are not typed.
- **Timer bar:** thin and red, directly under the file name bar.
- **Code lights up as you type.**

| Code | Look |
| --- | --- |
| Not typed yet | Muted grey |
| Typed correctly | White (black in light mode), with keywords in gold |
| Wrong | White character on a solid red block |
| Caret | White (black in light mode), so it stays clear of gold and red |

- **Numbers:** seconds in gold, WPM and accuracy in the main text color. In the last 5 seconds the number changes to `--warning`.
- **Selected time:** white with black text (reversed in light mode). Not red, so the page does not get too red.
- **Keyboard:** the pressed key turns red. Space, Enter and Shift only tint, as now.
- The gliding caret and the fading while typing stay.
- **Short screens:** the new bar takes about 36px. At 1366×768 every snippet should fit. At 1366×650 the 16-line Graphs snippet may scroll with the caret, which already works.

**Results:** same content as now. Points in gold, main button in red, unlock banner with a gold border and the open chest. The points at the top right count up to the new total.

## 9. Opening

Same timing and skip rules as now, with the new image. `TYP` in white and `OZ` in red, and `C++ typing practice` under it. `Press any key` stays, small and muted. In light mode the image dissolves into the light page.

## 10. Light and dark button

- The choice is saved, using the `theme` value that already exists.
- Set the theme before anything is drawn, so light mode never flashes dark first.
- The button has a clear label for screen readers. Clicking it during a run must not reset the run, and typing continues straight after.

## 11. Files to change

| File | Change |
| --- | --- |
| `index.html` | Fonts, set the saved theme early |
| `assets/` | New pirate and chests, remove `contours.svg` |
| `css/tokens.css` | New dark and light colors, fonts |
| `css/app.css` | Top bar, code card, path, editor look, background lines |
| `js/headerView.js` (new) | Points and theme button, shared by both pages |
| `js/highlight.js` (new) | Finds C++ keywords, used by the code card and typing page |
| `js/mapView.js` | Left side, level boxes, new path |
| `js/arenaView.js` | Editor bar, line numbers, keyword colors, points |
| `js/introView.js` | Two-color name and subtitle |
| `js/main.js` | Theme switching instead of forced dark |
| `js/chapters.js` | `shortName` and `fileName` for each level, Trees level, Graphs moves to Level 6 |
| `js/storage.js`, `js/scoring.js` | No change |
| `DESIGN.md`, `PLAN.md`, `README.md` | Update after building |

Easy mistakes to avoid:
1. **Keep the storage key `cpptype_progress_v1`**, or saved points are lost.
2. **Keep the Graphs level's id as `ch-05`** even though it becomes Level 6, or finished progress on it is lost. Give Trees a new id, `ch-trees`.
3. Anyone with 600 to 849 points will see Graphs lock again until 850. Their points and finished topics are kept.
4. Never build C++ code with `innerHTML`. Use `textContent`, so `<iostream>` shows correctly.

## 12. Build order

Each step ends with a working site.

- **V1 — Colors, fonts, images, theme button.** *Done when every page is readable in both modes.*
- **V2 — Levels:** short names, file names, Trees. *Done when both Trees snippets compile and Graphs keeps its old progress.*
- **V3 — Map:** top bar, headline, code card, curved path. *Done when it matches the picture and 6 levels fit at 1366×650.*
- **V4 — Typing page:** editor bar, line numbers, keyword colors, results. *Done when typing works exactly as before.*
- **V5 — Opening, checks, docs.**

## 13. Final checks

- [ ] Each page matches the Option D picture.
- [ ] Someone new can say "this is for practicing C++" within a few seconds.
- [ ] Every level shows what it teaches.
- [ ] Points are at the top right on every page and update after a run.
- [ ] The theme button works on every page, during a run, and after a refresh.
- [ ] Mistakes are easy to spot next to gold keywords, in both modes.
- [ ] Light mode: gold text and locked chests are easy to see.
- [ ] The path is clearly curved and never crosses a box.
- [ ] Existing points and finished topics are still there.
- [ ] Timer, Backspace, `Enter` auto-indent, `Esc` and the 85% rule work as before.
- [ ] Looks right at 1366×650, 1536×730, 1920×1080 and 390px wide, in both modes.
- [ ] No browser console errors.

## 14. Later

Larger pirate image without the ✦ mark, sounds, more levels, accounts, leaderboards.
