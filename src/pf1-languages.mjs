import { MODULE_ID } from "./const.mjs";
import { registerSettings } from "./settings.mjs";
import { registerChatHooks, refreshPicker, rerenderMessages } from "./chat.mjs";
import { registerDialectHooks } from "./dialects.mjs";
import { registerWrittenHooks, renderWritten, rerenderWritten } from "./written.mjs";
import { fontForLanguage } from "./scripts.mjs";
import { allLanguages, displayName, getLanguage, rebuild, resolveKey } from "./data.mjs";
import { isIlliterate, knownLanguages, spokenUnderstanding, viewerActor } from "./knowledge.mjs";
import { markLongRest, periodKey, refreshTuning, spokenDC } from "./linguistics.mjs";
import { decipher } from "./decipher.mjs";
import { spokenTier, spokenView, writtenTier, writtenView } from "./views.mjs";
import { displayHTML } from "./render.mjs";
import { scrambleWord } from "./scramble.mjs";

Hooks.once("init", () => {
  registerSettings();
  registerChatHooks();
  registerDialectHooks();
  registerWrittenHooks();
});

// pf1.config.languages is final once init has run (other modules replace it there).
Hooks.once("setup", () => rebuild());

Hooks.once("ready", () => {
  game.modules.get(MODULE_ID).api = {
    getLanguage,
    allLanguages,
    resolveKey,
    displayName,
    knownLanguages,
    spokenUnderstanding,
    spokenTier,
    spokenView,
    spokenDC,
    writtenTier,
    writtenView,
    decipher,
    periodKey,
    markLongRest,
    isIlliterate,
    fontForLanguage,
    renderWritten,
    viewerActor,
    displayHTML,
    scrambleWord,
    refresh: () => {
      rebuild();
      refreshTuning();
      rerenderMessages();
      rerenderWritten();
      refreshPicker();
    },
  };
});
