/**
 * Dialects in PF1's languages selector (§5.5): a language with dialects gets a collapsible row of
 * dialect choices inside its list item. Picking a dialect picks the language; clearing the last
 * dialect clears it. A known language with no dialect stored reads as its first dialect
 * (`actorDialects`).
 *
 * The choices are toggle buttons, not checkboxes: Little Helper decorates every checkbox in the
 * list, and a checkbox would join PF1's form. State lives on the app instance across re-renders
 * and is written when the selector closes, after PF1 has saved the languages list.
 *
 * PF1 v12's selector (`TraitSelector`, ApplicationV2) keeps its picks in `_trait.standard`, does not
 * redraw when a box is ticked, reads the picks back from its checkboxes when it saves, and saves
 * when it closes. Its search hides every `li[data-choice]` that doesn't match by the `.name` inside
 * it, so the dialect controls live inside the language's own item and are hidden with it.
 */

import { FLAG_DIALECTS, MODULE_ID } from "./const.mjs";
import { getLanguage } from "./data.mjs";
import { groupLanguages, keepScroll } from "./selector-groups.mjs";

const isLanguageSelector = (app) => app.options.subject === "languages" && app.document instanceof Actor;

/** Per-app state: picked dialects and expanded sections. */
const STATE = Symbol("pfl-dialects");

function stateOf(app) {
  if (!app[STATE]) {
    const actor = app.document;
    const picked = new Map();
    for (const { value: key } of app.options.choices ?? []) {
      const lang = getLanguage(key);
      if (!lang?.dialects?.length) continue;
      // Keys the data no longer has are dropped, so a stale list falls back to the first dialect.
      const valid = new Set(lang.dialects.map((d) => d.key));
      const stored = actor.getFlag(MODULE_ID, FLAG_DIALECTS)?.[key];
      picked.set(key, new Set(Array.isArray(stored) ? stored.filter((k) => valid.has(k)) : []));
    }
    app[STATE] = { picked, open: new Set() };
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

/**
 * PF1 rebuilds the checkboxes from `_trait.standard` on render, and saves what the checkboxes say,
 * so changing the set and redrawing is enough for a pick to reach the save.
 */
function onToggleDialect(app, langKey, dialectKey, { chosen, granted }) {
  const state = stateOf(app);
  const set = state.picked.get(langKey);
  if (set.has(dialectKey)) {
    // A language known from elsewhere can't be cleared here, so it keeps at least one dialect.
    if (set.size === 1 && granted) return;
    set.delete(dialectKey);
    if (!set.size) app._trait.standard.delete(langKey);
  } else {
    set.add(dialectKey);
    if (!chosen && !granted) app._trait.standard.add(langKey);
  }
  app.render();
}

function onToggleOpen(app, langKey) {
  const { open } = stateOf(app);
  if (open.has(langKey)) open.delete(langKey);
  else open.add(langKey);
  app.render();
}

/** `renderTraitSelector`: the headings and dialect sections, on an actor's languages selector. */
function onRenderSelector(app, element, _context, options) {
  if (!isLanguageSelector(app)) return;
  const list = element.querySelector(".trait-list");
  if (!list) return;

  // Ticking a language changes its dialect line, and PF1 no longer redraws on a tick. Core's own
  // listener on the same form runs first and has updated `_trait.standard` by then.
  if (options.isFirstRender) {
    element.addEventListener("change", (event) => {
      if (event.target.name?.startsWith("choices.")) app.render();
    });
  }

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

    const row = document.createElement("div");
    row.className = "pfl-dialect-row";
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
    li.append(summary, caret, row);
  }
  keepScroll(app, list);
}

/* -------------------------------------------- */

/**
 * `closeTraitSelector`: saves the dialects. By now PF1 has saved the languages list, so the actor
 * says which languages are known. Every language with dialects the actor knows gets its list (picked
 * here, or the first dialect); one no longer known loses its list. Only changed entries are written.
 */
async function saveDialects(app) {
  if (!isLanguageSelector(app) || !app.isEditable) return;
  const state = app[STATE];
  if (!state) return;
  delete app[STATE];

  const actor = app.document;
  const total = actor.system?.traits?.languages?.total ?? new Set();
  const stored = actor.getFlag(MODULE_ID, FLAG_DIALECTS) ?? {};
  const update = {};
  for (const [key, set] of state.picked) {
    const path = `flags.${MODULE_ID}.${FLAG_DIALECTS}.${key}`;
    if (!total.has(key)) {
      if (key in stored) update[path] = _del;
      continue;
    }
    const lang = getLanguage(key);
    const list = lang.dialects.map((d) => d.key).filter((k) => set.has(k));
    const next = list.length ? list : [lang.dialects[0].key];
    // Unset already reads as the first dialect.
    const isDefault = next.length === 1 && next[0] === lang.dialects[0].key;
    if (stored[key] === undefined && isDefault) continue;
    // Arrays replace on update, so the whole list is written.
    if (JSON.stringify(stored[key]) !== JSON.stringify(next)) update[path] = next;
  }
  if (!Object.keys(update).length) return;
  try {
    await actor.update(update);
  } catch (err) {
    console.error(`${MODULE_ID} | Could not save dialects:`, err);
  }
}

export function registerDialectHooks() {
  Hooks.on("renderTraitSelector", onRenderSelector);
  Hooks.on("closeTraitSelector", saveDialects);
}
