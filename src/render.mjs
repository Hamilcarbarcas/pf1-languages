/**
 * Applies the scrambler to rendered HTML, walking text nodes so markup survives (§8.3, §9), with
 * the partial reveal of §11 when a reader caught some of the words.
 */

import { NAME_CLASS } from "./const.mjs";
import { getLanguage } from "./data.mjs";
import { syllablesFor } from "./phonology.mjs";
import { planReveal } from "./reveal.mjs";
import { consumeWords, newState, scrambledFor, segmentText } from "./scramble.mjs";
import { revealOptions } from "./views.mjs";

/** Left as written: tagged names, content links, inline rolls. */
const SKIP = `.${NAME_CLASS}, a.content-link, .inline-roll, code`;
const BLOCK = new Set(["BR", "P", "DIV", "LI", "UL", "OL", "H1", "H2", "H3", "H4", "H5", "H6", "BLOCKQUOTE", "TR"]);

/** Revealed words inside written text, drawn in the page's font rather than the script's. */
export const REVEALED_CLASS = "pfl-revealed";

/** The text nodes under `root` in order, with block boundaries (sentence resets) between them. */
function textEntries(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  const entries = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.nodeType === Node.ELEMENT_NODE) {
      if (BLOCK.has(node.tagName)) entries.push({ block: true });
      continue;
    }
    entries.push({ node, skip: !!node.parentElement?.closest(SKIP) });
  }
  return entries;
}

/** Segments every text node, calling `each(entry, segments)`; skipped nodes only advance sentences. */
function walkSegments(entries, ctx, each) {
  const state = newState();
  for (const entry of entries) {
    if (entry.block) {
      state.sentenceStart = true;
      continue;
    }
    const text = entry.node.nodeValue;
    if (entry.skip) {
      consumeWords(state, text);
      continue;
    }
    each(entry, segmentText(text, { spoken: ctx.spoken, state }));
  }
}

/**
 * Scrambles all text under `root` in place.
 * @param {HTMLElement} root
 * @param {string} langKey
 * @param {object} [opts]
 * @param {boolean} [opts.spoken]     Enables capitalized-name passthrough.
 * @param {(word: string) => string} [opts.encode]  Script encoding for written text.
 * @param {object|null} [opts.reveal] From `revealOptions(view)`: the words this reader caught.
 * @param {boolean} [opts.wrapRevealed]  Wrap caught words in `.pfl-revealed` (written text, whose
 *   scrambled words are drawn in a script font).
 */
export function scrambleElement(root, langKey, { spoken = false, encode = null, reveal = null, wrapRevealed = false } = {}) {
  const lang = getLanguage(langKey);
  const ctx = { seedKey: langKey, syllables: syllablesFor(lang?.phonology), spoken, encode };
  const entries = textEntries(root);

  let plan = null;
  if (reveal?.fraction > 0) {
    const words = [];
    walkSegments(entries, ctx, (_entry, segments) => {
      for (const seg of segments) if (seg.word && !seg.pass) words.push(seg.text);
    });
    plan = planReveal(words, reveal);
  }

  let index = 0;
  walkSegments(entries, ctx, (entry, segments) => {
    const parts = [];
    let wrapped = false;
    for (const seg of segments) {
      if (!seg.word || seg.pass) {
        parts.push(seg.text);
        continue;
      }
      const caught = plan?.get(index);
      index++;
      if (caught === undefined) parts.push(scrambledFor(seg.text, ctx));
      else if (wrapRevealed) {
        const span = document.createElement("span");
        span.className = REVEALED_CLASS;
        span.textContent = caught;
        parts.push(span);
        wrapped = true;
      } else parts.push(caught);
    }
    if (!wrapped) entry.node.nodeValue = parts.join("");
    else entry.node.replaceWith(...parts);
  });
}

/** The HTML a reader with `view` sees for `html`. */
export function displayHTML(html, langKey, view, opts = {}) {
  if (view?.tier === "full") return html;
  const holder = document.createElement("div");
  holder.innerHTML = html;
  scrambleElement(holder, langKey, { ...opts, reveal: revealOptions(view) });
  return holder.innerHTML;
}
