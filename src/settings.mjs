import { MODULE_ID, SETTINGS } from "./const.mjs";
import { LanguageConfigApp } from "./config-app.mjs";
import { ScriptConfigApp } from "./script-config-app.mjs";
import { RelationsConfigApp } from "./relations-app.mjs";
import { refreshTuning } from "./linguistics.mjs";
import { rebuild } from "./data.mjs";
import { refreshPicker, rerenderMessages } from "./chat.mjs";
import { rerenderWritten } from "./written.mjs";

export function registerSettings() {
  game.settings.register(MODULE_ID, SETTINGS.languageConfig, {
    scope: "world",
    config: false,
    type: Object,
    default: {},
    onChange: () => {
      rebuild();
      rerenderMessages();
      rerenderWritten();
      refreshPicker();
    },
  });

  game.settings.registerMenu(MODULE_ID, SETTINGS.configMenu, {
    name: "PFL.Config.Title",
    label: "PFL.Config.Open",
    hint: "PFL.Config.MenuHint",
    icon: "fa-solid fa-language",
    type: LanguageConfigApp,
    restricted: true,
  });

  game.settings.register(MODULE_ID, SETTINGS.scriptFonts, {
    scope: "world",
    config: false,
    type: Object,
    default: {},
    onChange: () => rerenderWritten(),
  });

  game.settings.registerMenu(MODULE_ID, SETTINGS.scriptMenu, {
    name: "PFL.Scripts.Title",
    label: "PFL.Scripts.Open",
    hint: "PFL.Scripts.MenuHint",
    icon: "fa-solid fa-scroll",
    type: ScriptConfigApp,
    restricted: true,
  });

  /** Tuning changes what readers see: re-read the cache, then redraw. */
  const retune = () => {
    refreshTuning();
    rerenderMessages();
    rerenderWritten();
  };

  game.settings.register(MODULE_ID, SETTINGS.relations, {
    scope: "world",
    config: false,
    type: Object,
    default: {},
    onChange: retune,
  });

  game.settings.registerMenu(MODULE_ID, SETTINGS.relationsMenu, {
    name: "PFL.Relations.Title",
    label: "PFL.Relations.Open",
    hint: "PFL.Relations.MenuHint",
    icon: "fa-solid fa-diagram-project",
    type: RelationsConfigApp,
    restricted: true,
  });

  game.settings.register(MODULE_ID, SETTINGS.comprehendChecks, {
    name: "PFL.Settings.ComprehendChecks.Name",
    hint: "PFL.Settings.ComprehendChecks.Hint",
    scope: "world",
    config: true,
    type: Boolean,
    default: true,
    onChange: retune,
  });

  game.settings.register(MODULE_ID, SETTINGS.failBadly, {
    name: "PFL.Settings.FailBadly.Name",
    hint: "PFL.Settings.FailBadly.Hint",
    scope: "world",
    config: true,
    type: String,
    choices: {
      none: "PFL.Settings.FailBadly.None",
      misheard: "PFL.Settings.FailBadly.Misheard",
    },
    default: "none",
    onChange: retune,
  });

  game.settings.register(MODULE_ID, SETTINGS.revealGist, {
    name: "PFL.Settings.RevealGist.Name",
    hint: "PFL.Settings.RevealGist.Hint",
    scope: "world",
    config: true,
    type: new foundry.data.fields.NumberField({ min: 0, max: 1, step: 0.05, initial: 0.4, nullable: false }),
    default: 0.4,
    onChange: retune,
  });

  game.settings.register(MODULE_ID, SETTINGS.revealSpecific, {
    name: "PFL.Settings.RevealSpecific.Name",
    hint: "PFL.Settings.RevealSpecific.Hint",
    scope: "world",
    config: true,
    type: new foundry.data.fields.NumberField({ min: 0, max: 1, step: 0.05, initial: 0.65, nullable: false }),
    default: 0.65,
    onChange: retune,
  });

  game.settings.register(MODULE_ID, SETTINGS.identifyOffset, {
    name: "PFL.Settings.IdentifyOffset.Name",
    hint: "PFL.Settings.IdentifyOffset.Hint",
    scope: "world",
    config: true,
    type: new foundry.data.fields.NumberField({ min: 0, max: 30, step: 1, initial: 10, nullable: false, integer: true }),
    default: 10,
    onChange: retune,
  });

  game.settings.register(MODULE_ID, SETTINGS.wrongWordSplit, {
    name: "PFL.Settings.WrongWordSplit.Name",
    hint: "PFL.Settings.WrongWordSplit.Hint",
    scope: "world",
    config: true,
    type: new foundry.data.fields.NumberField({ min: 0, max: 1, step: 0.1, initial: 0.5, nullable: false }),
    default: 0.5,
    onChange: retune,
  });

  game.settings.register(MODULE_ID, SETTINGS.lastLanguage, {
    scope: "client",
    config: false,
    type: String,
    default: "",
  });
}
