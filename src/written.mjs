/**
 * Written text (§9): the editor's Languages menu, per-viewer rendering of marked spans on journal
 * pages and item descriptions, and the GM's "view as reader" preview.
 */

import { MODULE_ID, NAME_CLASS, WRITTEN_CLASS } from "./const.mjs";
import { allLanguages, categoryOrder, getLanguage, scriptOf } from "./data.mjs";
import { canDecipherHere, decipherControl } from "./decipher.mjs";
import { scrambleElement } from "./render.mjs";
import { applyFont, encoderForLanguage, fontForLanguage, isolatePunctuation } from "./scripts.mjs";
import { isPartial, revealOptions, writtenTier } from "./views.mjs";

/** Journal entry ids the GM is previewing as a non-reader. */
const readerPreview = new Set();

/** Decipher DCs (§10.5): simplest messages, standard texts, intricate or old, and beyond. */
const DIFFICULTIES = { simple: 20, standard: 25, intricate: 30, ancient: 35 };
const DEFAULT_DC = 25;

/** A passage's decipher DC, from its marking. */
const dcOf = (span) => {
  const dc = Number(span.dataset.langDc);
  return Number.isFinite(dc) && dc > 0 ? dc : DEFAULT_DC;
};

/** Languages that can be written: unwritten ones (no script in the data) are left out. */
function writableLanguages() {
  return allLanguages().filter((lang) => !lang.tier || lang.script);
}

/* -------------------------------------------- */
/*  Editor menu (§9.1)                           */
/* -------------------------------------------- */

function spanCommand(menu, preserve) {
  const { toggleMark } = foundry.prosemirror.commands;
  return (state, dispatch, view) => toggleMark(menu.schema.marks.span, { _preserve: preserve() })(state, dispatch, view);
}

function removeLanguageCommand(menu) {
  return (state, dispatch) => {
    const { from, to } = state.selection;
    dispatch?.(state.tr.removeMark(from, to, menu.schema.marks.span));
    return true;
  };
}

/** The passage ids of written marks in the selection, or at the cursor. */
function selectedPassages(state, type) {
  const ids = new Set();
  const collect = (marks) => {
    for (const mark of marks) {
      const preserve = mark.type === type ? mark.attrs._preserve : null;
      if (String(preserve?.class ?? "").split(" ").includes(WRITTEN_CLASS) && preserve["data-lang-id"]) {
        ids.add(preserve["data-lang-id"]);
      }
    }
  };
  const { from, to, empty, $from } = state.selection;
  if (empty) collect($from.marks());
  else state.doc.nodesBetween(from, to, (node) => {
    if (node.isText) collect(node.marks);
  });
  return ids;
}

/** Sets the decipher DC on every part of the passages under the selection (§10.5). */
function difficultyCommand(menu, dc) {
  return (state, dispatch) => {
    const type = menu.schema.marks.span;
    const ids = selectedPassages(state, type);
    if (!ids.size) {
      ui.notifications.warn("PFL.Editor.NoPassage", { localize: true });
      return false;
    }
    const tr = state.tr;
    state.doc.descendants((node, pos) => {
      if (!node.isText) return;
      for (const mark of node.marks) {
        const preserve = mark.type === type ? mark.attrs._preserve : null;
        if (!ids.has(preserve?.["data-lang-id"])) continue;
        const next = type.create({ ...mark.attrs, _preserve: { ...preserve, "data-lang-dc": String(dc) } });
        tr.removeMark(pos, pos + node.nodeSize, mark).addMark(pos, pos + node.nodeSize, next);
      }
    });
    dispatch?.(tr);
    return true;
  };
}

