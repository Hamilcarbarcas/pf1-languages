/**
 * The chat language picker (§8): a window with a search, filters, and the speaker's languages
 * grouped by category, in proper-name and common-name columns.
 */

import { MODULE_ID } from "./const.mjs";
import { categoryOrder } from "./data.mjs";
import { knownLanguages, speakableOptions, speakingActor } from "./knowledge.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

/** Below this many entries the filters are more clutter than help; the search stays. */
const FILTER_THRESHOLD = 10;

const WIDTH = 460;
const HEIGHT = 560;

export class LanguagePickerApp extends HandlebarsApplicationMixin(ApplicationV2) {
  /** @type {LanguagePickerApp|null} */
  static #instance = null;

  /** Filters survive closing the window, for this session. */
  static #filters = { search: "", category: "", family: "", tier: "", knownOnly: false };

  static DEFAULT_OPTIONS = {
    id: "pfl-language-picker-app",
    classes: ["pfl-picker-app"],
    window: { title: "PFL.Picker.Title", icon: "fa-solid fa-language", resizable: true },
    position: { width: WIDTH, height: HEIGHT },
    actions: { pick: LanguagePickerApp.#onPick },
  };

  static PARTS = {
    main: { template: `modules/${MODULE_ID}/src/templates/picker.hbs`, scrollable: [".pfl-picker-list"] },
  };

  /**
   * Opens the picker beside the chat log, or brings it forward.
   * @param {object} opts
   * @param {string} opts.current               The picked value.
   * @param {(value: string) => void} opts.onPick
   */
  static open({ current, onPick }) {
    let app = LanguagePickerApp.#instance;
    if (!app) {
      const sidebar = ui.sidebar?.element?.getBoundingClientRect?.();
      const left = sidebar ? Math.max(0, sidebar.left - WIDTH - 12) : undefined;
      const top = Math.max(0, window.innerHeight - HEIGHT - 80);
      app = LanguagePickerApp.#instance = new LanguagePickerApp({ position: { left, top } });
    }
    app.current = current;
    app.onPick = onPick;
    app.render({ force: true });
    if (app.rendered) app.bringToFront();
    return app;
  }

  /** Re-renders an open picker after the speaker or the selection changed. */
  static refresh({ current }) {
    const app = LanguagePickerApp.#instance;
    if (!app?.rendered) return;
    app.current = current;
    app.render();
  }

  current = "";
  onPick = null;

  async close(options) {
    LanguagePickerApp.#instance = null;
    return super.close(options);
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const actor = speakingActor();
    const known = game.user.isGM && actor ? knownLanguages(actor) : null;
    const filters = LanguagePickerApp.#filters;

    const groups = new Map();
    const categories = new Map();
    const families = new Map();
    const tiers = new Set();
    let count = 0;
    for (const opt of speakableOptions(actor)) {
      const lang = opt.lang;
      if (!groups.has(opt.group)) groups.set(opt.group, []);
      categories.set(opt.group, game.i18n.localize(`PFL.Category.${opt.group}`));
      if (lang.family) families.set(lang.family, lang.familyLabel ?? lang.family);
      if (lang.tier) tiers.add(lang.tier);
      const dialectLabels = opt.dialect ? opt.dialect.label : lang.dialects.map((d) => d.label).join(" ");
      groups.get(opt.group).push({
        value: opt.value,
        label: opt.dialect ? opt.dialect.label : lang.label,
        commonName: opt.dialect ? "" : (lang.commonName ?? ""),
        isDialect: !!opt.dialect,
        selected: opt.value === this.current,
        search: [lang.label, lang.commonName, lang.familyLabel, dialectLabels].filter(Boolean).join(" ").toLowerCase(),
        category: opt.group,
        family: lang.family ?? "",
        tier: lang.tier ?? "",
        known: known ? String(known.has(lang.key)) : "true",
      });
      count++;
    }

    const order = [...categoryOrder(), "other", "dead"];
    const sortByLabel = (map) => [...map.entries()].map(([value, label]) => ({ value, label }))
      .sort((a, b) => a.label.localeCompare(b.label));
    return Object.assign(context, {
      filters,
      current: this.current,
      showFilters: count >= FILTER_THRESHOLD,
      showKnownOnly: !!known,
      speaker: actor?.name ?? "",
      categories: [...categories.entries()]
        .sort(([a], [b]) => order.indexOf(a) - order.indexOf(b))
        .map(([value, label]) => ({ value, label })),
      families: sortByLabel(families),
      tiers: ["common", "uncommon", "restricted"].filter((t) => tiers.has(t))
        .map((value) => ({ value, label: game.i18n.localize(`PFL.Tier.${value}`) })),
      groups: [...groups.entries()]
        .sort(([a], [b]) => order.indexOf(a) - order.indexOf(b))
        .map(([key, rows]) => ({ key, label: categories.get(key), rows })),
    });
  }

  async _onRender(context, options) {
    await super._onRender(context, options);
    const root = this.element;
    const filters = LanguagePickerApp.#filters;
    const search = root.querySelector("input[name=search]");

    for (const input of root.querySelectorAll(".pfl-picker-controls [name]")) {
      const event = input.type === "search" ? "input" : "change";
      input.addEventListener(event, () => {
        filters[input.name] = input.type === "checkbox" ? input.checked : input.value;
        this.#applyFilters();
      });
    }
    // Enter picks the first match.
    search?.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      const first = root.querySelector(".pfl-picker-group .pfl-picker-row:not([hidden])");
      if (first) this.#choose(first.dataset.value);
    });
    this.#applyFilters();
    if (options.isFirstRender || options.force) search?.focus();
  }

  /** Shows the rows that pass every filter; groups with none left are hidden. */
  #applyFilters() {
    const root = this.element;
    const f = LanguagePickerApp.#filters;
    const terms = f.search.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const group of root.querySelectorAll(".pfl-picker-group")) {
      let any = false;
      for (const row of group.querySelectorAll(".pfl-picker-row")) {
        const d = row.dataset;
        const visible = terms.every((t) => d.search.includes(t))
          && (!f.category || d.category === f.category)
          && (!f.family || d.family === f.family)
          && (!f.tier || d.tier === f.tier)
          && (!f.knownOnly || d.known === "true");
        row.hidden = !visible;
        any ||= visible;
        if (visible) shown++;
      }
      group.hidden = !any;
    }
    const empty = root.querySelector(".pfl-picker-empty");
    if (empty) empty.hidden = shown > 0;
  }

  #choose(value) {
    this.onPick?.(value ?? "");
    this.close();
  }

  static #onPick(_event, target) {
    this.#choose(target.dataset.value);
  }
}
