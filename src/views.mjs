/**
 * The tier resolver (§10.7): what one reader makes of one piece of text, from what they know,
 * magic, literacy, recognizable languages and stored Linguistics results.
 *
 * A view is `{ tier, how, seed? }`:
 * - tier: "full", "specific", "gist", "misheard", "misunderstood", "identified" or "none";
 * - how: why ("known", "magic", "dialect", "linguistics", "recognized", "script", "illiterate",
 *   "gm", "none");
 * - seed: reader and text, for the partial reveal (§11.1).
 */

import { PARTIAL_TIERS } from "./const.mjs";
import { getLanguage } from "./data.mjs";
import { isIlliterate, knownLanguages, knowsScriptOf, magicOf, spokenUnderstanding, viewerActor } from "./knowledge.mjs";
import {
  heardKey, heardResult, identifies, readResult, revealFor, spokenDC, spokenOutcome, spokenTotal,
  periodKey, writtenOutcome,
} from "./linguistics.mjs";

export const isPartial = (view) => PARTIAL_TIERS.has(view?.tier);

/** Reveal options for scrambleElement, or null when nothing is revealed. */
export function revealOptions(view) {
  const reveal = revealFor(view?.tier);
  return reveal ? { ...reveal, seed: view.seed ?? "" } : null;
}

/* -------------------------------------------- */
/*  Spoken                                       */
/* -------------------------------------------- */

/**
 * What `actor` makes of speech.
 * @param {Actor|null} actor
 * @param {string} langKey
 * @param {string|null} dialectKey
 * @param {object} [opts]
 * @param {number} [opts.time]    When the speech was heard (real-time ms, the message timestamp); defaults to now.
 * @param {string} [opts.textId]  The message, for the reveal seed.
 */
export function spokenView(actor, langKey, dialectKey, { time, textId = "" } = {}) {
  const how = spokenUnderstanding(actor, langKey, dialectKey);
  if (how === "known" || how === "magic") return { tier: "full", how };
  const recognized = how === "dialect" || !!getLanguage(langKey)?.recognizable;
  const base = { tier: recognized ? "identified" : "none", how };
  if (!actor) return base;

  const stored = heardResult(actor, heardKey(actor, langKey, dialectKey), periodKey(actor, time ?? Date.now()));
  if (!stored) return base;
  const dc = spokenDC(actor, langKey, dialectKey);
  const total = spokenTotal(actor, langKey, stored);
  let tier = spokenOutcome(total, dc);
  if (tier === "none" && (recognized || identifies(total, dc))) tier = "identified";
  return { tier, how: how === "dialect" ? "dialect" : "linguistics", seed: `${actor.id}:${textId}`, dc, total };
}

/** The view for this client: the GM reads everything. */
export function spokenTier(langKey, dialectKey, opts = {}) {
  if (game.user.isGM) return { tier: "full", how: "gm" };
  return spokenView(viewerActor(), langKey, dialectKey, opts);
}

/* -------------------------------------------- */
/*  Written                                      */
/* -------------------------------------------- */

/**
 * What `actor` makes of writing. Tongues doesn't read; Comprehend Languages does.
 * @param {Actor|null} actor
 * @param {string} langKey
 * @param {object} [opts]
 * @param {string} [opts.textId]  The passage's `data-lang-id`, where its result is stored.
 * @param {number} [opts.dc]      The passage's decipher DC.
 */
export function writtenView(actor, langKey, { textId, dc } = {}) {
  if (isIlliterate(actor)) return { tier: "none", how: "illiterate" };
  if (actor && knownLanguages(actor).has(langKey)) return { tier: "full", how: "known" };
  if (magicOf(actor) === "comprehendLanguages") return { tier: "full", how: "magic" };
  const recognized = !!getLanguage(langKey)?.recognizable;
  const base = recognized
    ? { tier: "identified", how: "recognized" }
    : { tier: "none", how: knowsScriptOf(actor, langKey) ? "script" : "none" };

  const result = readResult(actor, textId);
  if (!result) return base;
  const against = Number.isFinite(dc) ? dc : Number(result.dc);
  let tier = writtenOutcome(actor, result, against);
  if (tier === "none") {
    if (!recognized && !identifies(result.total, against)) return { ...base, attempted: true };
    tier = "identified";
  }
  return { tier, how: "linguistics", seed: `${actor.id}:${textId}`, attempted: true };
}

/** The view for this client. `asReader` previews as a character who reads no languages. */
export function writtenTier(langKey, { asReader = false, textId, dc } = {}) {
  if (game.user.isGM && !asReader) return { tier: "full", how: "gm" };
  return writtenView(asReader ? null : viewerActor(), langKey, { textId, dc });
}