/** `getProseMirrorMenuDropDowns`: a Languages menu, grouped by category. */
function onMenuDropDowns(menu, menus) {
  if (!menu.schema?.marks?.span) return;
  const groups = new Map();
  for (const lang of writableLanguages()) {
    const group = lang.state === "dead" ? "dead" : (lang.category ?? "other");
    if (!groups.has(group)) groups.set(group, []);
    const difficulty = lang.state === "dead" ? "intricate" : "standard";
    groups.get(group).push({
      action: `pfl-lang-${lang.key}`,
      title: lang.label,
      cmd: spanCommand(menu, () => ({
        class: WRITTEN_CLASS,
        "data-lang": lang.key,
        "data-lang-dc": String(DIFFICULTIES[difficulty]),
        "data-lang-id": foundry.utils.randomID(),
      })),
    });
  }
  const order = [...categoryOrder(), "other", "dead"];
  const entries = [...groups.entries()]
    .sort(([a], [b]) => order.indexOf(a) - order.indexOf(b))
    .map(([group, children]) => ({
      action: `pfl-group-${group}`,
      title: game.i18n.localize(`PFL.Category.${group}`),
      children,
    }));
  entries.unshift(
    {
      action: "pfl-name",
      title: game.i18n.localize("PFL.Editor.Name"),
      cmd: spanCommand(menu, () => ({ class: NAME_CLASS })),
    },
    {
      action: "pfl-remove",
      title: game.i18n.localize("PFL.Editor.Remove"),
      cmd: removeLanguageCommand(menu),
    },
    {
      action: "pfl-difficulty",
      title: game.i18n.localize("PFL.Editor.Difficulty"),
      children: Object.entries(DIFFICULTIES).map(([key, dc]) => ({
        action: `pfl-difficulty-${key}`,
        title: game.i18n.format(`PFL.Editor.Difficulties.${key}`, { dc }),
        cmd: difficultyCommand(menu, dc),
      })),
    },
  );
  menus.pflLanguages = {
    title: "PFL.Editor.Title",
    cssClass: "pfl-languages",
    icon: '<i class="fa-solid fa-language fa-fw"></i>',
    entries,
  };
}

/* -------------------------------------------- */
/*  Rendering (§9.2)                             */
/* -------------------------------------------- */

function tooltipFor(langKey, view, dc) {
  const lang = getLanguage(langKey);
  const label = lang?.label ?? langKey;
  if (view.how === "gm") return game.i18n.format("PFL.Written.GM", { language: label, dc });
  if (view.how === "illiterate") return game.i18n.localize("PFL.Written.Illiterate");
  if (isPartial(view)) return game.i18n.format("PFL.Written.Partial", { language: label });
  if (view.tier === "full" || view.tier === "identified") return label;
  if (view.how === "script") {
    return game.i18n.format("PFL.Written.Script", { script: scriptOf(langKey)?.label ?? "" });
  }
  return game.i18n.localize("PFL.Written.Unknown");
}

/**
 * Renders every marked span under `root` for this viewer, then adds a Decipher control after
 * each passage the reader could try. Editors are skipped: their content is the stored text.
 * @param {HTMLElement} root
 * @param {object} [opts]
 * @param {boolean} [opts.asReader]  Preview as a character who knows no languages.
 */
export function renderWritten(root, { asReader = false } = {}) {
  const passages = new Map();
  for (const span of root.querySelectorAll(`span.${WRITTEN_CLASS}[data-lang]`)) {
    if (span.closest(".ProseMirror, .editor-edit")) continue;
    if (span.dataset.pflRendered) continue;
    const langKey = span.dataset.lang;
    const textId = span.dataset.langId || null;
    const dc = dcOf(span);
    const view = writtenTier(langKey, { asReader, textId, dc });
    span.dataset.pflRendered = "1";
    span.classList.add(`pfl-written-${isPartial(view) ? "partial" : view.tier}`, `pfl-how-${view.how}`);
    span.dataset.tooltip = tooltipFor(langKey, view, dc);
    if (textId) passages.set(textId, { last: span, langKey, textId, dc, view });
    if (view.tier === "full") continue;
    scrambleElement(span, langKey, {
      encode: encoderForLanguage(langKey),
      reveal: revealOptions(view),
      wrapRevealed: true,
    });
    const font = fontForLanguage(langKey);
    if (font?.kind === "cipher") isolatePunctuation(span);
    applyFont(span, font);
  }
  if (asReader) return;
  for (const passage of passages.values()) {
    if (passage.view.tier === "full" || !canDecipherHere(passage.langKey)) continue;
    if (passage.last.nextElementSibling?.classList.contains("pfl-decipher")) continue;
    passage.last.after(decipherControl({ ...passage, attempted: !!passage.view.attempted }));
  }
}

