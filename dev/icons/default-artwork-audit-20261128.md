# Default artwork: scoped Neuroshima audit — 2026-11-28

The GM reported the default adventurer and requested a quick check of nearby graphics.
Five new white glyphs were added to [MISSING.md](MISSING.md): character, NPC, encounter,
generic class and generic profession. Under the subsequent GM request, each now has three
generated concepts in Batches 151–153. [Exact prompts, candidates and validation](default-pass/README.md).
All five were approved and delivered on 2026-11-29. Module defaults and matching category
icons are wired; [delivery and sandbox checks](default-pass/README.md). Packs and campaign
documents were preserved.

Poligon subsequently required its own client reload and migration of saved legacy defaults.
That rollout is complete: 90 actor portraits/prototypes and 90 placed tokens across 18 scenes,
with custom artwork and placement preserved. [Verification](default-pass/poligon-rollout-20261129.json).

## Evidence and scope

Checked dnd5e 6.0.6's `module/config.mjs:4585` (`defaultArtwork`), its five actor defaults,
thirteen item defaults, three generic document icons and two configured ActiveEffect paths.
Visually inspected the 22 available SVGs served by the installed sandbox system in a temporary
browser tab; the twenty-third configured path, `active-effects/base.svg`, returned 404.
The temporary tab was closed. No game documents were created or modified.

Source consumers:

- `module/documents/actor/actor.mjs:3716`: `Actor5e.getDefaultArtwork()` returns the selected
  actor-type graphic for both `img` and token `texture.src`.
- `module/documents/item.mjs:1638`: `Item5e.getDefaultArtwork()` uses the item-type mapping.
- `module/applications/create-document-dialog.mjs:104`: the create dialog reads these defaults.
- `module/applications/compendium-browser.mjs:141–204`: several category icons use literal
  system paths. Changing `defaultArtwork` alone will not update those category icons.
- The module currently has no `defaultArtwork` override in `scripts/`. Its
  `scripts/actors/character-defaults.mjs` handles starting movement, not artwork.

This is an audit of fallback/category artwork, not another audit of individual Bestiary
portraits or tokens. The existing 52/52 creature-art coverage remains intact.

## New artwork queue

All five targets below are now delivered. The generation used [Pipeline.md](Pipeline.md): three concepts per
subject, shared 3×3 atlases with declared empty trailing cells, pure white masks, broad cuts,
safe margins and inspection at 64/32/16 px. Review in the existing graphics reviewer before
copying exact approved SVG/WEBP pairs. Batches 151–153 hold the three concepts described in
[the generation handoff](default-pass/README.md); the table records their source briefs.

| Subject | Existing graphic under `systems/dnd5e/icons/svg/` | Final module target | Generation brief |
|---|---|---|---|
| Character | `actors/character.svg`: fantasy adventurer carrying a staff and bedroll | `icons/defaults/character.svg` + `.webp` | Generic adult wasteland traveller, plain practical jacket, compact backpack and broad equipment strap. Natural proportions, restrained or featureless face, neutral gender presentation. A: bust with pack visible behind one shoulder. B: compact three-quarter figure with the same practical kit. No fantasy staff, pointed ears, heroic armour, scenery, tiny straps or beard stereotype. |
| NPC | `actors/npc.svg`: spiked dragon head | `icons/defaults/npc.svg` + `.webp` | Anonymous adult wasteland inhabitant in a plain work jacket, distinct from the equipped player traveller. A: frontal bust with broad turned collar. B: three-quarter bust with a simple work cap. Natural proportions, minimal face, neutral expression. No dragon, fantasy species, named creature, caricature or detailed portrait. |
| Encounter | `actors/encounter.svg`: three swords planted upright | `icons/defaults/encounter.svg` + `.webp` | Roadside confrontation represented by one stout improvised barricade and one complete practical rifle. A: low salvaged road barrier, rifle leaning diagonally beside it. B: compact stacked-scrap barricade with rifle silhouette above, separated by broad negative space. No combatants, firing effects, swords, fantasy crest, tiny rubble, letters or warning text. |
| Klasa | `items/class.svg`: horned warlord helmet | `icons/defaults/class.svg` + `.webp` | Generic survivor-role emblem using an identification tag with a compact shoulder/vest silhouette. A: tag beside a plain vest bust. B: broad tag overlapping a simple jacket shoulder. Do not select or copy one of the six actual class emblems, favour a combat role, or use a fantasy helmet, rank insignia or text. |
| Profesja | `items/subclass.svg`: winged elf helmet | `icons/defaults/profession.svg` + `.webp` | Plain occupational ID badge clipped to a broad work-jacket pocket, with one large blank name bar and at most one broad fastening cut. A: upright badge on pocket. B: badge tilted slightly across pocket flap. Neutral across professions; distinguish from Klasa's tag and bust. No readable text, microscopic details, mechanic-only tool emblem or fantasy helmet. |

