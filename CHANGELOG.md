# Changelog

All notable changes to this module are documented here. Release notes are taken from the section
matching each release tag.

## [Unreleased]

**Needs Foundry v14, PF1 v12.1 and libWrapper.**

### Added
- **Language button** above the chat box, opening a language window: search at the top,
  filters for category, family and rarity, and each language's proper and common names side by
  side, grouped by category. Typed messages carry the picked language. Characters
  who know the language read it as written; everyone else sees gibberish that keeps word lengths,
  capitals and punctuation, with each word always scrambled the same way per language.
- Names pass through: capitalized words mid-sentence, and anything wrapped in `{braces}`.
- A badge on each language message shows the language, whether you understand it, and whether
  that understanding is magical.
- Speech bubbles show each viewer's version of the text.
- **Dialects**: pick a character's dialects in the sheet's languages list, where each language
  with dialects opens to show them. A known language with none picked speaks its first dialect.
  Speech in a dialect the listener doesn't speak stays untranslated.
- The sheet's languages list is sorted under rarity and category headings (Common, Uncommon,
  Restricted; Trade, Human, Racial and so on). Hovering over a language shows its common name and
  typical speakers.
- `comprehendLanguages` and `tongues` boolean flags, and the `grantLanguage` dictionary flag.
- **Configure Languages** window: per-language recognizable toggle and sound, with a live sample.
- Language data (families, scripts, dialects, categories) bundled from the Astora language tables.
- **Written text**: a Languages menu in the text editor marks text as written in a language, or
  as a name that stays readable. Readers who don't know the language see gibberish in the
  language's script, on journal pages, item sheets, item summaries and item chat cards. Hovering
  shows the language, the script if the reader knows another language written in it, or "Unknown
  script".
- 19 scripts, each drawn in its own font; **Configure Script Fonts** picks the font per script.
- **View as Reader** in the journal menu (GM): preview a journal as a character who reads no
  languages.
- `illiterate` and `literate` boolean flags: illiterate characters can't read any writing.
- **Linguistics checks** under Astora's house rules. Speech: with PF1 Roll Requests, a secret
  check under each language message for characters who could follow it, once per language
  between long rests, against a DC set by how closely the language relates to one they speak. Writing: a
  Decipher button rolls a secret check against the passage's difficulty, with a Wisdom check
  against false conclusions. Results identify the language and reveal part or all of the text.
- **Partial readings**: shorter words are caught first, with chance, so two characters catch
  different words. Near misses and false conclusions read with some words wrong, and the GM is
  told.
- **Language Relations** window: set the DC between any two languages, or two dialects of one.
- **Difficulty** in the editor's Languages menu: set a written passage's decipher DC.
- Settings for the reveal sizes, the identification margin, speech failed by 6 or more, and where
  wrong words come from.
- Skill unlocks for Linguistics (Signature Skill, Rogue's Edge) at 10, 15 and 20 ranks.

### Changed
- The language badge on chat messages sits on the header line beside the timestamp instead of
  squeezing in with it.
- Common names now follow the Languages article, so many more languages have one ("Celestial" is
  also "Angelic"), here and in the language window.

### Fixed
- **A rest from the sheet without the rest dialog now starts a new day** (2026-12-21, untested).
  With PF1's "skip roll prompts" setting on, the Rest button rests at once, and that rest didn't
  count as a long rest for comprehension checks.

---

Earlier releases: see the [GitHub Releases page](https://github.com/Hamilcarbarcas/pf1-languages/releases).
