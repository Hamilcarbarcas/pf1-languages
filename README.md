# PF1 Languages

**Manifest URL:** `https://github.com/Hamilcarbarcas/pf1-languages/releases/latest/download/module.json`

## Requirements

- Foundry VTT v14
- Pathfinder 1e system v12.1
- [libWrapper](https://foundryvtt.com/packages/lib-wrapper)
- Optional: [PF1 Roll Requests](https://github.com/Hamilcarbarcas/pf1-roll-requests), for Linguistics checks on speech

## Contents

- [Overview](#overview)
- [Speaking in a language](#speaking-in-a-language)
  - [Names](#names)
  - [What others see](#what-others-see)
- [Written text](#written-text)
  - [Marking text](#marking-text)
  - [What readers see](#what-readers-see)
  - [Previewing as a reader](#previewing-as-a-reader)
- [Linguistics](#linguistics)
  - [Understanding speech](#understanding-speech)
  - [Deciphering writing](#deciphering-writing)
  - [Partial readings](#partial-readings)
  - [Skill unlocks](#skill-unlocks)
- [The languages list](#the-languages-list)
- [Dialects](#dialects)
- [Magic](#magic)
- [Illiteracy](#illiteracy)
- [Configure Languages](#configure-languages)
- [Language Relations](#language-relations)
- [Script Fonts](#script-fonts)
- [Settings](#settings)
- [Credits](#credits)

## Overview

Chat text can be spoken in a language, and journal and item text written in one. A player whose
character knows the language reads it as written. Everyone else sees gibberish that keeps the shape of the original: the same word always
comes out as the same gibberish, and each language has its own sound.

The GM always reads everything. A player account with no assigned character, such as a shared
table display, reads nothing in a language.

## Speaking in a language

A language button sits above the chat box. Click it to open the language window, which lists the
languages your speaking character knows: the selected token's actor, or your assigned character.
Pick one and type as normal. The **×** beside the button, or **No language** in the window, goes
back to plain chat. The choice is remembered.

The window has a search box at the top, which matches language names, common names, families and
dialects; press Enter to take the first match. Languages are grouped by category, with each
language's proper name and its common name ("Khuzdul", "Dwarvish") side by side. With a long list,
filters for category, family and rarity appear under the search. The GM's window can also show only
the languages the selected token knows.

Plain text, in-character and out-of-character messages, and whispers can carry a language. Rolls,
emotes, macros and messages with inline rolls are never touched. Messages from the system or from
other modules are never touched either.

The GM's window lists every language, with each dialect under its language.

### Names

A capitalized word in the middle of a sentence passes through untranslated, so names come through
the way they would in speech. To pass any word or phrase through, wrap it in braces:
`{the Iron Gate}`.

### What others see

Each language message carries a small badge beside its timestamp:

- **Green, with the language name:** you understand it.
- **Blue:** you understand it through magic.
- **Amber, with the language name:** you followed part of it with Linguistics.
- **Red, with the language name:** you don't speak it, but you recognize the language.
- **Red, "Unknown language":** you don't speak it and don't recognize it.

Speech bubbles over tokens show the same text you see in chat.

## Written text

Text in journal pages and item descriptions can be written in a language. A reader who knows the
language reads it as written, with a dotted underline. Anyone else sees gibberish drawn in the
language's script: Dethek runes for Khuzdul, Tengwar for Eldraic, cuneiform for the Untheric
tongues, and so on.

### Marking text

In the text editor, select the text and open the **Languages** menu (the language icon in the
toolbar). Languages are grouped by category; languages with no written form are not listed. To
mark a whole page, select all of it first. Choosing a language again on marked text, or **Remove
language**, takes the marking off.

**Name (untranslated)** marks a word or phrase that stays readable inside foreign text.

**Difficulty** sets how hard marked text is to decipher: put the cursor anywhere in it (or select
part of it) and pick **Simple message** (DC 20), **Standard text** (DC 25), **Intricate or old**
(DC 30) or **Exotic or very old** (DC 35). It applies to the whole passage. New markings start at
DC 25, or DC 30 for a dead language. The GM sees a passage's DC by hovering over it.

### What readers see

Hovering over foreign text shows what the reader can tell about it:

- **The language name:** the reader knows the language, or recognizes it.
- **"Dethek script"** (or another script): the reader knows a different language written in the
  same script.
- **"Unknown script":** neither.

The same applies wherever the text turns up: on the item sheet, in an item's summary on the actor
sheet, and in item cards posted to chat.

### Previewing as a reader

The GM reads everything. To check how a journal looks to a character who reads no languages,
choose **View as Reader** from the journal window's menu. Choose it again to turn it off.

## Linguistics

Characters who don't know a language can try to follow it with Linguistics, under Astora's house
rules. Linguistics is trained-only, except that a character may try untrained with any of their
race's bonus languages. Every check is secret: players never see the total or whether it passed,
only how much of the text they can now read.

### Understanding speech

With [PF1 Roll Requests](https://github.com/Hamilcarbarcas/pf1-roll-requests) active, a message
spoken in a language carries a Linguistics check under its text. A player sees it only for their
own character, and only when the character doesn't understand the language, could make the check,
and hasn't already made it for that language since their last long rest. The roll opens PF1's roll dialog as usual, so
Take 10 and Take 20 are there.

The DC depends on how close the language is to one the character speaks. The easiest route from
any of their languages counts.

| Relation | DC |
|---|---|
| Another dialect of a language they speak | 5 |
| A language in the same family | 20 |
| A dead language in the same family | 25 |
| Anything else | 30 |

The GM can set any pair differently in [Language Relations](#language-relations). Comprehending a
race bonus language gets +2.

| Result | What the character makes of it |
|---|---|
| Beat the DC by 10 | All of it |
| Beat it by 5 | Most of it (specific points) |
| Made it | Some of it (the basic meaning) |
| Missed by 1 to 5 | Some of it, with words wrong |
| Missed by 6 or more | Nothing, or an outright misunderstanding ([setting](#settings)) |

A check within 10 of the DC names the language even when it understands nothing.

The result holds for every message in that language until the character's next long rest: a day
runs from one long rest to the next, for each character separately. It is stored with the d20
rolled, so a bonus that arrives later (a buff, say) improves the reading of everything heard that
day; a penalty never lowers it. After the next long rest the check is offered again on new
messages. Messages from earlier days keep the reading the character had then.

A long rest is one that finishes in astora-mod's Rest Manager (long or bed rest; an abandoned or
cancelled rest doesn't count), or a rest from the character sheet that restores daily uses.

When a character mishears, the GM gets a whispered note saying so. The player can't tell.

### Deciphering writing

A magnifying-glass button follows any written passage the reader can't fully read, if their
character could make the check. Clicking it rolls a secret Linguistics check against the passage's
difficulty, with +2 for each language the character knows that is written in the same script.

| Result | What the character makes of it |
|---|---|
| Made it | Some of it (the general content) |
| Failed | Nothing, or a false conclusion |

On a failure the character also makes a secret DC 5 Wisdom check. Failing it, they draw a false
conclusion: they read some of the text with words wrong, and the GM gets a whispered note. A check
within 10 of the DC names the language. The script alone is recognized for free by anyone who
knows another language written in it.

Trying again is allowed, but each attempt after the first takes a day of uninterrupted work, and
the button asks first. The best attempt stands, and a later success clears a false conclusion.

### Partial readings

A character who catches some of the words sees those words as written and the rest scrambled (in
the script, for writing). Shorter words are caught first, with a fair amount of chance, so two
characters with the same result catch different words. A better result only adds words.

### Skill unlocks

Signature Skill (Linguistics) or Rogue's Edge (Linguistics) is detected by the item boolean flag
`signatureSkillLinguistics`, or by a feature named for either.

- **10 ranks:** deciphering never leads to a false conclusion, and beating the DC by 10 reads the
  whole passage. Without this, writing never reads better than its general content.
- **15 ranks:** speech counts as at least 10 + the modifier, even after a poor roll.
- **20 ranks:** deciphering rolls twice and keeps the better.

## The languages list

The languages list on a character sheet (the edit button beside Languages) is sorted by rarity,
**Common**, **Uncommon** and **Restricted**, and within each by category: Trade, Human, Racial,
Outsider, Secret and Dead/Lost. Hover over a language to see its common name and its typical
speakers. Languages this module has no data for are listed last, under **Other Languages**.

## Dialects

Some languages have dialects. In the character's languages list (the edit button beside
Languages on the sheet), a language with dialects has an arrow that opens its dialects underneath:
click the ones the character speaks. Picking a dialect also picks the language; clearing a
language's last dialect clears the language. A character can speak more than one dialect of a
language. With the dialects closed, the ones picked show beside the language.

A character who knows a language with dialects always speaks at least one of them. If none has
been picked, which includes characters made before dialects were tracked, they speak the first
dialect in the list. A language the character knows from their race or an item can't be cleared
here, so it keeps at least one dialect.

The language window offers a character's dialects ("Khuzdul (Duergan)"), not the plain language.
A message spoken in a dialect the listener doesn't speak shows the language name but stays
untranslated, and they can try to follow it with Linguistics (DC 5 by default).

## Magic

Two item boolean flags, usually on a buff:

- `comprehendLanguages`: understands every language, spoken and written.
- `tongues`: understands and speaks every language, including any dialect. It doesn't help with
  reading.

The dictionary flag `grantLanguage` adds languages while the item is active. Its value is one or
more language keys or names, separated by commas: `khuzdul, eldraic`.

## Illiteracy

A character with the item boolean flag `illiterate` sees all written text scrambled, even in
languages they speak, and hovering shows "Writing you can't read". The flag `literate` on any
item overrides it, for a character who has learned to read. Speech is unaffected.

## Configure Languages

**Configure Languages** (module settings, GM only) lists every language with:

- **Recognizable:** whether characters who don't speak the language still see its name.
- **Sound:** the syllable set its gibberish is built from.
- A sample line, which updates as you change the sound.

**Reset to Defaults** returns every language to its default.

## Language Relations

**Configure Relations** (module settings, GM only) sets how closely two languages are related,
which sets the DC to comprehend one from the other (see [Understanding speech](#understanding-speech)).
Add a pair, then pick the two languages and the relation. Pick two dialects of one language for a
dialect pair, such as a distant dialect at DC 10. Pairs work in both directions.

## Script Fonts

**Configure Script Fonts** (module settings, GM only) lists each script with the languages
written in it, the font that draws it, and a sample. Pick any bundled font for any script. Some
scripts are logographic, so their text comes out shorter, one sign standing for several letters.

## Settings

| Setting | What it does |
|---|---|
| Comprehension checks in chat | Language messages carry the Linguistics check. Needs PF1 Roll Requests. |
| Speech failed by 6 or more | No understanding, or an outright misunderstanding: a reading with most of its words wrong. |
| Words caught: basic meaning | Share of words caught on a success (default 40%). Also the size of a misheard reading. |
| Words caught: specific points | Share of words caught on beating the DC by 5 (default 65%). |
| Identification margin | How far below the DC a check still names the language (default 10). |
| Wrong words from the word list | Share of wrong words drawn from a list of common words. The rest are other words from the same text (default 50%). |

## Credits

The cipher fonts come from [Polyglot](https://github.com/mclemente/fvtt-module-polyglot) by Matheus
Clemente; each font's license is in `src/fonts/polyglot/_licenses.md`. The cuneiform, Linear B, Old
Italic and Egyptian hieroglyph fonts are Noto fonts, under the SIL Open Font License
(`src/fonts/noto/OFL.txt`).
