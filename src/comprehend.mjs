/**
 * Comprehending speech (§10.4): a Linguistics check embedded on language messages through
 * pf1-roll-requests. The GM side posts one row per player character who could try; each player
 * sees only their own row, and only until they have a result for that language that day. A day
 * runs from one long rest to the next, per character.
 */

import { COMPREHEND_SLOT, FLAG_HEARD, FLAG_RESTS, MODULE_ID, ROLL_REQUESTS_ID, SETTINGS, SKILL } from "./const.mjs";
import { displayName } from "./data.mjs";
import { spokenUnderstanding, viewerActor } from "./knowledge.mjs";
import {
  canAttempt, heardKey, heardResult, inCurrentPeriod, linguisticsRanks, markLongRest, periodKey, tuning,
} from "./linguistics.mjs";
import { spokenView } from "./views.mjs";

function api() {
  if (!game.modules.get(ROLL_REQUESTS_ID)?.active) return null;
  return game.pf1RollRequests?.embed ? game.pf1RollRequests : null;
}

/** Characters assigned to player accounts: whoever might read the log. */
function listeners() {
  const actors = new Set();
  for (const user of game.users) {
    if (!user.isGM && user.character) actors.add(user.character);
  }
  return [...actors];
}

/** Whether an actor would roll to comprehend speech heard at `time`: not understood, no result that day, able. */
function needsCheck(actor, flag, time) {
  const how = spokenUnderstanding(actor, flag.lang, flag.dialect);
  if (how === "known" || how === "magic") return false;
  if (heardResult(actor, heardKey(actor, flag.lang, flag.dialect), periodKey(actor, time))) return false;
  return canAttempt(actor, flag.lang);
}

/* -------------------------------------------- */
/*  Posting the check (GM)                       */
/* -------------------------------------------- */

/** `createChatMessage`, active GM only: embeds the check on a language message. */
async function onCreateMessage(message) {
  if (!game.users.activeGM?.isSelf) return;
  if (!tuning()[SETTINGS.comprehendChecks]) return;
  const rr = api();
  const flag = message.flags?.[MODULE_ID];
  if (!rr || !flag?.lang) return;

  const speaker = ChatMessage.implementation.getSpeakerActor(message.speaker);
  const rows = listeners()
    .filter((actor) => actor !== speaker && needsCheck(actor, flag, message.timestamp))
    .map((actor) => ({
      id: actor.id,
      name: actor.name,
      img: actor.img,
      allowUntrained: linguisticsRanks(actor) === 0,
    }));
  if (!rows.length) return;

  try {
    await rr.embed(message, {
      slot: COMPREHEND_SLOT,
      type: "skill",
      key: SKILL,
      mode: "targeted",
      targetedActors: rows,
      dc: null,
      showDC: false,
      showResults: false,
      includeAid: false,
      rollMode: "publicblind",
      controls: false,
    });
  } catch (err) {
    console.error(`${MODULE_ID} | Could not embed the comprehension check:`, err);
  }
}

/* -------------------------------------------- */
/*  Recording results (GM)                       */
/* -------------------------------------------- */

/** Stores a comprehension result on the actor, for their day the speech was heard in. */
async function record(messageId, result) {
  const message = game.messages.get(messageId);
  const flag = message?.flags?.[MODULE_ID];
  const actor = game.actors.get(result?.resultKey ?? result?.actorId);
  if (!flag?.lang || !actor) return;

  const period = periodKey(actor, message.timestamp);
  const key = heardKey(actor, flag.lang, flag.dialect);
  const d20 = Number.isFinite(Number(result.naturalRoll)) && result.naturalRoll !== null ? Number(result.naturalRoll) : null;
  await actor.update({
    [`flags.${MODULE_ID}.${FLAG_HEARD}.${key}.${period}`]: { d20, total: Number(result.total) || 0, messageId },
  });
  return { actor, flag, time: message.timestamp };
}

/** Tells the GM when a reading came out wrong (§11.2); the player can't tell. */
async function noteMisreading(actor, flag, time, messageId) {
  const view = spokenView(actor, flag.lang, flag.dialect, { time, textId: messageId });
  if (view.tier !== "misheard" && view.tier !== "misunderstood") return;
  const key = view.tier === "misheard" ? "PFL.Comprehend.Misheard" : "PFL.Comprehend.Misunderstood";
  await ChatMessage.implementation.create({
    content: `<p>${game.i18n.format(key, { actor: actor.name, language: displayName(flag.lang, flag.dialect) })}</p>`,
    whisper: ChatMessage.implementation.getWhisperRecipients("GM").map((u) => u.id),
    speaker: { alias: game.i18n.localize("PFL.Linguistics") },
  });
}

