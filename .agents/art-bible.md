# CYBER BLAZE art bible

This file is the brief for every agent that generates or processes art.
All designs here are original to this project.
Never name, reference or imitate a character, enemy, boss, stage or logo from any existing game, film or comic, in a prompt or anywhere else.
Describe the style in words (late-era 32-bit handheld action game pixel art) and never by franchise name.

## Hard rules for generation

Generate every image with the Codex CLI through the project tool: `npm run art:gen -- <job id> [more ids] [--force] [--concurrency=2]`.
The tool runs `codex exec` once per job, finds the PNG by its session id and copies it to `art/raw/<job id>.png`.
Never call any other image service, never use an API key, and never run `codex login`.
If generation fails because Codex is not signed in or the quota is used up, stop all art work at once and report the exact error text.
A short rate-limit error may be retried after a 90 second wait, three times at most.
Run at most 2 jobs at once per agent.
Never read, list or copy anything under `~/.codex/generated_images` yourself: the tool does that for the session it started, and other sessions belong to other people.
Do not look at any directory outside this repository.

Each job lives in one manifest file under `tools/art/manifest/`.
Edit only the manifest file you were assigned.
Job types are defined in `tools/art/types.ts`, and shared prompt fragments are in `tools/art/manifest/style.ts`.
The file `tools/art/manifest/hero-kestrel.ts` shows a finished job entry, and `art/raw/hero-kestrel-concept.png` and `art/raw/pilot-run-sample.png` show what good output looks like.

After each generation, open the raw PNG with the Read tool and check it.
Regenerate (with `--force` and a sharper prompt) when the grid is wrong, a frame is missing or cut off, frames overlap, the character faces left, the design drifts from the concept, there is text or a watermark, or the background is not flat.
Stop after two retries of one job and keep the best result.

## Prompt conventions

