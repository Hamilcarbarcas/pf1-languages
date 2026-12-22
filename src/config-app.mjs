/**
 * Language configuration window (§4.3): per-language recognizable toggle and syllable preset,
 * with a live sample line. Only values that differ from the defaults are stored.
 */

import { MODULE_ID, SETTINGS } from "./const.mjs";
import { allLanguages, categoryOrder, scriptOf } from "./data.mjs";
import { PRESETS, syllablesFor } from "./phonology.mjs";
import { newState, scrambleText } from "./scramble.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

function sample(langKey, presetId) {
  const text = game.i18n.localize("PFL.Config.SampleText");
  return scrambleText(text, { seedKey: langKey, syllables: syllablesFor(presetId), spoken: true, state: newState() });
}

export class LanguageConfigApp extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "pfl-language-config",
    tag: "form",
    classes: ["pfl-config-app"],
    window: { title: "PFL.Config.Title", icon: "fa-solid fa-language", resizable: true },
    position: { width: 860, height: 680 },
    form: { handler: LanguageConfigApp.#onSubmit, closeOnSubmit: true },
    actions: { resetDefaults: LanguageConfigApp.#onReset },
  };

  static PARTS = {
    form: { template: `modules/${MODULE_ID}/src/templates/config.hbs`, scrollable: [".pfl-config-list"] },
    footer: { template: "templates/generic/form-footer.hbs" },
  };

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const presets = Object.fromEntries(Object.entries(PRESETS).map(([id, p]) => [id, p.label]));
    const groups = new Map();
    for (const lang of allLanguages()) {
      const group = lang.category ?? "other";
      if (!groups.has(group)) groups.set(group, []);
      const meta = [
        lang.tier ? game.i18n.localize(`PFL.Tier.${lang.tier}`) : null,
        lang.state === "dead" ? game.i18n.localize("PFL.Dead") : null,
        lang.familyLabel ? game.i18n.format("PFL.Config.Family", { family: lang.familyLabel }) : null,
        lang.script ? game.i18n.format("PFL.Config.Script", { script: scriptOf(lang.key)?.label ?? lang.script }) : null,
        lang.dialects.length ? game.i18n.format("PFL.Config.Dialects", { count: lang.dialects.length }) : null,
      ].filter(Boolean).join(" · ");
      groups.get(group).push({
        key: lang.key,
        label: lang.label,
        commonName: lang.commonName,
        meta,
        recognizable: lang.recognizable,
        phonology: lang.phonology,
        sample: sample(lang.key, lang.phonology),
      });
    }
    const order = [...categoryOrder(), "other"];
    return Object.assign(context, {
      presets,
      groups: [...groups.entries()]
        .sort(([a], [b]) => order.indexOf(a) - order.indexOf(b))
        .map(([key, languages]) => ({ label: game.i18n.localize(`PFL.Category.${key}`), languages })),
      buttons: [
        { type: "button", action: "resetDefaults", icon: "fa-solid fa-rotate-left", label: "PFL.Config.Reset" },
        { type: "submit", icon: "fa-solid fa-save", label: "PFL.Save" },
      ],
    });
  }

  async _onRender(context, options) {
    await super._onRender(context, options);
    for (const select of this.element.querySelectorAll("select[data-phonology]")) {
      select.addEventListener("change", () => {
        const row = select.closest(".pfl-config-row");
        row.querySelector(".pfl-config-sample").textContent = sample(row.dataset.key, select.value);
      });
    }
  }

  static async #onSubmit(_event, _form, formData) {
    const data = foundry.utils.expandObject(formData.object);
    const overrides = {};
    for (const lang of allLanguages()) {
      const row = data[lang.key];
      if (!row) continue;
      const entry = {};
      const recognizable = !!row.recognizable;
      if (recognizable !== lang.defaults.recognizable) entry.recognizable = recognizable;
      if (row.phonology && row.phonology !== lang.defaults.phonology) entry.phonology = row.phonology;
      if (Object.keys(entry).length) overrides[lang.key] = entry;
    }
    await game.settings.set(MODULE_ID, SETTINGS.languageConfig, overrides);
  }

  static async #onReset() {
    const confirmed = await foundry.applications.api.DialogV2.confirm({
      window: { title: "PFL.Config.Reset" },
      content: `<p>${game.i18n.localize("PFL.Config.ResetConfirm")}</p>`,
      rejectClose: false,
    });
    if (!confirmed) return;
    await game.settings.set(MODULE_ID, SETTINGS.languageConfig, {});
    this.render();
  }
}