These are briefs for GM selection. Queueing them does not approve a particular composition
or the subsequent M9 finish.

## Existing-art reuse and wiring backlog

These findings need mapping or consumer work, rather than new generation requests. Listed
module glyphs already exist; retain their approved masters and normal finish/export policy.

| Default | Current mismatch | Existing module art to reuse |
|---|---|---|
| Actor `vehicle` | Ship's wheel | `icons/proficiencies/pojazdy.svg` (vehicle/steering glyph) |
| Item `consumable` | Fantasy round potion | `icons/items/loot/chemia.svg` for the broad chemical/consumable category; use existing subtype-specific art where known |
| Item `equipment` | Lamellar fantasy armour | `icons/armor/kamizelka-taktyczna.svg` |
| Item `loot` | Treasure chest with crown | `icons/items/loot/czesci.svg` (salvaged barter goods) |
| Item `tool` | Stone-age crafting emblem | `icons/weapons/klucz_francuski.svg`, already used for the tool proficiency category |
| Item `weapon` | Crossed sabres | `icons/abilities/szkolenie-w-broni.svg`, already used for the weapon proficiency category |
| ActiveEffect `base` | Configured `active-effects/base.svg` does not exist in the checked system | Existing generic `documents/active-effect.svg`; `active-effects/standard.svg` also exists. Correct the mapping separately, without ordering new art. |

Integration overrides `CONFIG.DND5E.defaultArtwork` and the compendium browser's matching
literal category icons in module source. Sandbox checks covered the create-actor/item dialogs,
new portraits and prototype-token defaults, native category consumers and custom artwork.
Existing actor portraits and token textures are stored values: changing a default is not
permission for a bulk portrait migration. Preserve custom artwork.

The module's `scripts/dev/character-closet.mjs:148` recognises `character.svg` and
`npc.svg` by filename, so it already recognises both new defaults as placeholders.
Neutral core `icons/svg/mystery-man.svg`
references in character creation and the merchant are fallback/wiring considerations, not
additional artwork subjects.

## Checked neighbours with no new art request

| Graphic | Disposition |
|---|---|
| Actor `group` | Tattered flag is already compatible with a wasteland party; keep it. |
| Item `background` | Plain road/signpost; setting-neutral. Existing origins have their own module glyphs. |
| Item `container` | Practical backpack; setting-neutral. Existing backpack items have their own module glyphs. |
| Item `feat` (`feature.svg`) | Plain star; functional generic symbol. |
| Item `facility` | Castle tower is fantasy art, but a NOE facility workflow was not established in this scoped check. Record for any future facility support, without ordering speculative assets. |
| Item `race` and `spell` | Dwarf and pentacle are fantasy art. NOE does not use species or spellcasting; no new assets requested for those unused concepts. |
| Generic documents: Actor, Item, ActiveEffect | Anonymous hood, simple bag and person with radiating lines; sufficiently neutral as generic fallbacks. |
| ActiveEffect `enchantment` | Magic rune sword; no NOE enchantment workflow established. No generation request. |

All five new subjects are delivered. Reuse proposals and inactive concepts remain separate
from that count. Inteligencja's final saved choice, Batch 149 A, is also delivered.

## Shield follow-up — 2026-11-29

The Tarcze proficiency maps to `icons/armor/tarcza.svg` in
`scripts/config/proficiency-icons-data.mjs:9`. The actual Tarcza equipment builder uses that
same master (`scripts/config/armor-data.mjs:318`); the compendium exports its approved M9
variant, `icons/finished/armor/tarcza.webp`. The sandbox's native proficiency metadata and
armour-compendium index confirm those exact paths. The master depicts a round scavenged lid
with a handle, matching the item description. It is not the stock core heraldic shield.

Stock shield symbols remain in separate defence UI/effects: `scripts/config/pasek-data.mjs:17`
(Unik), `scripts/pojazdy/jezdziec.mjs:49` (mounted defence),
`scripts/pojazdy/wojownik.mjs:119` (armoured vehicle effect), and
`scripts/combat/obrona.mjs:197,210` (fallbacks when no source-item art is available).
Shield parry normally inherits the actual equipped shield's `img`. These uses were audited,
not changed; they do not require a second physical-shield illustration.
