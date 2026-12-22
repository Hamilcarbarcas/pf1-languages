/**
 * Script fonts window (§7): one font per script, with a sample drawn in it. Only choices that
 * differ from the defaults are stored.
 */

import { MODULE_ID, SETTINGS } from "./const.mjs";
import { allScripts } from "./data.mjs";
import { FONTS } from "./fonts.mjs";
import { syllablesFor } from "./phonology.mjs";
import { newState, scrambleText } from "./scramble.mjs";
import { SCRIPT_DEFAULT_FONT, applyFont, encoderFor, fontForScript } from "./scripts.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

function sampleText(script, fontId) {
  const lang = script.languages[0];
  const font = FONTS[fontId] ? { id: fontId, ...FONTS[fontId] } : null;
  return scrambleText(game.i18n.localize("PFL.Config.SampleText"), {
    seedKey: lang?.key ?? script.key,
    syllables: syllablesFor(lang?.phonology),
    encode: encoderFor(font, { logographic: script.logographic }),
    state: newState(),
  });
}

export class ScriptConfigApp extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "pfl-script-config",
    tag: "form",
    classes: ["pfl-config-app", "pfl-script-app"],
    window: { title: "PFL.Scripts.Title", icon: "fa-solid fa-scroll", resizable: true },
    position: { width: 820, height: 640 },
    form: { handler: ScriptConfigApp.#onSubmit, closeOnSubmit: true },
    actions: { resetDefaults: ScriptConfigApp.#onReset },
  };

  static PARTS = {
    form: { template: `modules/${MODULE_ID}/src/templates/script-config.hbs`, scrollable: [".pfl-config-list"] },
    footer: { template: "templates/generic/form-footer.hbs" },
  };

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const fonts = Object.fromEntries(Object.entries(FONTS)
      .sort(([, a], [, b]) => a.label.localeCompare(b.label))
      .map(([id, f]) => [id, f.label]));
    const scripts = allScripts().map((script) => {
      const font = fontForScript(script.key);
      return {
        key: script.key,
        label: script.label,
        languages: script.languages.map((l) => l.label).join(", "),
        logographic: script.logographic,
        fontId: font?.id ?? "",
        sample: sampleText(script, font?.id),
      };
    });
    return Object.assign(context, {
      fonts,
      scripts,
      buttons: [
        { type: "button", action: "resetDefaults", icon: "fa-solid fa-rotate-left", label: "PFL.Config.Reset" },
        { type: "submit", icon: "fa-solid fa-save", label: "PFL.Save" },
      ],
    });
  }

  async _onRender(context, options) {
    await super._onRender(context, options);
    const scripts = new Map(allScripts().map((s) => [s.key, s]));
    for (const row of this.element.querySelectorAll(".pfl-config-row[data-key]")) {
      const select = row.querySelector("select");
      const sample = row.querySelector(".pfl-config-sample");
      const draw = () => {
        const script = scripts.get(row.dataset.key);
        sample.textContent = sampleText(script, select.value);
        sample.removeAttribute("style");
        applyFont(sample, FONTS[select.value]);
      };
      draw();
      select.addEventListener("change", draw);
    }
  }

  static async #onSubmit(_event, _form, formData) {
    const overrides = {};
    for (const [key, fontId] of Object.entries(formData.object)) {
      if (fontId && fontId !== SCRIPT_DEFAULT_FONT[key]) overrides[key] = fontId;
    }
    await game.settings.set(MODULE_ID, SETTINGS.scriptFonts, overrides);
  }

  static async #onReset() {
    const confirmed = await foundry.applications.api.DialogV2.confirm({
      window: { title: "PFL.Config.Reset" },
      content: `<p>${game.i18n.localize("PFL.Scripts.ResetConfirm")}</p>`,
      rejectClose: false,
    });
    if (!confirmed) return;
    await game.settings.set(MODULE_ID, SETTINGS.scriptFonts, {});
    this.render();
  }
}
