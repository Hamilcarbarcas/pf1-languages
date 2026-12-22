/**
 * Spoken text in chat (§8): the language picker, tagging typed messages, per-viewer rendering,
 * chat bubbles, and re-rendering when a viewer's understanding changes.
 */

import { LANGUAGE_COMMANDS, MODULE_ID, NAME_CLASS, SETTINGS, WRITTEN_CLASS } from "./const.mjs";
import { renderComprehend, registerComprehendHooks } from "./comprehend.mjs";
import { displayName, getLanguage } from "./data.mjs";
import { knownLanguages, magicOf, speakableOptions, speakingActor } from "./knowledge.mjs";
import { LanguagePickerApp } from "./picker-app.mjs";
import { displayHTML, scrambleElement } from "./render.mjs";
import { isPartial, revealOptions, spokenTier } from "./views.mjs";
import { renderWritten } from "./written.mjs";

const PICKER_ID = "pfl-language-picker";
const NAME_TAG = /\{([^{}<>\n]+)\}/g;

/* -------------------------------------------- */
/*  Picker                                       */
/* -------------------------------------------- */

/** The picked value for the current speaker: "lang" or "lang|dialect", or "" for none. */
let current = "";

function pickerElement() {
  let picker = document.getElementById(PICKER_ID);
  if (picker) return picker;
  picker = document.createElement("div");
  picker.id = PICKER_ID;
  picker.className = "pfl-picker";
  picker.innerHTML = `
    <button type="button" class="pfl-picker-button">
      <i class="fa-solid fa-language" inert></i><span class="pfl-picker-label"></span>
    </button>
    <a class="pfl-picker-clear" role="button"><i class="fa-solid fa-xmark" inert></i></a>`;
  const button = picker.querySelector(".pfl-picker-button");
  button.dataset.tooltip = game.i18n.localize("PFL.Picker.Label");
  button.setAttribute("aria-label", button.dataset.tooltip);
  button.addEventListener("click", () => LanguagePickerApp.open({ current, onPick: pick }));
  const clear = picker.querySelector(".pfl-picker-clear");
  clear.dataset.tooltip = game.i18n.localize("PFL.Picker.None");
  clear.setAttribute("aria-label", clear.dataset.tooltip);
  clear.addEventListener("click", () => pick(""));
  return picker;
}

/** Sets the language typed messages carry, remembered for next time. */
function pick(value) {
  game.settings.set(MODULE_ID, SETTINGS.lastLanguage, value ?? "");
  refreshPicker(value ?? "");
}

/** Places the picker just above the chat textarea, wherever core has moved it. */
function placePicker() {
  const input = document.getElementById("chat-message");
  if (!input?.parentElement) return;
  const picker = pickerElement();
  if (picker.nextElementSibling !== input) input.before(picker);
  refreshPicker();
}

/** Updates the picker for the current speaker, keeping the remembered language when it's offered. */
export function refreshPicker(wanted = game.settings.get(MODULE_ID, SETTINGS.lastLanguage) || "") {
  const options = speakableOptions(speakingActor());
  const offered = options.find((o) => o.value === wanted);
  current = offered ? wanted : "";
  LanguagePickerApp.refresh({ current });

  const picker = document.getElementById(PICKER_ID);
  if (!picker) return;
  picker.querySelector(".pfl-picker-label").textContent = offered?.label ?? game.i18n.localize("PFL.Picker.None");
  picker.classList.toggle("pfl-active", !!current);
  picker.hidden = options.length === 0;
}

function selectedLanguage() {
  if (!current) return null;
  const [lang, dialect] = current.split("|");
  return getLanguage(lang) ? { lang, dialect: dialect || null } : null;
}

/* -------------------------------------------- */
/*  Tagging                                      */
/* -------------------------------------------- */

/** `chatMessage`: tags typed text with the picked language. Rolls, emotes and macros stay plain. */
function onChatMessage(chatLog, message, chatData) {
  const picked = selectedLanguage();
  if (!picked) return;
  const [command] = chatLog.constructor.parse(message);
  if (!LANGUAGE_COMMANDS.has(command)) return;
  if (message.includes("[[")) return;

  chatData.flags ??= {};
  chatData.flags[MODULE_ID] = { lang: picked.lang };
  if (picked.dialect) chatData.flags[MODULE_ID].dialect = picked.dialect;

  const actor = ChatMessage.implementation.getSpeakerActor(chatData.speaker) ?? game.user.character;
  if (!game.user.isGM && actor && !knownLanguages(actor).has(picked.lang) && magicOf(actor) !== "tongues") {
    ui.notifications.warn(game.i18n.format("PFL.Warn.UnknownLanguage", {
      actor: actor.name, language: displayName(picked.lang, picked.dialect),
    }));
  }
}

/** `preCreateChatMessage`: turns `{Name}` into a passthrough span (§6.3). */
function onPreCreate(message) {
  if (!message.getFlag(MODULE_ID, "lang")) return;
  const content = message.content ?? "";
  if (!content.includes("{")) return;
  message.updateSource({ content: content.replace(NAME_TAG, `<span class="${NAME_CLASS}">$1</span>`) });
}

