import { el } from './dom.js';

const KEYWORDS =
  'auto|bool|break|char|class|const|continue|double|else|false|float|for|if|int|long|namespace|new|nullptr|return|struct|true|using|void|while';

// Strings are matched first so that words inside quotes are never treated as keywords
const TOKEN = new RegExp(`"(?:\\\\.|[^"\\\\])*"|(#include|\\b(?:${KEYWORDS})\\b)`, 'g');

/** One true/false per character: is it part of a C++ keyword? */
export function findKeywordChars(code) {
  const flags = new Array(code.length).fill(false);
  for (const match of code.matchAll(TOKEN)) {
    if (match[1]) flags.fill(true, match.index, match.index + match[0].length);
  }
  return flags;
}

/** Appends one line of code to `parent`, with keywords wrapped in <span class="kw">. */
export function appendHighlighted(parent, line) {
  let from = 0;
  for (const match of line.matchAll(TOKEN)) {
    if (!match[1]) continue;
    parent.append(line.slice(from, match.index), el('span', 'kw', match[0]));
    from = match.index + match[0].length;
  }
  parent.append(line.slice(from));
}
