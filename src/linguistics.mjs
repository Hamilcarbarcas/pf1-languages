/**
 * Linguistics under Astora's house rules (§10): DCs, relations, unlocks, stored results and the
 * tiers they map to. Rendering and rolling live elsewhere; this module only decides.
 */

import { FLAG_HEARD, FLAG_READ, FLAG_RESTS, MODULE_ID, SETTINGS, SKILL, UNLOCK_FLAG } from "./const.mjs";
import { getLanguage, raceBonusLanguages } from "./data.mjs";
import { actorDialects, knownLanguages } from "./knowledge.mjs";

/* -------------------------------------------- */
/*  Tuning (world settings, cached)              */
/* -------------------------------------------- */

const TUNING_KEYS = [
  SETTINGS.comprehendChecks,
  SETTINGS.failBadly,
  SETTINGS.revealGist,
  SETTINGS.revealSpecific,
  SETTINGS.identifyOffset,
  SETTINGS.wrongWordSplit,
  SETTINGS.relations,
];

let tuningCache = null;

/** Re-reads the tuning settings. Rendering reads them per word, so they're cached. */
export function refreshTuning() {
  tuningCache = Object.fromEntries(TUNING_KEYS.map((key) => [key, game.settings.get(MODULE_ID, key)]));
}

export function tuning() {
  if (!tuningCache) refreshTuning();
  return tuningCache;
}

/* -------------------------------------------- */
/*  The character                                */
/* -------------------------------------------- */

// Skills are items in PF1 v12; getSkillInfo gives the skill's prepared data, or null.
export function linguisticsRanks(actor) {
  return Number(actor?.getSkillInfo?.(SKILL)?.rank) || 0;
}

export function linguisticsMod(actor) {
  return Number(actor?.getSkillInfo?.(SKILL)?.mod) || 0;
}

