/**
 * Deciphering writing (§10.5). The reader starts it, so it rolls directly on their character
 * rather than through roll-requests: a blind Linguistics check, then a blind DC 5 Wisdom check on
 * a failure to avoid a false conclusion. The result is stored on the character per passage.
 */

import { FLAG_READ, MODULE_ID, SKILL } from "./const.mjs";
import { displayName } from "./data.mjs";
import { isIlliterate, viewerActor } from "./knowledge.mjs";
import { canAttempt, hasUnlock, linguisticsRanks, readResult, scriptBonus } from "./linguistics.mjs";

const FALSE_CONCLUSION_DC = 5;

/** Whether this client's reader gets a Decipher control on a passage they can't fully read. */
export function canDecipherHere(langKey) {
  if (game.user.isGM) return false;
  const actor = viewerActor();
  return !!actor && actor.isOwner && !isIlliterate(actor) && canAttempt(actor, langKey);
}

/** A PF1 v12 roll gives `{ roll, message }`, or nothing when cancelled. */
const totalOf = (result) => {
  const total = result?.roll?.total;
  return Number.isFinite(total) ? total : null;
};

/**
 * Rolls to decipher a passage and stores the result.
 * @param {object} passage
 * @param {string} passage.langKey
 * @param {string} passage.textId  The passage's `data-lang-id`.
 * @param {number} passage.dc
 */
export async function decipher({ langKey, textId, dc }) {
  const actor = viewerActor();
  // PF1 v12 throws on a skill roll for a skill the actor doesn't have.
  if (!actor || !textId || !actor.getSkillInfo(SKILL)) return;
  const prior = readResult(actor, textId);

  if (prior?.attempts) {
    const again = await foundry.applications.api.DialogV2.confirm({
      window: { title: "PFL.Decipher.Title" },
      content: `<p>${game.i18n.localize("PFL.Decipher.Retry")}</p>`,
      rejectClose: false,
    });
    if (!again) return;
  }

  const bonus = scriptBonus(actor, langKey);
  const unlock = hasUnlock(actor);
  const options = { messageMode: "blind" };
  if (bonus) options.bonus = `${bonus}[${game.i18n.localize("PFL.Decipher.ScriptBonus")}]`;
  // 20 ranks with the unlock: roll twice and take the better.
  if (unlock && linguisticsRanks(actor) >= 20) options.dice = "2d20kh";

  const total = totalOf(await actor.rollSkill(SKILL, options));
  if (total === null) return;

  // On a failure, a secret Wisdom check decides whether the reader draws a false conclusion.
  // With the 10-rank unlock there are no false conclusions.
  let falseConclusion = false;
  if (total < dc && !(unlock && linguisticsRanks(actor) >= 10)) {
    const wis = await actor.system.rollAbility("wis", { messageMode: "blind", skipDialog: true });
    const wisTotal = totalOf(wis);
    falseConclusion = wisTotal !== null && wisTotal < FALSE_CONCLUSION_DC;
  }

  // The best attempt stands. A false conclusion stays until a success or a passed Wisdom check.
  const attempts = (prior?.attempts ?? 0) + 1;
  let entry;
  if (!prior || total > prior.total) entry = { lang: langKey, dc, total, falseConclusion, attempts };
  else entry = { ...prior, attempts, falseConclusion: prior.falseConclusion && falseConclusion };
  if (entry.total >= dc) entry.falseConclusion = false;
  await actor.setFlag(MODULE_ID, `${FLAG_READ}.${textId}`, entry);

  if (entry.falseConclusion && !prior?.falseConclusion) {
    await ChatMessage.implementation.create({
      content: `<p>${game.i18n.format("PFL.Decipher.FalseConclusion", { actor: actor.name, language: displayName(langKey) })}</p>`,
      whisper: ChatMessage.implementation.getWhisperRecipients("GM").map((u) => u.id),
      speaker: { alias: game.i18n.localize("PFL.Linguistics") },
    });
  }
}

/** The control after a passage, for a reader who could try to decipher it. */
export function decipherControl({ langKey, textId, dc, attempted }) {
  const button = document.createElement("a");
  button.className = "pfl-decipher";
  button.setAttribute("role", "button");
  button.innerHTML = `<i class="fa-solid fa-magnifying-glass" inert></i>`;
  button.dataset.tooltip = game.i18n.localize(attempted ? "PFL.Decipher.Again" : "PFL.Decipher.Try");
  button.setAttribute("aria-label", button.dataset.tooltip);
  button.addEventListener("click", async (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (button.classList.contains("pfl-busy")) return;
    button.classList.add("pfl-busy");
    try {
      await decipher({ langKey, textId, dc });
    } catch (err) {
      console.error(`${MODULE_ID} | Decipher failed:`, err);
    } finally {
      button.classList.remove("pfl-busy");
    }
  });
  return button;
}
