/**
 * Scripts (§7): which font draws each script, and how scrambled words are encoded for that font.
 */

import { MODULE_ID, SETTINGS } from "./const.mjs";
import { scriptOf } from "./data.mjs";
import { FONTS } from "./fonts.mjs";
import { GLYPH_POOLS } from "./glyph-pools.mjs";
import { hash32, mulberry32 } from "./scramble.mjs";

/** Default font per script key; overridden per world in the script fonts setting. */
export const SCRIPT_DEFAULT_FONT = {
  barazhad: "barazhad",
  dethek: "dethek",
  tengwar: "tengwar",
  lokharic: "iokharic",
  vassilik: "davek",
  aetherion: "celestial",
  netherion: "infernal",
  cirth: "thorass",
  abjadi: "qijomi",
  dagrun: "elderfuthark",
  neksapic: "meroiticdemotic",
  hanji: "scrapbookchinese",
  qualith: "maraseye",
  uluuthkai: "arciela",
  tirsu: "pulsian",
  cuneus: "notocuneiform",
  mycana: "notolinearb",
  lepontic: "notoolditalic",
  nekhenic: "notohieroglyphs",
};

const ALPHABET = "abcdefghijklmnopqrstuvwxyz";
const LETTER = /\p{L}/u;

export function fontForScript(scriptKey) {
  if (!scriptKey) return null;
  const overrides = game.settings.get(MODULE_ID, SETTINGS.scriptFonts) ?? {};
  const id = overrides[scriptKey] ?? SCRIPT_DEFAULT_FONT[scriptKey];
  return id && FONTS[id] ? { id, ...FONTS[id] } : null;
}

/** The font for a language's script, or null for unwritten or unmapped scripts. */
export function fontForLanguage(langKey) {
  return fontForScript(scriptOf(langKey)?.key);
}

/**
 * Turns a scrambled word into what the font should draw (§7):
 * - cipher fonts draw Latin letters, so the word is kept (halved for logographic scripts);
 * - alphabet fonts map each letter to a code point;
 * - syllabic fonts draw one glyph per two letters, picked by hash.
 * @returns {((word: string) => string)|null}
 */
export function encoderFor(font, { logographic = false } = {}) {
  if (!font) return null;
  if (font.kind === "alphabet") {
    const pool = GLYPH_POOLS[font.pool];
    return (word) => [...word].map((ch) => {
      const i = ALPHABET.indexOf(ch.toLowerCase());
      return i < 0 ? (LETTER.test(ch) ? "" : ch) : String.fromCodePoint(pool[i % pool.length]);
    }).join("");
  }
  if (font.kind === "syllabic") {
    const pool = GLYPH_POOLS[font.pool];
    return (word) => {
      const count = Math.max(1, Math.ceil(word.length / 2));
      const rand = mulberry32(hash32(`glyph:${word.toLowerCase()}`));
      let out = "";
      for (let i = 0; i < count; i++) out += String.fromCodePoint(pool[Math.floor(rand() * pool.length)]);
      return out;
    };
  }
  if (logographic || font.logographic) return (word) => word.slice(0, Math.max(1, Math.ceil(word.length / 2)));
  return null;
}

/** Encoder for a language's script, honoring the script's own logographic flag. */
export function encoderForLanguage(langKey) {
  const script = scriptOf(langKey);
  return encoderFor(fontForScript(script?.key), { logographic: !!script?.logographic });
}

/** Global: matchAll only. */
const PUNCTUATION = /[^\p{L}\p{M}\s]+/gu;
const HAS_PUNCTUATION = /[^\p{L}\p{M}\s]/u;

/**
 * Wraps punctuation in `.pfl-punct` so it draws in the surrounding font. Several cipher fonts
 * draw sentence punctuation as boxes.
 */
export function isolatePunctuation(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    // Revealed words are already in the page's font.
    if (!node.parentElement?.closest(".pfl-revealed")) nodes.push(node);
  }
  for (const node of nodes) {
    const text = node.nodeValue;
    if (!HAS_PUNCTUATION.test(text)) continue;
    const frag = document.createDocumentFragment();
    let last = 0;
    for (const match of text.matchAll(PUNCTUATION)) {
      if (match.index > last) frag.append(text.slice(last, match.index));
      const span = document.createElement("span");
      span.className = "pfl-punct";
      span.textContent = match[0];
      frag.append(span);
      last = match.index + match[0].length;
    }
    if (last < text.length) frag.append(text.slice(last));
    node.replaceWith(frag);
  }
}

/** Applies a font to an element: family, plus size relative to the surrounding text. */
export function applyFont(el, font) {
  if (!font) return;
  el.style.fontFamily = `"${font.family}"`;
  const scale = (font.size / 150).toFixed(2);
  el.style.setProperty("--pfl-scale", scale);
  el.style.fontSize = `${scale}em`;
}