/** Signature Skill or Rogue's Edge for Linguistics: the boolean flag first, the item name second. */
export function hasUnlock(actor) {
  if (!actor) return false;
  if (actor.hasItemBooleanFlag?.(UNLOCK_FLAG)) return true;
  return !!actor.items?.some((i) => /^(signature skill|rogue['’]?s edge)\b.*linguistics/i.test(i.name ?? ""));
}

/** The race's bonus languages (§10.1: untrained use and a +2 racial bonus to comprehend). */
export function raceLanguagesOf(actor) {
  const race = actor?.itemTypes?.race?.[0];
  return race ? raceBonusLanguages(race.name) : [];
}

/** Linguistics is trained-only, except for the race's bonus languages (§10.1, §10.5). */
export function canAttempt(actor, langKey) {
  if (!actor) return false;
  return linguisticsRanks(actor) > 0 || raceLanguagesOf(actor).includes(langKey);
}

/* -------------------------------------------- */
/*  The day: long rest to long rest              */
/* -------------------------------------------- */

/** How many long rests an actor remembers. Speech from before the oldest loses its stored reading. */
const REST_MARKS_KEPT = 100;

/** Two marks this close together are one rest reported twice (Rest Manager and the PF1 sheet). */
const REST_MARK_MERGE_MS = 60_000;

/** An actor's long rests, as real-time milliseconds, oldest first. */
export function restMarks(actor) {
  const marks = actor?.getFlag?.(MODULE_ID, FLAG_RESTS);
  return Array.isArray(marks) ? marks : [];
}

/**
 * The actor's day at a real time (§10.4): a spoken result holds until their next long rest.
 * Keyed by the long rest that started it, `r0` before the first. Real time, not the world clock,
 * so a rest that doesn't move the clock still ends the day.
 */
export function periodKey(actor, time = Date.now()) {
  let last = 0;
  for (const mark of restMarks(actor)) if (mark <= time && mark > last) last = mark;
  return `r${last}`;
}

/** Whether `time` falls in the actor's current day: no long rest since. */
export function inCurrentPeriod(actor, time) {
  return periodKey(actor, time) === periodKey(actor);
}

/** Starts the actor's new day. */
export async function markLongRest(actor, time = Date.now()) {
  const marks = restMarks(actor);
  if (marks.length && Math.abs(time - marks.at(-1)) < REST_MARK_MERGE_MS) return;
  await actor.setFlag(MODULE_ID, FLAG_RESTS, [...marks, time].slice(-REST_MARKS_KEPT));
}

/* -------------------------------------------- */
/*  Relations and DCs (§10.2)                    */
/* -------------------------------------------- */

export const DIALECT_DC = 5;
export const FAMILY_DC = 20;
export const FAMILY_DEAD_DC = 25;
export const UNRELATED_DC = 30;

/** A dialect's id in the relations table. */
export const dialectId = (langKey, dialectKey) => `${langKey}:${dialectKey}`;

/** The relations table key for a pair, either order. */
export const relationKey = (a, b) => [a, b].sort().join("|");

/** The GM's DC for a pair, or null. */
export function relationDC(a, b) {
  const value = Number(tuning()[SETTINGS.relations]?.[relationKey(a, b)]);
  return Number.isFinite(value) && value > 0 ? value : null;
}

/** DC to comprehend `heard` for a speaker of `known`. */
export function languageDC(heard, known) {
  const override = relationDC(heard, known);
  if (override != null) return override;
  const h = getLanguage(heard);
  const k = getLanguage(known);
  if (h?.family && h.family === k?.family) return h.state === "dead" ? FAMILY_DEAD_DC : FAMILY_DC;
  return UNRELATED_DC;
}

/** The spoken DC for an actor: the easiest route from anything they speak. */
export function spokenDC(actor, langKey, dialectKey) {
  const known = knownLanguages(actor);
  if (known.has(langKey)) {
    let best = Infinity;
    for (const mine of actorDialects(actor, langKey) ?? []) {
      best = Math.min(best, relationDC(dialectId(langKey, dialectKey), dialectId(langKey, mine)) ?? DIALECT_DC);
    }
    return Number.isFinite(best) ? best : DIALECT_DC;
  }
  let best = Infinity;
  for (const key of known) best = Math.min(best, languageDC(langKey, key));
  return Number.isFinite(best) ? best : UNRELATED_DC;
}

/* -------------------------------------------- */
/*  Spoken results (§10.3, §10.4)                */
/* -------------------------------------------- */

/** Where an actor's spoken result is stored: per language, or per dialect of a language they speak. */
export function heardKey(actor, langKey, dialectKey) {
  return dialectKey && knownLanguages(actor).has(langKey) ? `${langKey}~${dialectKey}` : langKey;
}

export function heardResult(actor, key, period) {
  return actor?.getFlag?.(MODULE_ID, FLAG_HEARD)?.[key]?.[period] ?? null;
}

/**
 * The total a stored result is worth now (§10.4): the better of the stored total and the same
 * d20 with today's modifier, plus the racial +2. 15 ranks with the unlock takes 10 after rolling.
 */
export function spokenTotal(actor, langKey, stored) {
  const racial = raceLanguagesOf(actor).includes(langKey) ? 2 : 0;
  const mod = linguisticsMod(actor) + racial;
  let total = Number(stored.total) + racial;
  if (Number.isFinite(Number(stored.d20)) && stored.d20 !== null) total = Math.max(total, Number(stored.d20) + mod);
  if (linguisticsRanks(actor) >= 15 && hasUnlock(actor)) total = Math.max(total, 10 + mod);
  return total;
}

/** The spoken tier for a total against a DC (§10.3). */
export function spokenOutcome(total, dc) {
  const margin = total - dc;
  if (margin >= 10) return "full";
  if (margin >= 5) return "specific";
  if (margin >= 0) return "gist";
  if (margin >= -5) return "misheard";
  return tuning()[SETTINGS.failBadly] === "misheard" ? "misunderstood" : "none";
}

/** Whether a total names the language (§10.6). */
export function identifies(total, dc) {
  return total >= dc - (Number(tuning()[SETTINGS.identifyOffset]) || 0);
}

/* -------------------------------------------- */
/*  Written results (§10.5)                      */
/* -------------------------------------------- */

/** +2 for each language the actor knows that shares the script. */
export function scriptBonus(actor, langKey) {
  const script = getLanguage(langKey)?.script;
  if (!script) return 0;
  let count = 0;
  for (const key of knownLanguages(actor)) {
    if (key !== langKey && getLanguage(key)?.script === script) count++;
  }
  return 2 * count;
}

export function readResult(actor, textId) {
  if (!textId) return null;
  return actor?.getFlag?.(MODULE_ID, FLAG_READ)?.[textId] ?? null;
}

/** The written tier for a stored result. Writing tops out at gist without the 10-rank unlock. */
export function writtenOutcome(actor, result, dc) {
  if (result.total >= dc) {
    return result.total >= dc + 10 && linguisticsRanks(actor) >= 10 && hasUnlock(actor) ? "full" : "gist";
  }
  return result.falseConclusion ? "misheard" : "none";
}

/* -------------------------------------------- */
/*  Reveal sizes (§11)                           */
/* -------------------------------------------- */

/** Reveal options for a partial tier, or null. */
export function revealFor(tier) {
  const t = tuning();
  const gist = Number(t[SETTINGS.revealGist]) || 0;
  const split = Number(t[SETTINGS.wrongWordSplit]) || 0;
  switch (tier) {
    case "specific": return { fraction: Number(t[SETTINGS.revealSpecific]) || 0, wrongShare: 0, split };
    case "gist": return { fraction: gist, wrongShare: 0, split };
    case "misheard": return { fraction: gist, wrongShare: 1 / 3, split };
    case "misunderstood": return { fraction: gist, wrongShare: 2 / 3, split };
    default: return null;
  }
}