/** `pf1RollRequests.rollComplete`: fires on the GM client that recorded the roll. */
async function onRollComplete({ messageId, slot, rollType, result }) {
  if (slot !== COMPREHEND_SLOT || rollType !== "targeted") return;
  try {
    const stored = await record(messageId, result);
    if (stored) await noteMisreading(stored.actor, stored.flag, stored.time, messageId);
  } catch (err) {
    console.error(`${MODULE_ID} | Could not record the comprehension result:`, err);
  }
}

/** `pf1RollRequests.resultAmended`: a reroll or bonus after the fact replaces the stored result. */
async function onResultAmended({ messageId, slot, result }) {
  if (slot !== COMPREHEND_SLOT || !game.users.activeGM?.isSelf) return;
  try {
    await record(messageId, result);
  } catch (err) {
    console.error(`${MODULE_ID} | Could not record the amended comprehension result:`, err);
  }
}

/* -------------------------------------------- */
/*  Drawing the check (every client)             */
/* -------------------------------------------- */

/**
 * Draws the check under a language message's content. A player sees their own character's row
 * while it's still open (no long rest since); the GM sees every row that has a result or is still open.
 */
export function renderComprehend(message, html, flag) {
  const rr = api();
  if (!rr?.renderEmbed || !rr.listEmbeds?.(message)?.includes(COMPREHEND_SLOT)) return;
  const state = rr.getEmbed(message, COMPREHEND_SLOT);
  if (!state || state.locked) return;

  const used = new Set(state.usedActorIds ?? []);
  const viewer = viewerActor();
  const shown = new Set();
  for (const row of state.targetedActors ?? []) {
    const actor = game.actors.get(row.id);
    if (!actor) continue;
    const open = !used.has(row.id) && inCurrentPeriod(actor, message.timestamp)
      && needsCheck(actor, flag, message.timestamp);
    if (game.user.isGM ? used.has(row.id) || open : open && actor === viewer) shown.add(row.id);
  }
  if (!shown.size) return;

  const box = document.createElement("div");
  box.className = "pfl-comprehend";
  const label = document.createElement("div");
  label.className = "pfl-comprehend-label";
  label.innerHTML = `<i class="fa-solid fa-ear-listen" inert></i> `;
  label.append(game.i18n.localize(game.user.isGM ? "PFL.Comprehend.GMLabel" : "PFL.Comprehend.Label"));
  const into = document.createElement("div");
  box.append(label, into);
  const content = html.querySelector(".message-content");
  if (content) content.after(box);
  else html.append(box);

  rr.renderEmbed(message, { slot: COMPREHEND_SLOT, into })
    .then(() => {
      for (const block of into.querySelectorAll(".arr-targeted-block[data-actor-id]")) {
        if (!shown.has(block.dataset.actorId)) block.remove();
      }
    })
    .catch((err) => console.error(`${MODULE_ID} | Could not draw the comprehension check:`, err));
}

/* -------------------------------------------- */
/*  Long rests end the day                       */
/* -------------------------------------------- */

function markRest(actor) {
  markLongRest(actor).catch((err) => console.error(`${MODULE_ID} | Could not mark ${actor.name}'s long rest:`, err));
}

/**
 * astora-mod's Rest Manager: a finished long or bed rest starts each rester's new day. Fires on
 * every client; the active GM writes. Abandoned and cancelled rests give nothing, so they don't count.
 */
function onAstoraRestEnded(record) {
  if (!game.users.activeGM?.isSelf) return;
  if (!record?.resolved || record.type === "short") return;
  for (const actor of record.actors ?? []) markRest(actor);
}

/**
 * PF1's rest (the sheet's Rest button, party rest): one that restores daily uses is a long rest.
 * Fires only on the client that rested, which owns the actor.
 */
function onActorRest(actor, options) {
  // A rest without the dialog (PF1's skip-prompt setting) leaves the option out; it is true then.
  if (options?.restoreDailyUses === false || !actor?.isOwner) return;
  markRest(actor);
}

/* -------------------------------------------- */

export function registerComprehendHooks(rerenderMessages) {
  Hooks.on("createChatMessage", onCreateMessage);
  Hooks.on("pf1RollRequests.rollComplete", onRollComplete);
  Hooks.on("pf1RollRequests.resultAmended", onResultAmended);
  Hooks.on("astoraRestEnded", onAstoraRestEnded);
  Hooks.on("pf1ActorRest", onActorRest);
  // The GM's view of other messages' rows depends on every character's results and rests.
  Hooks.on("updateActor", (_actor, changes) => {
    const flags = changes.flags?.[MODULE_ID];
    if (game.user.isGM && (flags?.[FLAG_HEARD] || flags?.[FLAG_RESTS])) rerenderMessages();
  });
}
