/**
 * Syllable presets for the scrambler, and the default preset per language (§6.2).
 * Lists mix one-, two- and three-plus-letter syllables so any word length can be filled.
 */

export const PRESETS = {
  guttural: {
    label: "Guttural",
    syllables: ["kh", "gr", "dur", "zak", "bar", "gun", "thr", "uk", "az", "dor", "kaz", "mor", "grim", "ag", "ur",
      "dh", "ruk", "bok", "hal", "nar", "ek", "drum", "gad", "rok", "zul", "bur", "k", "g", "d", "ar", "um", "o"],
  },
  flowing: {
    label: "Flowing",
    syllables: ["la", "el", "ith", "ae", "ri", "nel", "sil", "va", "lor", "ien", "tha", "il", "an", "ma", "ra", "li",
      "en", "sae", "dil", "or", "ea", "quel", "fin", "ny", "a", "e", "i", "lis", "mir", "thal", "n", "l"],
  },
  sibilant: {
    label: "Sibilant",
    syllables: ["ss", "sha", "vex", "ith", "isk", "zar", "sar", "ess", "thas", "ix", "rha", "sul", "ka", "vor", "sz",
      "yss", "esh", "tir", "axa", "is", "on", "ha", "rix", "s", "x", "ur", "ash", "sik", "vash", "ek", "a", "i"],
  },
  harsh: {
    label: "Harsh",
    syllables: ["kra", "zul", "ghul", "vor", "ath", "rak", "xul", "gor", "baz", "dra", "nok", "thak", "ur", "ka", "zz",
      "rag", "mok", "gash", "tor", "vak", "az", "ra", "k", "x", "ul", "gro", "sht", "mag", "rex", "ek", "a", "u"],
  },
  liquid: {
    label: "Liquid",
    syllables: ["lo", "ul", "mar", "wae", "shu", "oom", "lu", "ra", "ae", "ol", "wa", "ne", "ru", "mel", "o", "u",
      "ee", "lan", "sho", "pel", "um", "nou", "ilo", "wu", "a", "ma", "lur", "ri", "oa", "l", "m", "w"],
  },
  airy: {
    label: "Airy",
    syllables: ["fi", "hes", "ae", "wy", "shi", "whi", "fe", "sy", "ii", "hei", "so", "ve", "fae", "is", "e", "ya",
      "hu", "ce", "phi", "oo", "wi", "se", "ash", "fl", "ira", "sae", "i", "ze", "hy", "h", "f", "s"],
  },
  clicking: {
    label: "Clicking",
    syllables: ["tk", "xa", "q'", "ik", "ak", "tch", "kek", "yip", "ka", "ip", "ch", "ti", "ok", "gik", "xi", "kr",
      "yak", "tok", "i", "k", "t", "rik", "kka", "ak'", "qa", "ept", "zik", "tt", "op", "a", "x", "ki"],
  },
  sonorous: {
    label: "Sonorous",
    syllables: ["om", "ar", "ven", "ul", "sa", "ael", "lum", "or", "ia", "rae", "aur", "on", "el", "ha", "um", "se",
      "ran", "ius", "a", "o", "mae", "iel", "ora", "lu", "cor", "an", "vin", "hal", "em", "e", "n", "m"],
  },
  northern: {
    label: "Northern (human)",
    syllables: ["ein", "ber", "sch", "ung", "ach", "dag", "hal", "stein", "ri", "ger", "en", "wald", "fr", "ost",
      "mund", "ar", "lo", "heim", "ka", "er", "ul", "rik", "ve", "tt", "au", "bra", "gr", "o", "n", "st", "e", "a"],
  },
  classical: {
    label: "Classical (human)",
    syllables: ["ta", "ve", "ri", "nus", "al", "cor", "di", "em", "ius", "ra", "pol", "o", "te", "ca", "lum", "ser",
      "an", "is", "du", "men", "a", "ex", "vi", "to", "ae", "sa", "us", "po", "lo", "e", "i", "s"],
  },
  desert: {
    label: "Desert (human)",
    syllables: ["al", "sha", "qa", "bir", "um", "ka", "ash", "ra", "isr", "du", "nab", "ib", "ha", "mu", "zar", "an",
      "tu", "sep", "ir", "ab", "ki", "ta", "ur", "sin", "a", "u", "i", "het", "mes", "kar", "q", "z"],
  },
  eastern: {
    label: "Eastern (human)",
    syllables: ["shi", "ka", "ro", "no", "ta", "ji", "ko", "ru", "ma", "to", "ri", "ha", "ki", "su", "n", "ya", "mo",
      "na", "se", "yo", "ku", "ra", "tsu", "e", "o", "a", "i", "chi", "wa", "ga", "ho", "mi"],
  },
  steppe: {
    label: "Steppe (human)",
    syllables: ["khan", "bat", "or", "ul", "dar", "tem", "jin", "sur", "ge", "ba", "tu", "mur", "khu", "al", "ts",
      "ch", "ai", "ar", "bo", "ng", "an", "er", "sa", "u", "o", "e", "ak", "kh", "sh", "ol", "g", "t"],
  },
  isles: {
    label: "Isles (human)",
    syllables: ["ach", "bh", "ean", "dun", "mor", "ail", "gh", "lin", "cai", "rh", "o", "ia", "bran", "ny", "dh",
      "tair", "mh", "ae", "fion", "ll", "a", "e", "eas", "ui", "cr", "gw", "an", "ow", "dd", "in", "n", "r"],
  },
};

/** Explicit defaults; take priority over family and category. */
const LANGUAGE_DEFAULTS = {
  common: "classical", undercommon: "northern", thievescant: "classical", bloodstonecreole: "classical",
  aekamian: "desert", akkadian: "desert", reikstein: "northern", norskar: "northern", nekhari: "desert",
  shinjiro: "eastern", dathiri: "steppe", neksapi: "steppe", gaelain: "isles", silvaran: "isles",
  allisan: "desert", lurien: "isles",
  khuzdul: "guttural", daraktan: "harsh", ghukliak: "clicking", gnim: "sonorous", jotun: "guttural",
  lakthun: "clicking", yipyak: "clicking", keqtal: "clicking", trollspeak: "guttural", quevquel: "harsh",
  aquan: "liquid", auran: "airy", ignan: "harsh", terran: "guttural", abyssal: "harsh", infernal: "harsh",
  celestial: "sonorous", sylvan: "flowing", jannti: "sibilant", necril: "sonorous", protean: "airy",
  aklo: "harsh", qualith: "liquid", uluthin: "liquid", giththuun: "sibilant",
};

const FAMILY_DEFAULTS = {
  eldraic: "flowing", aklav: "sibilant", untheric: "desert", alternic: "classical", netherese: "sonorous",
  neksapi: "steppe", gaelain: "isles", barazuth: "harsh", common: "classical",
};

const CATEGORY_DEFAULTS = {
  trade: "classical", human: "classical", racial: "guttural", outsider: "sonorous", secret: "sibilant", lost: "sonorous",
};

export function defaultPhonology(lang) {
  return LANGUAGE_DEFAULTS[lang.key]
    ?? FAMILY_DEFAULTS[lang.family]
    ?? CATEGORY_DEFAULTS[lang.category]
    ?? "classical";
}

export function syllablesFor(presetId) {
  return (PRESETS[presetId] ?? PRESETS.classical).syllables;
}
