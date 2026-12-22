/**
 * Who understands what (§5): the viewer actor, known languages, dialects, magic and literacy.
 * The tier a viewer sees is decided in views.mjs.
 */

import { FLAG_DIALECTS, GRANT_FLAG, ILLITERATE_FLAG, LITERATE_FLAG, MAGIC_FLAGS, MODULE_ID } from "./const.mjs";
import { allLanguages, getLanguage, keyOf, resolveKey } from "./data.mjs";

/** The actor whose knowledge decides this client's view; null for the GM and for character-less users. */
export function viewerActor() {
  if (game.user.isGM) return null;
  return game.user.character ?? null;
}

/** @returns {Set<string>} language keys */
export function knownLanguages(actor) {
  const out = new Set();
  if (!actor) return out;
  for (const raw of actor.system?.traits?.languages?.total ?? []) {
    out.add(resolveKey(raw) ?? keyOf(raw));
  }
  for (const flags of Object.values(actor.itemFlags?.dictionary ?? {})) {
    const value = flags?.[GRANT_FLAG];
    if (!value) continue;
    for (const part of String(value).split(",")) {
      const key = resolveKey(part.trim());
      if (key) out.add(key);
    }
  }
  return out;
}

/** "tongues", "comprehendLanguages", or null. */
export function magicOf(actor) {
  if (!actor?.hasItemBooleanFlag) return null;
  return MAGIC_FLAGS.find((flag) => actor.hasItemBooleanFlag(flag)) ?? null;
}

/**
 * The dialect keys an actor speaks in a language (§5.5), or null for a language without dialects.
 * None stored means the first dialect in the language's list (ruling of 2026-11-17).
 */
export function actorDialects(actor, langKey) {
  const dialects = getLanguage(langKey)?.dialects;
  if (!dialects?.length) return null;
  const stored = actor?.getFlag?.(MODULE_ID, FLAG_DIALECTS)?.[langKey];
  const list = Array.isArray(stored) ? stored.filter((k) => dialects.some((d) => d.key === k)) : [];
  return list.length ? list : [dialects[0].key];
}

/**
 * How an actor understands speech in a language.
 * @returns {"known"|"magic"|"dialect"|"none"}  "dialect": knows the language, not this dialect.
 */
export function spokenUnderstanding(actor, langKey, dialectKey) {
  if (!actor) return "none";
  if (knownLanguages(actor).has(langKey)) {
    const dialects = dialectKey ? actorDialects(actor, langKey) : null;
    if (!dialects || dialects.includes(dialectKey)) return "known";
    return magicOf(actor) ? "magic" : "dialect";
  }
  return magicOf(actor) ? "magic" : "none";
}

/** Illiterate unless a `literate` flag overrides it (§10.8). */
export function isIlliterate(actor) {
  if (!actor?.hasItemBooleanFlag) return false;
  return actor.hasItemBooleanFlag(ILLITERATE_FLAG) && !actor.hasItemBooleanFlag(LITERATE_FLAG);
}

/** Whether the actor knows another language written in the same script (§10.6). */
export function knowsScriptOf(actor, langKey) {
  const script = getLanguage(langKey)?.script;
  if (!script || !actor) return false;
  for (const key of knownLanguages(actor)) {
    if (getLanguage(key)?.script === script) return true;
  }
  return false;
}

/** The actor speaking for this client: the chat speaker's actor, else the user's character. */
export function speakingActor() {
  const speaker = ChatMessage.implementation.getSpeaker();
  return ChatMessage.implementation.getSpeakerActor(speaker) ?? game.user.character ?? null;
}

/**
 * Picker entries for a speaker (§5.3): one per known language, or one per set dialect.
 * The GM and Tongues get every language; dead languages are offered only to the GM.
 * @returns {{value: string, label: string, group: string, lang: object, dialect: object|null}[]}
 */
export function speakableOptions(actor) {
  const everything = game.user.isGM || magicOf(actor) === "tongues";
  const known = knownLanguages(actor);
  const out = [];
  for (const lang of allLanguages()) {
    if (!everything && !known.has(lang.key)) continue;
    if (lang.state === "dead" && !game.user.isGM) continue;
    const group = lang.state === "dead" ? "dead" : (lang.category ?? "other");
    const dialects = game.user.isGM ? lang.dialects.map((d) => d.key) : actorDialects(actor, lang.key);
    if (game.user.isGM || !dialects) out.push({ value: lang.key, label: lang.label, group, lang, dialect: null });
    for (const key of dialects ?? []) {
      const dialect = lang.dialects.find((d) => d.key === key);
      if (dialect) out.push({ value: `${lang.key}|${key}`, label: `${lang.label} (${dialect.label})`, group, lang, dialect });
    }
  }
  return out;
}