Sprites, props and sheets use a flat solid magenta (#FF00FF) background, which the pipeline keys out.
Wide scenery layers that need transparency use `transparent: true`, which asks Codex for a real alpha channel.
Every character faces RIGHT.
Sheets use a strict grid and the prompt names the grid size and what is in each cell, in reading order.
Ask for the same scale in every cell, clear margins, no overlap, no grid lines, no text, no numbers, no drop shadows.
Do not ask for motion trails, slash arcs, muzzle flashes, explosions or glow halos on character sheets: the engine draws those with real lights.
A weapon blade or barrel itself is part of the sprite.
Pass the approved concept image through `refs` on every later sheet of the same character so the design stays fixed.
Keep each character to a limited palette of roughly 16 colours with dark navy outlines.

## Look

HD pixel art drawn like a late-era handheld action game: crisp hand-placed pixels, dark outlines, limited palettes per character, sharp anime-style silhouettes, big expressive poses.
The world palette is cold steel blue, rust and dusty earth in shadow.
Everything that fights carries one hot accent: crimson, gold, plasma cyan or toxic green.
Emissive parts (visors, blades, energy lines, enemy eyes) are drawn in a bright saturated colour so the pipeline can find them and make them glow.
Never produce flat vector art, glossy 3D renders or neon-on-black synthwave posters.

## Setting

Earth, long after the war ended.
An autonomous war foundry called the Kiln never stopped building soldiers, the Castborn.
Four free combat androids, the Ember Squad, escort the last fusion heart, the Hearth Core, across six ruined regions to the Kiln itself.

## Heroes

In-game standing height is given as `bodyHeight` in pixels.

KESTREL, duelist, plasma cyan, bodyHeight 46.
Dark steel-blue armour with cyan energy lines, white faceplate with a cyan visor band, two swept-back head fins like a falcon crest, a short tattered grey half-cape on the left shoulder.
Weapon: the Arc Edge, a cyan energy blade with a short hilt.
The concept is approved: `art/raw/hero-kestrel-concept.png`.

CINDER, gunner, crimson, bodyHeight 44.
Stocky and broad, crimson and charcoal armour with gold trim, a heavy rotary repeater cannon built over the right forearm, two tall exhaust stacks on the back, a wide flat visor glowing orange and one short antenna on the left side of the helmet.
No scarf, no shield, no long hair.
Melee uses the cannon as a club and a kick.

ORYX, lancer, gold, bodyHeight 50.
Tall and long-legged, sand-gold and bone-white armour over dark brown joints, two long back-swept horns on the helmet, a narrow amber eye slit, a waist sash of torn banner cloth.
Weapon: the Sun Pike, a long spear about one and a half times the body height with a glowing amber tip.

NETTLE, controller, toxic green, bodyHeight 43.
Lithe and low, dark olive and black armour with toxic green energy lines, a pointed hood-like cowl helmet with a single round green eye lens, two long cable tails hanging from the back of the hood.
Weapons: the Thorn Lashes, a segmented chain whip in each hand with a glowing green barbed tip.

Each hero needs these sheets, all as 4 by 2 grids of 8 cells, all with the concept in `refs`, all `set` named `hero-<id>`:

1. stand: idle, idle, idle, idle (breathing loop, the first cell is the neutral standing pose and carries `scaleReference: true`), victory, victory, hurt, hurt.
2. run: eight frames of a forward-leaning run cycle.
3. air: dash, dash (low forward dash, body almost horizontal), jump, jump (rising), fall, fall, wallSlide (clinging to a wall on the character's right side, sliding down), wallJump (kicking off the wall).
4. combo: attack1, attack1, attack2, attack2, attack2, attack3, attack3, attack3 (a three-hit ground combo, each hit a wind-up then a full extension, the third the biggest).
5. specials: airSlash, airSlash, dashSlash, dashSlash, charge, charge (braced stance gathering energy for a shot), shoot, shoot (firing arm thrust forward).
6. skills: skill1, skill1, skill1, skill2, skill2, skill2, down, down (collapsing to one knee, then lying shut down).

Hero skills, for the skill poses.
Kestrel: Gale Rush is a low blinking dash-cut, Skybreak is a rising cut then a plunging downward stab.
Cinder: Suppressor is a planted wide stance with the cannon levelled and spinning, Shrapnel Charge is an overhand throw.
Oryx: Lance Drive is a full-body charge with the pike levelled, Vault Breaker is a pole vault then an overhead slam.
Nettle: Reel is a long forward whip cast then a hard pull back, Maelstrom is a spin with both whips out.

Each hero also needs one portrait: a head and shoulders bust in three-quarter view on a flat dark steel-blue background, `process.type` `portrait`, size 48.

## The Castborn (enemies)

All share dull gunmetal and rust bodies with one glowing eye colour each, so they read at a glance.
Each is one 4 by 2 sheet: move, move, move, move, attack, attack, hurt, hurt.
`set` is `enemy-<kind>`.

dreg, bodyHeight 31: a hunched rifle trooper with a slab-like visorless head, a single red eye slit and a long rifle held at the hip.
whirr, bodyHeight 16: a fast rolling wheel drone, a spiked ring around a small body with one amber eye; the move frames show the wheel at four rotation steps.
bulwark, bodyHeight 42: a wide heavy trooper behind a tall riot shield that covers its whole front, red eye glowing over the top edge, a mace arm for the attack frames.
pallbearer, bodyHeight 22 (about 36 wide): a hovering bomber with two rotor pods and a fat bomb slung under the hull, orange eye, seen from the side.
tick, bodyHeight 11: a small six-legged crawling mine with a domed back and a green warning light; the attack frames show the dome split open and glowing.
longeye, bodyHeight 36: a thin sniper on digitigrade legs with a very long rifle and one large magenta-pink scope eye; the attack frames show it kneeling and aiming.
broodhauler, bodyHeight 38 (about 58 wide): a low armoured carrier on six stubby legs with a ribbed cargo back full of pods, violet eyes.
mite, bodyHeight 9: a tiny skittering four-legged unit with a violet eye.

One more sheet, `set` `scrap`, type `props`: eight separate pieces of machine wreckage (bolt, gear, armour plate, bent rod, spring, broken limb, cracked lens, hull shard), each about 6 to 10 pixels tall in game.

## Turrets and field objects

Each turret kind is one 3 by 2 props sheet, `set` `turret-<kind>`: the top row is the rotating head at levels 1, 2 and 3 pointing right, the bottom row is the mounting base at levels 1, 2 and 3.
Names in order: head1, head2, head3, base1, base2, base3.
Each level is visibly bigger: more barrels, extra armour plates, a brighter core.
Heads are about 14, 17 and 20 pixels tall in game and bases about 12, 14 and 16.
Pulse and mortar heads are drawn side-on pointing right with the pivot near the centre, because the engine rotates them to track targets.
Coil and barrier heads are drawn upright as on a floor mount, because the engine only rotates the whole turret to match its mount.

pulse: a compact twin-rail energy gun, cyan core; level 2 adds a second barrel pair, level 3 a rotary cluster and side shields.
mortar: a stubby wide-bore launcher angled upward, amber core; higher levels get a longer reinforced barrel and an ammunition drum.
coil: a tall coil spire with stacked rings and a violet orb on top; higher levels add rings and prongs.
barrier: a squat emitter post with two prongs and a green lens; higher levels add prongs and armour.

One props sheet `set` `field`, 4 by 2: pod (a drop pod falling, heat-scorched capsule), podOpen (the same pod split open and empty), crystalSmall (a small cyan-gold energy crystal shard), crystalLarge, beacon (a short planted revive beacon with a flickering lamp), socket (a hexagonal metal build pad seen from the side, with a glowing ring), shell (a mortar shell), grenade.

One props sheet `set` `core`, 2 by 2: coreHealthy (the Hearth Core, a glowing gold-white fusion sphere held in a three-armed steel cradle on a heavy crawler base, about 76 pixels tall in game), coreDamaged (cracked shell, sparks, dimmer), coreCritical (deep cracks, flickering red-orange), coreDead (dark, split, no glow).

One sheet `set` `fx-explosion`, 4 by 2: eight frames of one explosion from first flash to fading smoke ring, about 48 pixels tall at its largest, on magenta, frames named `burst`.

## Bosses

Each boss is one 4 by 2 sheet, `set` `boss-<id>`: idle, move, windupA, strikeA, windupB, strikeB, stagger, roar.
Every cell shows the whole machine at the same scale, facing right.
Windup poses must look clearly different from idle (weapon raised, body coiled) because players read them as warnings.
Give each boss one glowing eye colour and one accent colour so it stands out from the scenery of its own stage.

Mid-bosses, bodyHeight in brackets:
sandsaw (48): a low burrowing crawler with a huge rotary saw for a face and a segmented sand-scoured back, amber accents.
rimehound (44): a lean four-legged hunter with cryo tanks on its spine and an icy cyan maw.
sluicer (66): a tall eel-like pipe serpent rising from a pump housing, teal glow in its throat.
gantryHawk (42, flying, about 80 wide): a raptor-shaped lifter drone with wide cargo wings and grapple talons, yellow hazard stripes.
mulcher (58): a walking harvester rig with a toothed intake drum for a chest and two cutting arms, hung with vines.
crucibleKnight (64): a tall executioner in molten-seamed black armour with a huge cleaver.

Stage bosses:
dustmaw (88): a four-legged siege walker with a grinder jaw and a howitzer on its back, rust and amber.
glacis (96): a hulking cryo warden with an ice-slab shield arm and a freeze cannon arm, pale blue.
undertow (100): a many-armed pump hydra anchored in a reservoir housing, teal and toxic green.
zenith (92): a mantis-like climbing mech with two long blade arms and tether hooks, pale steel and hot pink eye.
thornmother (104): an assembler core wrapped in cable vines, with seed pods and a crimson eye in a green bloom.
magistrate (112): the Kiln's overseer, a towering robed foundry judge with a furnace crown and two gavel-hammer arms, black iron and molten orange.

## Stages

Each stage needs six images.

1. sky: the far sky, opaque, type `background`, layer `sky`, 640 by 270, about 24 colours.
2. far: a distant ruined skyline, `transparent: true`, layer `far`, 810 by 270, about 20 colours, in silhouette tones so it sits back.
3. mid: nearer structures and machinery, `transparent: true`, layer `mid`, 960 by 300, about 28 colours, with empty gaps between the pieces.
4. props: a 4 by 2 props sheet on magenta, `set` `props-<stage>`, eight set-dressing pieces between 24 and 90 pixels tall (pipes, pylons, wreckage, lamps, signs without text, plants where they fit).
5. material: a 2 by 2 sheet of flat square texture swatches with no perspective and no lighting direction, type `material`, names wall, floor, backwall, trim, tileSize 48: wall is the solid structural fill, floor is the top walking surface, backwall is a darker interior wall, trim is an accent panel.
6. keyart: one 16:9 illustration of the place with no characters and no text, type `keyart`, 480 by 270, about 48 colours.

The stages:
meridian: Meridian Sink, a sun-scorched desert city of half-buried leaning towers at dusk; orange and magenta sky fading to indigo, rust and sand.
tern: Tern Station, a frozen research base under aurora light; deep navy sky, green and violet aurora, ice blue and white.
deepwell: Deepwell Seven, a flooded underground pumping plant; dark teal concrete, glowing cyan-green water, amber hazard lamps.
skyhook: Skyhook Spindle, a broken orbital elevator high above the clouds; twilight stratosphere, the curve of the Earth, pale steel and an orange sun rim.
verdigris: Verdigris Works, an overgrown factory jungle at night; deep greens, moonlight, rusted yellow machinery, small teal spore lights.
kiln: The Kiln, a burning foundry citadel; black iron, molten orange and red, ash clouds, crimson banners without symbols.

One more key art job, name `title`: the four heroes standing guard around the glowing Hearth Core on a ruined rooftop at dusk, with no text.
