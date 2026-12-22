/**
 * Language relations (§10.2): the GM's DC for a pair of languages or a pair of dialects of one
 * language, where the defaults (same family 20, dead in the family 25, unrelated 30, dialect 5)
 * are wrong.
 */

import { MODULE_ID, SETTINGS } from "./const.mjs";
import { allLanguages } from "./data.mjs";
import { DIALECT_DC, FAMILY_DC, FAMILY_DEAD_DC, UNRELATED_DC, dialectId, relationKey } from "./linguistics.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

/** The rules' relation steps, plus two beyond "no meaningful relation". */
const DCS = [5, 10, 15, 20, 25, 30, 35, 40];

export class RelationsConfigApp extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "pfl-relations-config",
    tag: "form",
    classes: ["pfl-config-app", "pfl-relations-app"],
    window: { title: "PFL.Relations.Title", icon: "fa-solid fa-diagram-project", resizable: true },
    position: { width: 720, height: 600 },
    form: { handler: RelationsConfigApp.#onSubmit, closeOnSubmit: true },
    actions: { addRow: RelationsConfigApp.#onAdd, removeRow: RelationsConfigApp.#onRemove },
  };

  static PARTS = {
    form: { template: `modules/${MODULE_ID}/src/templates/relations.hbs`, scrollable: [".pfl-config-list"] },
    footer: { template: "templates/generic/form-footer.hbs" },
  };

  /** @type {{a: string, b: string, dc: number}[]|null} Working rows, kept across re-renders. */
  rows = null;

  #loadRows() {
    const stored = game.settings.get(MODULE_ID, SETTINGS.relations) ?? {};
    this.rows = Object.entries(stored).map(([key, dc]) => {
      const [a, b] = key.split("|");
      return { a, b, dc: Number(dc) };
    });
  }

  /** Reads the form back into the working rows, so adding or removing keeps unsaved edits. */
  #readRows() {
    const rows = [];
    for (const row of this.element.querySelectorAll(".pfl-relation-row")) {
      rows.push({
        a: row.querySelector("[data-field=a]").value,
        b: row.querySelector("[data-field=b]").value,
        dc: Number(row.querySelector("[data-field=dc]").value),
      });
    }
    this.rows = rows;
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    if (!this.rows) this.#loadRows();
    const choices = [];
    for (const lang of allLanguages()) {
      choices.push({ value: lang.key, label: lang.label });
      for (const d of lang.dialects) {
        choices.push({ value: dialectId(lang.key, d.key), label: `${lang.label}: ${d.label}`, dialect: true });
      }
    }
    const dcs = DCS.map((dc) => ({ value: dc, label: game.i18n.localize(`PFL.Relations.DC.${dc}`) }));
    return Object.assign(context, {
      hint: game.i18n.format("PFL.Relations.Hint", {
        dialect: DIALECT_DC, family: FAMILY_DC, dead: FAMILY_DEAD_DC, unrelated: UNRELATED_DC,
      }),
      rows: this.rows.map((row, index) => ({ ...row, index })),
      choices,
      dcs,
      buttons: [
        { type: "button", action: "addRow", icon: "fa-solid fa-plus", label: "PFL.Relations.Add" },
        { type: "submit", icon: "fa-solid fa-save", label: "PFL.Save" },
      ],
    });
  }

  static #onAdd() {
    this.#readRows();
    this.rows.push({ a: "", b: "", dc: FAMILY_DC });
    this.render();
  }

  static #onRemove(_event, target) {
    this.#readRows();
    this.rows.splice(Number(target.closest(".pfl-relation-row").dataset.index), 1);
    this.render();
  }

  static async #onSubmit() {
    this.#readRows();
    const out = {};
    const skipped = [];
    for (const { a, b, dc } of this.rows) {
      if (!a || !b || a === b || !Number.isFinite(dc)) continue;
      // Dialect pairs only mean something within one language.
      const langA = a.split(":")[0];
      const langB = b.split(":")[0];
      if (a.includes(":") !== b.includes(":") || (a.includes(":") && langA !== langB)) {
        skipped.push(`${a} / ${b}`);
        continue;
      }
      out[relationKey(a, b)] = dc;
    }
    if (skipped.length) {
      ui.notifications.warn(game.i18n.format("PFL.Relations.Skipped", { pairs: skipped.join(", ") }));
    }
    await game.settings.set(MODULE_ID, SETTINGS.relations, out);
  }
}