/** Journal text pages, view mode only. */
function onRenderTextPage(sheet, element) {
  if (!sheet.isView) return;
  const entryId = sheet.document?.parent?.id;
  renderWritten(element, { asReader: readerPreview.has(entryId) });
}

/** PF1 item sheets (V1): the description and any other enriched text. */
function onRenderItemSheet(_sheet, html) {
  const root = html instanceof HTMLElement ? html : html?.[0];
  if (root) renderWritten(root);
}

/** GM-only header control on journals: preview the entry as a character who reads no languages. */
function onJournalHeaderControls(app, controls) {
  if (!game.user.isGM) return;
  const entryId = app.document?.id;
  if (!entryId) return;
  const on = readerPreview.has(entryId);
  controls.push({
    action: "pflReaderPreview",
    icon: on ? "fa-solid fa-eye" : "fa-solid fa-language",
    label: on ? "PFL.Written.PreviewOff" : "PFL.Written.PreviewOn",
    visible: true,
    onClick: () => {
      if (readerPreview.has(entryId)) readerPreview.delete(entryId);
      else readerPreview.add(entryId);
      app.render();
    },
  });
}

/** Re-renders open journals and item sheets that contain written language. */
export const rerenderWritten = foundry.utils.debounce(() => {
  for (const app of foundry.applications.instances.values()) {
    if (app.document?.documentName !== "JournalEntry" || !app.rendered) continue;
    if (app.element?.querySelector(`.${WRITTEN_CLASS}`)) app.render();
  }
  for (const app of Object.values(ui.windows)) {
    if (app.document?.documentName === "Item" && app.rendered && app.element?.[0]?.querySelector(`.${WRITTEN_CLASS}`)) {
      app.render();
    }
  }
}, 200);

function onActorChange(actor) {
  if (actor && actor === game.user.character) rerenderWritten();
}

/** PF1 renders item summaries on the actor sheet without a hook; wraps the method that does. */
function wrapItemSummary() {
  const proto = pf1?.applications?.actor?.ActorSheetPF?.prototype;
  if (!proto?.openItemSummary) return;
  const after = async function (wrapped, elem, ...args) {
    const result = await wrapped(elem, ...args);
    const summary = elem?.querySelector?.(".item-summary");
    if (summary) renderWritten(summary);
    return result;
  };
  if (game.modules.get("lib-wrapper")?.active) {
    libWrapper.register(MODULE_ID, "pf1.applications.actor.ActorSheetPF.prototype.openItemSummary", after, "WRAPPER");
    return;
  }
  // Fallback without libWrapper: plain patch.
  if (proto.openItemSummary._pflWrapped) return;
  const original = proto.openItemSummary;
  const patched = function (...args) {
    return after.call(this, original.bind(this), ...args);
  };
  patched._pflWrapped = true;
  proto.openItemSummary = patched;
}

export function registerWrittenHooks() {
  Hooks.on("updateActor", onActorChange);
  for (const hook of ["createItem", "updateItem", "deleteItem"]) {
    Hooks.on(hook, (item) => onActorChange(item.parent));
  }
  Hooks.on("updateUser", (user, changes) => {
    if (user.id === game.user.id && "character" in changes) rerenderWritten();
  });
  Hooks.on("getProseMirrorMenuDropDowns", onMenuDropDowns);
  Hooks.on("renderJournalEntryPageTextSheet", onRenderTextPage);
  Hooks.on("renderItemSheetPF", onRenderItemSheet);
  Hooks.on("getHeaderControlsJournalEntrySheet", onJournalHeaderControls);
  Hooks.once("setup", wrapItemSummary);
}
