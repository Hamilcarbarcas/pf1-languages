/**
 * Deterministic, word-consistent scrambling (§6). Pure: no Foundry or DOM access, so every client
 * produces the same output for the same input.
 */

/** FNV-1a, 32-bit. */
export function hash32(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** mulberry32: a seeded PRNG returning floats in [0, 1). */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A word: letters and marks, with internal apostrophes. Global: use only with matchAll, never test/exec. */
export const WORD_RE = /[\p{L}\p{M}]+(?:['’][\p{L}\p{M}]+)*/gu;

const APOSTROPHES = /['’]/g;
const SENTENCE_END = /[.!?…][^\p{L}\p{N}]*$/u;
const NAME_LIKE = /^\p{Lu}\p{Ll}/u;
const HAS_LETTER = /\p{L}/u;

/** Gives `out` the capitalization pattern of `source`: all caps, first capital, or lower. */
export function applyCase(source, out) {
  const letters = source.replace(APOSTROPHES, "");
  if (letters.length > 1 && letters === letters.toUpperCase() && letters !== letters.toLowerCase()) {
    return out.toUpperCase();
  }
  const first = letters.charAt(0);
  if (first && first === first.toUpperCase() && first !== first.toLowerCase()) {
    return out.charAt(0).toUpperCase() + out.slice(1);
  }
  return out;
}

/**
 * Gibberish for one word, built from syllables to roughly the word's length. The same word
 * (case-insensitive) always gives the same result for the same language key.
 * @param {string} word
 * @param {string} seedKey     Language key (or language + dialect).
 * @param {string[]} syllables
 */
export function scrambleWord(word, seedKey, syllables) {
  const letters = word.replace(APOSTROPHES, "");
  const target = [...letters].length;
  const rand = mulberry32(hash32(`${seedKey}:${letters.toLowerCase()}`));
  let out = "";
  for (let guard = 0; out.length < target && guard < 64; guard++) {
    const remaining = target - out.length;
    const fitting = syllables.filter((s) => s.length <= remaining + 1);
    const pool = fitting.length ? fitting : syllables;
    out += pool[Math.floor(rand() * pool.length)];
  }
  return applyCase(word, out.toLowerCase());
}

/**
 * Fresh scramble state for one text block.
 * @returns {{sentenceStart: boolean}}
 */
export function newState() {
  return { sentenceStart: true };
}

/** Advances sentence tracking over non-word text. */
export function advance(state, text) {
  if (SENTENCE_END.test(text)) state.sentenceStart = true;
}

/** Marks that a word was consumed without scrambling (a tagged name, for instance). */
export function consumeWords(state, text) {
  if (HAS_LETTER.test(text)) state.sentenceStart = false;
  advance(state, text);
}

/**
 * Splits a run of plain text into words and the text between them, tracking sentences.
 * @param {string} text
 * @param {object} ctx
 * @param {boolean} [ctx.spoken]   Capitalized words that don't start a sentence pass through (§6.3).
 * @param {{sentenceStart: boolean}} ctx.state  Carried across text runs of one block.
 * @returns {{text: string, word: boolean, pass: boolean}[]}  `pass`: a name left as written.
 */
export function segmentText(text, ctx) {
  const out = [];
  let last = 0;
  for (const match of text.matchAll(WORD_RE)) {
    const between = text.slice(last, match.index);
    advance(ctx.state, between);
    if (between) out.push({ text: between, word: false, pass: false });
    const word = match[0];
    const pass = !!ctx.spoken && !ctx.state.sentenceStart && NAME_LIKE.test(word);
    out.push({ text: word, word: true, pass });
    ctx.state.sentenceStart = false;
    last = match.index + word.length;
  }
  const tail = text.slice(last);
  advance(ctx.state, tail);
  if (tail) out.push({ text: tail, word: false, pass: false });
  return out;
}

/** One word scrambled for a context, with the script encoding applied. */
export function scrambledFor(word, ctx) {
  const scrambled = scrambleWord(word, ctx.seedKey, ctx.syllables);
  return ctx.encode ? ctx.encode(scrambled) : scrambled;
}

/**
 * Scrambles every word in a run of plain text.
 * @param {string} text
 * @param {object} ctx
 * @param {string} ctx.seedKey
 * @param {string[]} ctx.syllables
 * @param {boolean} [ctx.spoken]   Capitalized words that don't start a sentence pass through (§6.3).
 * @param {(word: string) => string} [ctx.encode]  Script encoding applied to each scrambled word (§7).
 * @param {{sentenceStart: boolean}} ctx.state  Carried across text runs of one block.
 */
export function scrambleText(text, ctx) {
  return segmentText(text, ctx)
    .map((seg) => (seg.word && !seg.pass ? scrambledFor(seg.text, ctx) : seg.text))
    .join("");
}
