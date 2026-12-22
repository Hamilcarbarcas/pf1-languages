/**
 * Grouping in PF1's languages selector (§5.7): the list sorted under rarity and category headings,
 * as in the Languages article, with each language's common name and typical speakers on hover.
 *
 * The headings are not `li` elements: PF1's search and Little Helper both act on every `li` in the
 * list. A heading with no language left under it is hidden in CSS.
 */

import { categoryOrder, getLanguage } from "./data.mjs";

const TIERS = ["common", "uncommon", "restricted"];

/** Per-app scroll position of the list. */
const SCROLL = Symbol("pfl-scroll");

function heading(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = text;
  return el;
}

/** "Common name" and "Typical speakers" lines, whichever the language has. */
function tooltipFor(lang) {
  const esc = foundry.utils.escapeHTML;
  const line = (key, value) => (value ? `<div><strong>${game.i18n.localize(key)}:</strong> ${esc(value)}</div>` : "");
  return line("PFL.Selector.CommonName", lang.commonName) + line("PFL.Selector.Speakers", lang.speakers);
}

/** Sorts the list's languages into rarity and category sections. Unlisted languages go last. */
export function groupLanguages(list) {
  // Moving the focused checkbox drops its focus; it is given back at the end.
  const focused = list.contains(document.activeElement) ? document.activeElement : null;
  const buckets = new Map();
  for (const li of list.querySelectorAll(":scope > li[data-choice]")) {
    const lang = getLanguage(li.dataset.choice);
    const tier = TIERS.includes(lang?.tier) ? lang.tier : "other";
    const category = tier === "other" ? "" : (lang.category ?? "other");
    if (!buckets.has(tier)) buckets.set(tier, new Map());
    const categories = buckets.get(tier);
    if (!categories.has(category)) categories.set(category, []);
    categories.get(category).push({ li, label: lang?.label ?? li.textContent.trim() });

    const label = li.querySelector("label");
    // PF1 puts "known from another source" on the label of a language a race or item grants. Our
    // tooltip replaces it, so it becomes our first line.
    const other = label?.dataset.tooltip ? `<div><em>${foundry.utils.escapeHTML(game.i18n.localize(label.dataset.tooltip))}</em></div>` : "";
    const tooltip = (other && lang ? other : "") + (lang ? tooltipFor(lang) : "");
    if (tooltip && label) {
      delete label.dataset.tooltip;
      label.dataset.tooltipHtml = tooltip;
      label.dataset.tooltipDirection = "RIGHT";
    }
  }

  const order = [...categoryOrder(), "other"];
  const sections = [];
  for (const tier of [...TIERS, "other"]) {
    const categories = buckets.get(tier);
    if (!categories) continue;
    const section = document.createElement("section");
    section.className = "pfl-tier-group";
    section.append(heading("h3", "pfl-tier-label", game.i18n.localize(`PFL.Selector.Tier.${tier}`)));
    for (const category of [...categories.keys()].sort((a, b) => order.indexOf(a) - order.indexOf(b))) {
      const group = document.createElement("section");
      group.className = "pfl-category-group";
      if (category) {
        group.append(heading("h4", "pfl-category-label", game.i18n.localize(`PFL.Selector.Category.${category}`)));
      }
      const rows = document.createElement("ol");
      const entries = categories.get(category).sort((a, b) => a.label.localeCompare(b.label));
      rows.append(...entries.map((e) => e.li));
      group.append(rows);
      section.append(group);
    }
    sections.push(section);
  }

  list.prepend(...sections);
  focused?.focus({ preventScroll: true });
}

/**
 * Holds the list's scroll position across re-renders. PF1 restores it before the headings and
 * dialect rows are back, when the list is still too short to scroll as far. Call once they are.
 */
export function keepScroll(app, list) {
  if (app[SCROLL]) list.scrollTop = app[SCROLL];
  list.addEventListener("scroll", () => (app[SCROLL] = list.scrollTop), { passive: true });
}
