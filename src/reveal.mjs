/**
 * Partial reveal (§11): which words of a text a reader catches, and which of those they get wrong.
 * Pure: no Foundry or DOM access.
 */

import { WORDS } from "./data/wordlist.mjs";
import { applyCase, hash32, mulberry32 } from "./scramble.mjs";

const APOSTROPHES = /['’]/g;
const letters = (word) => [...word.replace(APOSTROPHES, "")].length;

/** A deterministic float in [0, 1) for a seed and a path of parts. */
const rand = (seed, ...parts) => mulberry32(hash32([seed, ...parts].join(":")))();

/** How far the jitter moves a word's score, in letters either way (§11.1). */
const JITTER = 3;

let byLength = null;

function listWords(length) {
  if (!byLength) {
    byLength = new Map();
    for (const word of WORDS) {
      if (!byLength.has(word.length)) byLength.set(word.length, []);
      byLength.get(word.length).push(word);
    }
  }
  if (byLength.has(length)) return byLength.get(length);
  // Nearest bucket: long words fall back to the longest list words.
  const nearest = [...byLength.keys()].sort((a, b) => Math.abs(a - length) - Math.abs(b - length))[0];
  return byLength.get(nearest) ?? [];
}

/**
 * A plausible wrong word for `words[index]` (§11.2): from the word list, matched by length, or
 * another word from the same text. `split` is the share drawn from the list.
 */
function wrongWord(words, index, seed, split) {
  const word = words[index];
  const length = letters(word);
  const lower = word.toLowerCase();
  if (rand(seed, "source", index) >= split) {
    const pool = words.filter((w, j) => j !== index && Math.abs(letters(w) - length) <= 1 && w.toLowerCase() !== lower);
    if (pool.length) return applyCase(word, pool[Math.floor(rand(seed, "text", index) * pool.length)].toLowerCase());
  }
  const list = listWords(length).filter((w) => w !== lower);
  if (!list.length) return word;
  return applyCase(word, list[Math.floor(rand(seed, "list", index) * list.length)]);
}

/**
 * Plans which words a reader catches. Words are ranked by length plus a seeded jitter, shortest
 * first; the first `fraction` of them are revealed. The order is fixed per seed, so a better
 * result only ever adds words (§11.1).
 * @param {string[]} words           The text's scrambleable words, in order.
 * @param {object} opts
 * @param {number} opts.fraction     Share of words revealed, 0 to 1.
 * @param {number} [opts.wrongShare] Share of revealed words that come out wrong (§11.2).
 * @param {string} opts.seed         Reader and text, so two readers catch different words.
 * @param {number} [opts.split]      Share of wrong words drawn from the word list.
 * @returns {Map<number, string>}    Word index -> the text shown for it.
 */
export function planReveal(words, { fraction, wrongShare = 0, seed, split = 0.5 }) {
  const plan = new Map();
  const count = Math.round(words.length * Math.min(1, Math.max(0, fraction)));
  if (!count) return plan;
  const order = words
    .map((word, i) => ({ i, score: letters(word) + (rand(seed, "jitter", i) * 2 - 1) * JITTER }))
    .sort((a, b) => a.score - b.score || a.i - b.i);
  for (const { i } of order.slice(0, count)) {
    const wrong = wrongShare > 0 && rand(seed, "wrong", i) < wrongShare;
    plan.set(i, wrong ? wrongWord(words, i, seed, split) : words[i]);
  }
  return plan;
}
