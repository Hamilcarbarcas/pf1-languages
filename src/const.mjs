export const MODULE_ID = "pf1-languages";

/** Wraps a word that passes through untranslated (§6.3). */
export const NAME_CLASS = "pfl-name";

/** Marks written text in a language (§9.1). Carries data-lang, data-lang-dc, data-lang-id. */
export const WRITTEN_CLASS = "pfl-written";

export const SETTINGS = {
  languageConfig: "languageConfig",
  configMenu: "configMenu",
  lastLanguage: "lastLanguage",
  scriptFonts: "scriptFonts",
  scriptMenu: "scriptMenu",
  relations: "relations",
  relationsMenu: "relationsMenu",
  comprehendChecks: "comprehendChecks",
  failBadly: "failBadly",
  revealGist: "revealGist",
  revealSpecific: "revealSpecific",
  identifyOffset: "identifyOffset",
  wrongWordSplit: "wrongWordSplit",
};

/** Actor flag: `{ [langKey]: dialectKey[] }` (§5.5). */
export const FLAG_DIALECTS = "dialects";

/** PF1 item boolean flags for magical understanding (§5.2). */
export const MAGIC_FLAGS = ["comprehendLanguages", "tongues"];

/** PF1 item boolean flags for literacy (§10.8). */
export const ILLITERATE_FLAG = "illiterate";
export const LITERATE_FLAG = "literate";

/** PF1 item dictionary flag granting languages, comma-separated keys or names (§5.2). */
export const GRANT_FLAG = "grantLanguage";

/** Chat commands whose text can carry a language (§8). */
export const LANGUAGE_COMMANDS = new Set(["none", "ic", "ooc", "whisper", "reply", "gm", "players"]);

/** Actor flag: `{ [heardKey]: { [periodKey]: { d20, total, messageId } } }` (§10.4). */
export const FLAG_HEARD = "heard";

/** Actor flag: the actor's long rests, real-time milliseconds, oldest first (§10.4). */
export const FLAG_RESTS = "rests";

/** Actor flag: `{ [textId]: { lang, total, dc, falseConclusion, attempts } }` (§10.5). */
export const FLAG_READ = "read";

/** pf1-roll-requests embed slot for the comprehension check (§10.4). */
export const COMPREHEND_SLOT = "pfl-comprehend";

export const ROLL_REQUESTS_ID = "pf1-roll-requests";

/** Linguistics: PF1 v12's skill id (a skill item), also the skill named in roll requests. */
export const SKILL = "linguistics";

/** PF1 item boolean flag for the Linguistics skill unlock (Signature Skill, Rogue's Edge). */
export const UNLOCK_FLAG = "signatureSkillLinguistics";

/** Tiers that show a partial reading (§10.3, §11). */
export const PARTIAL_TIERS = new Set(["specific", "gist", "misheard", "misunderstood"]);
