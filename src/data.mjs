/**
 * Language registry: pf1.config.languages merged with the database export and the world's
 * per-language overrides (§4).
 */

import { MODULE_ID, SETTINGS } from "./const.mjs";
import { defaultPhonology } from "./phonology.mjs";
import DATA from "./data/languages.json" with { type: "json" };

/** @type {Map<string, object>} */
let registry = new Map();
/** Normalized name or key -> language key. */
let aliases = new Map();

export const keyOf = (name) => String(name ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");

const CATEGORY_ORDER = ["trade", "human", "racial", "outsider", "secret", "lost"];

function defaultRecognizable(lang) {
  if (!lang.tier) return true;
  return lang.tier === "common" && lang.state === "living";
}

/** Builds the registry. Call after pf1.config.languages is final (setup) and on config change. */
export function rebuild() {
  const overrides = game.settings.get(MODULE_ID, SETTINGS.languageConfig) ?? {};
  registry = new Map();
  aliases = new Map();
  for (const [key, configLabel] of Object.entries(pf1.config.languages ?? {})) {
    const data = DATA.languages[key] ?? {};
    const lang = {
      key,
      label: data.label ?? game.i18n.localize(configLabel),
      commonName: data.commonName ?? null,
      speakers: data.speakers ?? null,
      category: data.category ?? null,
      tier: data.tier ?? null,
      state: data.state ?? "living",
      family: data.family ?? null,
      familyLabel: data.familyLabel ?? null,
      script: data.script ?? null,
      dialects: data.dialects ?? [],
    };
    lang.defaults = { recognizable: defaultRecognizable(lang), phonology: defaultPhonology(lang) };
    const o = overrides[key] ?? {};
    lang.recognizable = o.recognizable ?? lang.defaults.recognizable;
    lang.phonology = o.phonology ?? lang.defaults.phonology;
    registry.set(key, lang);
    for (const name of [key, lang.label, lang.commonName, data.alias, game.i18n.localize(configLabel)]) {
      if (name) aliases.set(keyOf(name), key);
    }
  }
}

function ensure() {
  if (!registry.size) rebuild();
}

export function getLanguage(key) {
  ensure();
  return registry.get(key) ?? null;
}

/** Languages sorted by category, then label. */
export function allLanguages() {
  ensure();
  const rank = (c) => {
    const i = CATEGORY_ORDER.indexOf(c);
    return i < 0 ? CATEGORY_ORDER.length : i;
  };
  return [...registry.values()].sort((a, b) => rank(a.category) - rank(b.category) || a.label.localeCompare(b.label));
}

/** A language key from a key, label, common name, or free-text custom language; null if unknown. */
export function resolveKey(nameOrKey) {
  ensure();
  return aliases.get(keyOf(nameOrKey)) ?? null;
}

export function dialectOf(lang, dialectKey) {
  return lang?.dialects?.find((d) => d.key === dialectKey) ?? null;
}

/** "Khuzdul" or "Khuzdul (Duergan)". */
export function displayName(langKey, dialectKey) {
  const lang = getLanguage(langKey);
  const label = lang?.label ?? langKey;
  const dialect = dialectOf(lang, dialectKey);
  return dialect ? `${label} (${dialect.label})` : label;
}

export function scriptOf(langKey) {
  const key = getLanguage(langKey)?.script;
  return key ? { key, ...(DATA.scripts[key] ?? { label: key }) } : null;
}

let raceIndex = null;

/**
 * Bonus languages for a race item's name, from the database export. Case-insensitive; a name with
 * a parenthetical ("Dwarf (Duergar)") falls back to the part before it.
 */
export function raceBonusLanguages(raceName) {
  raceIndex ??= new Map(Object.entries(DATA.raceBonusLanguages).map(([name, codes]) => [name.toLowerCase(), codes]));
  const name = String(raceName ?? "").trim().toLowerCase();
  return raceIndex.get(name) ?? raceIndex.get(name.replace(/\s*\(.*$/, "")) ?? [];
}

export function categoryOrder() {
  return CATEGORY_ORDER;
}

/** Scripts with the languages written in them, sorted by label. */
export function allScripts() {
  ensure();
  const users = new Map();
  for (const lang of registry.values()) {
    if (!lang.script) continue;
    if (!users.has(lang.script)) users.set(lang.script, []);
    users.get(lang.script).push(lang);
  }
  return Object.entries(DATA.scripts)
    .map(([key, s]) => ({ key, label: s.label, logographic: !!s.logographic, languages: users.get(key) ?? [] }))
    .sort((a, b) => a.label.localeCompare(b.label));
}
