/**
 * Dialects in PF1's languages selector (§5.5): a language with dialects gets a collapsible row of
 * dialect choices under it. Picking a dialect picks the language; clearing the last dialect clears
 * it. A known language with no dialect stored reads as its first dialect (`actorDialects`).
 *
 * The choices are toggle buttons, not checkboxes: PF1 re-renders the selector from its form on
 * every checkbox change, and Little Helper decorates every checkbox in the list. State lives on
 * the app instance across those re-renders and is written when the selector saves.
 */

import { FLAG_DIALECTS, MODULE_ID } from "./const.mjs";
import { getLanguage } from "./data.mjs";
import { groupLanguages, keepScroll } from "./selector-groups.mjs";

/** Per-app state: picked dialects and expanded sections. */
const STATE = Symbol("pfl-dialects");

function stateOf(app) {
  if (!app[STATE]) {
    const actor = app.document;
    const picked = new Map();
    for (const key of Object.keys(app.options.choices ?? {})) {
      const lang = getLanguage(key);
      if (!lang?.dialects?.length) continue;
      // Keys the data no longer has are dropped, so a stale list falls back to the first dialect.
      const valid = new Set(lang.dialects.map((d) => d.key));
      const stored = actor.getFlag(MODULE_ID, FLAG_DIALECTS)?.[key];
      picked.set(key, new Set(Array.isArray(stored) ? stored.filter((k) => valid.has(k)) : []));
    }
    app[STATE] = { picked, open: new Set() };
    wrapSubmit(app);
  }
  return app[STATE];
}

/** The language's dialects in data order, as picked for the app (first by default once known). */
function pickedFor(state, lang, known) {
  const set = state.picked.get(lang.key);
  if (known && !set.size) set.add(lang.dialects[0].key);
  return lang.dialects.filter((d) => set.has(d.key));
}

/** PF1 marks a language known from another source (race, items) as indeterminate. */
function knownIn(li) {
  const box = li.querySelector(`input[type="checkbox"][name^="choices."]`);
  return { box, chosen: !!box?.checked, granted: !!box?.indeterminate && !box.checked };
}

/* -------------------------------------------- */

function onToggleDialect(app, langKey, dialectKey, { chosen, granted }) {
  const state = stateOf(app);
  const set = state.picked.get(langKey);
  if (set.has(dialectKey)) {
    // A language known from elsewhere can't be cleared here, so it keeps at least one dialect.
    if (set.size === 1 && granted) return;
    set.delete(dialectKey);
    if (!set.size) app.attributes.standard.delete(langKey);
  } else {
    set.add(dialectKey);
    if (!chosen && !granted) app.attributes.standard.add(langKey);
  }
  app.render();
}

function onToggleOpen(app, langKey) {
  const { open } = stateOf(app);
  if (open.has(langKey)) open.delete(langKey);
  else open.add(langKey);
  app.render();
}

/** `renderActorTraitSelector`: the headings and dialect sections, on an actor's languages selector. */
function onRenderSelector(app, html) {
  if (app.options.subject !== "languages" || !(app.document instanceof Actor)) return;
  const root = html instanceof HTMLElement ? html : html?.[0];
  const list = root?.querySelector(".trait-list");
  if (!list) return;
  groupLanguages(list);
  const state = stateOf(app);
  const editable = app.isEditable;
  const esc = foundry.utils.escapeHTML;

  for (const li of list.querySelectorAll("li[data-choice]")) {
    const lang = getLanguage(li.dataset.choice);
    if (!lang?.dialects?.length || !state.picked.has(lang.key)) continue;
    const known = knownIn(li);
    const isKnown = known.chosen || known.granted;
    const picked = pickedFor(state, lang, isKnown);
    const isOpen = state.open.has(lang.key);

    li.classList.add("pfl-has-dialects");
    const summary = document.createElement("span");
    summary.className = "pfl-dialect-summary";
    summary.textContent = isKnown ? picked.map((d) => d.label).join(", ") : "";
    const caret = document.createElement("button");
    caret.type = "button";
    caret.className = "pfl-dialect-caret";
    caret.dataset.tooltip = game.i18n.localize("PFL.Dialects.Toggle");
    caret.setAttribute("aria-expanded", String(isOpen));
    caret.innerHTML = `<i class="fa-solid fa-chevron-${isOpen ? "down" : "right"} fa-fw" inert></i>`;
    caret.addEventListener("click", () => onToggleOpen(app, lang.key));
    li.append(summary, caret);

    // A sibling item carrying the language's key, so PF1's search shows and hides it with the language.
    const row = document.createElement("li");
    row.className = "pfl-dialect-row";
    row.dataset.choice = lang.key;
    row.hidden = !isOpen;
    const pickedKeys = new Set(picked.map((d) => d.key));
    row.innerHTML = lang.dialects.map((d) => `
      <button type="button" class="pfl-dialect" data-dialect="${esc(d.key)}" aria-pressed="${pickedKeys.has(d.key)}"
        ${editable ? "" : "disabled"}>
        <i class="fa-regular ${pickedKeys.has(d.key) ? "fa-square-check" : "fa-square"} fa-fw" inert></i>${esc(d.label)}
      </button>`).join("");
    for (const button of row.querySelectorAll("button.pfl-dialect")) {
      button.addEventListener("click", () => onToggleDialect(app, lang.key, button.dataset.dialect, known));
    }
    if (li.classList.contains("search-mismatch")) row.classList.add("search-mismatch");
    li.after(row);
  }
  keepScroll(app, list);
}

/* -------------------------------------------- */

/** Saves the dialects alongside PF1's own save of the languages list. */
function wrapSubmit(app) {
  const form = app.options.form;
  const original = form?.handler;
  if (typeof original !== "function") return;
  form.handler = async function (event, formEl, formData) {
    const actor = this.document;
    const update = dialectUpdate(this, actor);
    await original.call(this, event, formEl, formData);
    if (!update) return;
    try {
      await actor.update(update);
    } catch (err) {
      console.error(`${MODULE_ID} | Could not save dialects:`, err);
    }
  };
}

/**
 * Dialect lists for every language with dialects the actor knows after the save: picked here, or
 * known from another source (in the trait's total but not its base list). Arrays replace on update.
 */
function dialectUpdate(app, actor) {
  const state = app[STATE];
  if (!state) return null;
  const trait = actor.system?.traits?.languages;
  const base = new Set(trait?.base ?? []);
  const granted = new Set([...(trait?.total ?? [])].filter((k) => !base.has(k)));
  const out = {};
  for (const [key, set] of state.picked) {
    const known = app.attributes.standard.has(key) || granted.has(key);
    if (!known) continue;
    const lang = getLanguage(key);
    const list = lang.dialects.map((d) => d.key).filter((k) => set.has(k));
    out[key] = list.length ? list : [lang.dialects[0].key];
  }
  if (!Object.keys(out).length) return null;
  const update = {};
  for (const [key, list] of Object.entries(out)) update[`flags.${MODULE_ID}.${FLAG_DIALECTS}.${key}`] = list;
  return update;
}

export function registerDialectHooks() {
  Hooks.on("renderActorTraitSelector", onRenderSelector);
}