/* -------------------------------------------- */
/*  Rendering                                    */
/* -------------------------------------------- */

/** The badge's state: full, partial, identified or none. */
const badgeTier = (view) => (isPartial(view) ? "partial" : view.tier);

function badgeLabel(flag, view) {
  const lang = getLanguage(flag.lang);
  if (view.tier === "full" || view.how === "dialect") return displayName(flag.lang, flag.dialect);
  if (view.tier === "identified" || isPartial(view)) return lang?.label ?? flag.lang;
  return game.i18n.localize("PFL.UnknownLanguage");
}

function badge(flag, view) {
  const el = document.createElement("span");
  el.className = `pfl-badge pfl-badge-${badgeTier(view)} pfl-how-${view.how}`;
  el.innerHTML = `<i class="fa-solid fa-language" inert></i>`;
  const label = document.createElement("span");
  label.className = "pfl-badge-label";
  label.textContent = badgeLabel(flag, view);
  el.append(label);
  const tip = view.how === "magic" ? "PFL.Badge.Magic"
    : isPartial(view) ? "PFL.Badge.Partial"
      : view.how === "dialect" ? "PFL.Badge.Dialect"
        : null;
  el.dataset.tooltip = tip ? `${label.textContent}: ${game.i18n.localize(tip)}` : label.textContent;
  return el;
}

/** The view a message gets on this client. */
const messageView = (message, flag) => spokenTier(flag.lang, flag.dialect, { time: message.timestamp, textId: message.id });

/** `renderChatMessageHTML`: scrambles for viewers who don't understand, adds the badge and the check. */
function onRenderMessage(message, html) {
  // Written spans travel into chat inside item and journal cards (§9.2).
  if (html.querySelector(`.${WRITTEN_CLASS}`)) renderWritten(html);
  const flag = message.flags?.[MODULE_ID];
  if (!flag?.lang) return;
  const view = messageView(message, flag);
  const content = html.querySelector(".message-content");
  if (content && view.tier !== "full") {
    scrambleElement(content, flag.lang, { spoken: true, reveal: revealOptions(view) });
  }
  html.classList.add("pfl-message", `pfl-tier-${badgeTier(view)}`);
  // Its own slot in the header, so it doesn't crowd the timestamp.
  const metadata = html.querySelector(".message-header .message-metadata");
  if (metadata) metadata.before(badge(flag, view));
  else html.querySelector(".message-header")?.append(badge(flag, view));
  renderComprehend(message, html, flag);
}

/* -------------------------------------------- */
/*  Chat bubbles                                 */
/* -------------------------------------------- */

/** Bubbles get the viewer's version of the text; core's sayBubble reads only content, style and speaker. */
function installBubbles() {
  const messages = game.messages;
  if (!messages || messages._pflBubbles) return;
  const original = messages.sayBubble;
  messages.sayBubble = function (message) {
    const flag = message?.flags?.[MODULE_ID];
    if (!flag?.lang) return original.call(this, message);
    const content = displayHTML(message.content, flag.lang, messageView(message, flag), { spoken: true });
    return original.call(this, { content, style: message.style, speaker: message.speaker });
  };
  messages._pflBubbles = true;
}

/* -------------------------------------------- */
/*  Re-rendering                                 */
/* -------------------------------------------- */

/** Re-renders only language-tagged messages (the log can be long). */
export const rerenderMessages = foundry.utils.debounce(() => {
  if (!ui.chat?.rendered) return;
  for (const message of game.messages) {
    if (message.flags?.[MODULE_ID]?.lang || message.content?.includes(WRITTEN_CLASS)) ui.chat.updateMessage(message);
  }
}, 150);

function isViewerOrSpeaker(actor) {
  return !!actor && (actor === game.user.character || actor === speakingActor());
}

function onActorChange(actor) {
  if (!isViewerOrSpeaker(actor)) return;
  if (actor === game.user.character) rerenderMessages();
  refreshPicker();
}

function onItemChange(item) {
  if (item.parent instanceof Actor) onActorChange(item.parent);
}

/* -------------------------------------------- */

export function registerChatHooks() {
  Hooks.on("renderChatInput", placePicker);
  Hooks.on("renderChatLog", () => placePicker());
  Hooks.on("chatMessage", onChatMessage);
  registerComprehendHooks(rerenderMessages);
  Hooks.on("preCreateChatMessage", onPreCreate);
  Hooks.on("renderChatMessageHTML", onRenderMessage);
  Hooks.on("controlToken", () => refreshPicker());
  Hooks.on("updateActor", onActorChange);
  Hooks.on("createItem", onItemChange);
  Hooks.on("updateItem", onItemChange);
  Hooks.on("deleteItem", onItemChange);
  Hooks.on("updateUser", (user, changes) => {
    if (user.id !== game.user.id || !("character" in changes)) return;
    rerenderMessages();
    refreshPicker();
  });
  Hooks.once("ready", () => {
    installBubbles();
    placePicker();
    rerenderMessages();
  });
}
