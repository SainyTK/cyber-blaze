import type { StageId } from '@shared/types';
import type { ArtJob } from '../types';
import { BACKDROP_MAGENTA, gridLayout, STYLE_PIXEL } from './style';

interface StageProp {
  name: string;
  height: number;
  look: string;
}

interface StageMaterials {
  wall: string;
  floor: string;
  backwall: string;
  trim: string;
}

interface StageBrief {
  id: StageId;
  place: string;
  sky: string;
  far: string;
  mid: string;
  props: StageProp[];
  materials: StageMaterials;
  keyart: string;
}

const LAYER_SPECS = {
  sky: { width: 640, height: 270, paletteSize: 24 },
  far: { width: 810, height: 270, paletteSize: 20 },
  mid: { width: 960, height: 300, paletteSize: 28 },
} as const;

const KEYART_SPEC = { width: 480, height: 270, paletteSize: 48 } as const;

const PROPS_GRID = { cols: 4, rows: 2 } as const;

const MATERIAL_SPEC = { cols: 2, rows: 2, tileSize: 48, paletteSize: 24 } as const;

const MATERIAL_NAMES = ['wall', 'floor', 'backwall', 'trim'];

const STYLE_SCENERY =
  'Crisp HD pixel art scenery for a late-era 32-bit handheld side-scrolling action game: chunky clearly visible square pixels, hand-placed pixel clusters and dithering, a small limited palette, a flat side-on view, no anti-aliasing blur, no smooth airbrushed gradients, no 3D render look, no photo realism, no vector art.';

const SCENERY_TONE =
  'Colours are muted, desaturated and low in contrast, because bright character sprites are drawn in front of this image and must stand out against it: no pure white, no neon, no large saturated areas.';

const NO_FIGURES =
  'No characters, no people, no robots, no creatures, no text, no letters, no numbers, no logos, no watermark, no border, no frame.';

const OPEN_SKY_ONLY =
  'The whole image is open sky from the top edge to the bottom edge, and the bottom edge of the image is still sky: no horizon line, no land, no dunes, no sea, no mountains, no trees, no buildings, no ruins, no towers and no silhouettes of any kind.';

const STAGE_BRIEFS: StageBrief[] = [
  {
    id: 'meridian',
    place: 'Meridian Sink, a sun-scorched desert city of half-buried leaning towers at dusk',
    sky: `A desert dusk sky: deep indigo at the top with a few faint early stars, stepping down through dusty violet and muted magenta to burnt orange and pale sand-gold at the bottom. Long thin horizontal streaks of dust cloud catch the last light, and a pale hazy sun disc sits a little below the middle of the image in the exact horizontal centre, half veiled by dust. ${OPEN_SKY_ONLY}`,
    far: 'The far skyline of a drowned desert city: dozens of broken high-rise towers leaning at different angles and sinking into long dunes, with snapped tops, a few skeletal frames and a tilted water tower, all linked by a rolling dune line. Tones are dusty plum, faded mauve and a pale mauve-brown.',
    mid: 'Nearer ruins of the buried city: a leaning concrete tower stump with exposed floor slabs and rebar, a toppled crane boom, a rusted water tank on stilts, a half-buried pipeline arch and a bare billboard frame with no panel. Sand drifts are heaped against each one, and a low uneven dune no taller than one tenth of the image runs along the whole bottom edge joining their feet. Colours are rust brown, dusty ochre and shadowed steel blue.',
    props: [
      {
        name: 'brokenPylon',
        height: 88,
        look: 'a leaning steel lattice power pylon with snapped dangling cables',
      },
      {
        name: 'leaningLamp',
        height: 70,
        look: 'a bent street lamp post with a dead cracked lamp head',
      },
      {
        name: 'waterTank',
        height: 64,
        look: 'a small rusted water tank on four stilt legs',
      },
      {
        name: 'blankSign',
        height: 52,
        look: 'a sand-blasted blank road sign plate on a crooked post, with no writing',
      },
      {
        name: 'rustPipe',
        height: 42,
        look: 'a thick rusted pipe elbow rising out of a sand heap with a broken flange',
      },
      {
        name: 'rebarSlab',
        height: 34,
        look: 'a broken concrete slab chunk with bent rebar sticking up',
      },
      {
        name: 'carHusk',
        height: 30,
        look: 'a half-buried stripped car husk with empty windows',
      },
      {
        name: 'dryShrub',
        height: 26,
        look: 'a dead thorny desert shrub',
      },
    ],
    materials: {
      wall: 'sand-scoured concrete blocks in dusty ochre with fine cracks, pitting and faint rust streaks',
      floor: 'cracked sun-baked paving slabs with pale sand packed into the joints',
      backwall:
        'dark shadowed interior concrete in deep plum-brown with a faint exposed rebar grid',
      trim: 'a rusted orange-brown riveted steel plate with flaking paint',
    },
    keyart:
      'Half-buried skyscrapers lean out of rolling dunes at dusk, their broken tops catching the last orange light while their bases sink into indigo shadow. A low sun burns through dust on the horizon under an orange and magenta sky fading to indigo, wind lifts sand off the dune crests, and a rusted pipeline runs across the foreground.',
  },
  {
    id: 'tern',
    place: 'Tern Station, a frozen research base under aurora light',
    sky: `A polar night sky: deep navy with scattered small stars, crossed by wide soft curtains of aurora in muted green and violet that ripple across the full width at varying heights. The aurora is drawn in dithered vertical streaks, and there is no moon. ${OPEN_SKY_ONLY}`,
    far: 'A far line of jagged ice ridges and glacier peaks, with the small silhouettes of iced-over research domes, radio masts, a dish antenna and a row of storage tanks along their crest. Tones are cold slate blue, deep navy-teal and a pale grey-blue.',
    mid: 'Nearer buildings of the frozen base: a modular habitat block on stilt legs crusted with ice, a radar dish tower, a cluster of frosted fuel tanks, a guyed antenna mast and a wind turbine with a broken blade. Icicles hang from every overhang, and a low uneven snowdrift no taller than one tenth of the image runs along the whole bottom edge joining their feet. Colours are ice blue, grey-white frost and dark navy shadow, with one or two tiny dull amber window lights.',
    props: [
      {
        name: 'radioMast',
        height: 90,
        look: 'a thin lattice radio mast with guy wire stubs and a small frosted dish',
      },
      {
        name: 'iceSpire',
        height: 62,
        look: 'a jagged spire of pale blue ice',
      },
      {
        name: 'floodLamp',
        height: 58,
        look: 'a tripod flood lamp with an iced-over dark lamp head',
      },
      {
        name: 'markerPole',
        height: 46,
        look: 'a snow marker pole with a tattered plain cloth flag',
      },
      {
        name: 'weatherVane',
        height: 40,
        look: 'a small weather station post with spinning cups and a vane',
      },
      {
        name: 'heatVent',
        height: 34,
        look: 'a stubby heating vent pipe with a hooded cap and hanging icicles',
      },
      {
        name: 'supplyCrate',
        height: 28,
        look: 'a frosted metal supply crate half sunk in snow',
      },
      {
        name: 'fuelDrum',
        height: 26,
        look: 'two dented fuel drums crusted with frost',
      },
    ],
    materials: {
      wall: 'frosted pale blue-grey steel hull panels with rivet rows and patches of ice crust',
      floor:
        'hard-packed snow and rough ice over a steel deck plate, with scuffed grey tread marks',
      backwall: 'dark navy quilted insulation panels with thin seam lines',
      trim: 'a pale steel panel with a row of small vent slots and a muted teal band across the middle',
    },
    keyart:
      'Snow-buried research domes and antenna masts stand on an ice shelf under a deep navy sky filled with green and violet aurora. Ice blue and white drifts bury a walkway of half-collapsed modules, a single window gives a faint amber light, and the aurora reflects in a sheet of bare ice in the foreground.',
  },
  {
    id: 'deepwell',
    place: 'Deepwell Seven, a flooded underground pumping plant',
    sky: 'The far depths of a colossal underground cistern hall: a teal-black concrete vault ribbed with faint repeating arches fading into murk at the top, and soft cyan-green light wavering upward from unseen flood water, brightest in a dithered band along the bottom. Pale caustic ripples play across the vault, thin mist drifts, and a sparse even scatter of tiny dim amber hazard lamps recedes into the dark.',
    far: 'A far row of giant pump towers, arched aqueduct piers, pipe galleries and catwalk bridges standing in flood water, with pipes crossing between them. Tones are murky deep teal, dark blue-green and a slightly paler misty teal.',
    mid: 'Nearer plant machinery: a massive pump housing with a flywheel, a stack of vertical pipes with valve wheels, a concrete pier carrying a caged lamp, a sluice gate frame with hanging chains and a leaning gauge tower. A low uneven line of concrete footing and pipe runs no taller than one tenth of the image runs along the whole bottom edge joining their feet. Colours are dark teal concrete, corroded bronze-green pipe and deep shadow, with two or three tiny dull amber lamps.',
    props: [
      {
        name: 'standPipe',
        height: 88,
        look: 'a tall vertical standpipe with wall brackets, a flange joint and a small valve at the top',
      },
      {
        name: 'pumpUnit',
        height: 64,
        look: 'a squat pump unit with a motor drum and a bolted housing',
      },
      {
        name: 'hazardLamp',
        height: 54,
        look: 'a caged amber hazard lamp on a short steel post',
      },
      {
        name: 'gaugePost',
        height: 46,
        look: 'a post carrying two round pressure gauges with blank dials',
      },
      {
        name: 'valveWheel',
        height: 40,
        look: 'a floor valve with a large spoked hand wheel on a pipe stub',
      },
      {
        name: 'pipeElbow',
        height: 34,
        look: 'a fat corroded pipe elbow with bolted flanges',
      },
      {
        name: 'railSection',
        height: 30,
        look: 'a short bent section of safety railing',
      },
      {
        name: 'sealedDrum',
        height: 26,
        look: 'a sealed chemical drum with a plain diagonal hazard stripe band',
      },
    ],
    materials: {
      wall: 'dark teal poured concrete with horizontal formwork seams, small bolt holes and pale water stains',
      floor: 'wet dark steel diamond tread plate with a faint green algae film',
      backwall: 'near-black teal concrete tiles with thin mortar lines and patches of dark algae',
      trim: 'a corroded bronze-green metal panel with bolt heads and a muted amber and black diagonal hazard stripe',
    },
    keyart:
      'A vast flooded pump hall: rows of colossal concrete pillars and rusted pipes vanish into darkness above still water that glows cyan-green from below. Amber hazard lamps on catwalks throw small warm pools of light, a broken walkway dips into the water in the foreground, and thin mist hangs over the surface.',
  },
  {
    id: 'skyhook',
    place: 'Skyhook Spindle, a broken orbital elevator high above the clouds',
    sky: 'A twilight stratosphere seen from very high altitude: near-black indigo space with small stars at the top, stepping down through deep blue to a thin pale band of atmosphere that hugs the very gently curved horizon of the Earth low in the image. A soft orange sun rim glows along the middle of that horizon, and a dim blue-grey cloud deck lies far below along the bottom. The horizon sits at the same height at the left and right edges.',
    far: 'Far sections of the wrecked elevator rising out of a bank of cloud tops: broken ring segments, tall tether cables hanging slack, drifting truss frames and tilted solar panel wings. The cloud bank fills the bottom of the strip. Tones are pale steel grey-blue, dusky slate blue and a slightly warmer grey.',
    mid: 'Nearer station wreckage: a truss tower with snapped cross-bracing, a curved arc of broken ring hull, a docking clamp gantry, a solar panel wing on a mast and a cable anchor drum with taut tether cables rising out of frame. A low continuous run of deck plating and bent railing no taller than one tenth of the image runs along the whole bottom edge joining their feet. Colours are pale steel, blue-grey shadow and dull white panels, with a thin dull orange rim light on one side of each structure.',
    props: [
      {
        name: 'antennaArray',
        height: 86,
        look: 'a tall comms antenna array with three small dishes and whip aerials',
      },
      {
        name: 'tetherAnchor',
        height: 60,
        look: 'a heavy cable anchor block with a short length of thick braided tether rising from it',
      },
      {
        name: 'solarPanel',
        height: 56,
        look: 'a cracked solar panel wing on a short mast',
      },
      {
        name: 'brokenStrut',
        height: 48,
        look: 'a snapped truss strut standing upright with torn ends',
      },
      {
        name: 'warningBeacon',
        height: 42,
        look: 'a short navigation beacon post with a dim amber lamp cap',
      },
      {
        name: 'cargoPod',
        height: 34,
        look: 'a dented cylindrical cargo pod on a cradle',
      },
      {
        name: 'cableSpool',
        height: 30,
        look: 'a large cable spool on a side stand',
      },
      {
        name: 'ventStack',
        height: 28,
        look: 'a small pressure vent stack with a louvred cap',
      },
    ],
    materials: {
      wall: 'pale steel hull plating with clean panel lines, rivet rows and light scuffing',
      floor: 'light alloy deck grating with a regular slotted tread pattern',
      backwall: 'a dark blue-grey interior lattice of crossed truss members over a darker panel',
      trim: 'a dull white enamel panel with a thin muted orange stripe and recessed bolts',
    },
    keyart:
      'The broken stalk of an orbital elevator rises from a sea of clouds into a twilight stratosphere, its snapped tether trailing away toward the stars. The curve of the Earth glows with an orange sun rim on the horizon, pale steel ring segments and solar wings hang at odd angles, and a shattered platform juts out in the foreground.',
  },
  {
    id: 'verdigris',
    place: 'Verdigris Works, an overgrown factory jungle at night',
    sky: `A humid jungle night sky: deep blue-green darkness with scattered small stars and thin drifting bands of mist, and a pale moon with a soft dithered halo high in the exact horizontal centre behind a wisp of cloud. A few tiny dim teal spore lights float at random across the whole width. ${OPEN_SKY_ONLY}`,
    far: 'A far line of factory chimneys, silos, gantries and a gasometer frame smothered by towering jungle canopy, with hanging vines and broad tree crowns breaking the rooflines. Tones are deep blue-green, dark teal and a slightly paler misty green.',
    mid: 'Nearer overgrown machinery: a rusted yellow crane arm wrapped in vines, a storage tank split open by giant tree roots, a conveyor tower draped in creepers, a broken smokestack sprouting ferns and a huge gear half sunk among broad leaves. A low uneven tangle of roots and undergrowth no taller than one tenth of the image runs along the whole bottom edge joining their feet. Colours are deep greens, dull rusted yellow and cool moonlit edges, with a few tiny teal spore lights.',
    props: [
      {
        name: 'rustedArm',
        height: 80,
        look: 'a rusted yellow industrial robot arm frozen upright and wound with vines',
      },
      {
        name: 'vineLamp',
        height: 64,
        look: 'a factory lamp post strangled by creepers with a dead lamp head',
      },
      {
        name: 'vinePipe',
        height: 52,
        look: 'a vertical rusted pipe with a valve, wrapped in vines and moss',
      },
      {
        name: 'giantLeaf',
        height: 44,
        look: 'a cluster of huge broad jungle leaves on thick stalks',
      },
      {
        name: 'controlBox',
        height: 40,
        look: 'a mossy control cabinet on a stand with blank dead dials',
      },
      {
        name: 'conveyorEnd',
        height: 34,
        look: 'the broken end of a conveyor belt on legs with its rollers showing',
      },
      {
        name: 'sporePod',
        height: 30,
        look: 'a bulbous fungus pod plant dotted with small teal spore lights',
      },
      {
        name: 'fernCluster',
        height: 26,
        look: 'a low cluster of ferns growing through a cracked gear',
      },
    ],
    materials: {
      wall: 'dark green-grey riveted steel plates streaked with rust and patches of moss',
      floor:
        'mossy cracked metal floor plates with thin roots and small leaves pressed into the seams',
      backwall: 'dark teal-green corrugated sheet metal with rust blooms and thin creeping vines',
      trim: 'a rusted yellow painted steel panel with flaking paint and a row of rivets',
    },
    keyart:
      'A derelict factory swallowed by jungle at night: rusted yellow cranes and conveyor towers are bound in vines under huge trees, moonlight falls in pale shafts through the canopy, and small teal spore lights drift over a pool of dark water in the foreground.',
  },
  {
    id: 'kiln',
    place: 'The Kiln, a burning foundry citadel',
    sky: `A foundry sky choked with ash: heavy rolling clouds in black, charcoal and deep maroon fill the whole image, lit from underneath by a dull molten orange and deep red glow that is strongest along the bottom. Sparse tiny embers drift upward across the full width. ${OPEN_SKY_ONLY}`,
    far: 'The far ramparts of a foundry citadel: tall chimney stacks, blast furnace towers, crenellated walls, crane gantries and a great domed crucible hall. Tones are charcoal maroon, dark ember brown and a slightly paler smoky red-grey.',
    mid: 'Nearer foundry structures: a black iron furnace tower with narrow dull orange slits, a giant crucible hung from a gantry on chains, a row of iron pillars hung with plain crimson banners without symbols, a slag chute and a chain crane. A low uneven bank of slag and iron footing no taller than one tenth of the image runs along the whole bottom edge joining their feet. Colours are black iron, dark rust and deep red shadow, with small dull orange glows and muted crimson cloth.',
    props: [
      {
        name: 'bannerPole',
        height: 88,
        look: 'a tall iron pole carrying a long plain crimson banner with a ragged hem and no symbol',
      },
      {
        name: 'furnaceVent',
        height: 62,
        look: 'a riveted iron furnace vent stack with a dull orange glow in its grille',
      },
      {
        name: 'chainPost',
        height: 54,
        look: 'an iron post with a hook arm and a hanging length of heavy chain',
      },
      {
        name: 'crucibleBucket',
        height: 42,
        look: 'a small tipped crucible bucket on a pivot stand with cooled slag on its lip',
      },
      {
        name: 'brazier',
        height: 36,
        look: 'an iron brazier on three legs holding dull embers',
      },
      {
        name: 'ironBarricade',
        height: 34,
        look: 'a spiked iron barricade of crossed beams',
      },
      {
        name: 'slagCart',
        height: 30,
        look: 'a small iron slag cart on rail wheels',
      },
      {
        name: 'ingotStack',
        height: 24,
        look: 'a neat stack of dark iron ingots',
      },
    ],
    materials: {
      wall: 'black iron plates with heavy rivet rows and faint soot streaks',
      floor:
        'scorched cast iron floor plates with a raised stud pattern and thin seams of cooled slag',
      backwall: 'soot-black furnace brick with thin dull red cracks in the mortar',
      trim: 'a dark crimson enamelled iron panel with iron studs and one thin dull orange seam line',
    },
    keyart:
      'A black iron foundry citadel burns under ash clouds: rivers of molten metal run between towering furnace stacks, long crimson banners without symbols hang from the battlements, and a wide iron causeway leads toward a great furnace gate glowing orange and red.',
  },
];

function skyJob(stage: StageBrief): ArtJob {
  return {
    id: `stage-${stage.id}-sky`,
    prompt: `${STYLE_SCENERY} A wide panoramic backdrop with a 2:1 aspect ratio (twice as wide as it is tall), used as the farthest parallax layer behind a game level. ${stage.sky} The backdrop fills the whole image from edge to edge with no empty areas. There is no walkable ground, no floor and no foreground object anywhere in the image. Detail is spread evenly across the width, and no single focal object sits near the left or right edge. The left half and the right half are different from each other, never a mirror image. Colour transitions are drawn as stepped bands with dithering. ${SCENERY_TONE} ${NO_FIGURES}`,
    process: { type: 'background', stage: stage.id, layer: 'sky', ...LAYER_SPECS.sky },
  };
}

function farJob(stage: StageBrief): ArtJob {
  return {
    id: `stage-${stage.id}-far`,
    prompt: `${STYLE_SCENERY} A distant skyline silhouette layer for the stage ${stage.place}, as a wide panoramic strip with a 3:1 aspect ratio (three times as wide as it is tall). ${stage.far} Everything is drawn as flat hazy silhouettes in only two or three close muted tones, the farthest shapes palest, with almost no interior detail, no lights and no bright colours, so the layer sits far back. The silhouette is one continuous mass running the full width from the left edge to the right edge with no gaps. Its base is solid and touches the bottom edge everywhere, it fills the lower half to two thirds of the image, and its outline is at about the same height at the far left and far right edges. Everything above the silhouette is completely transparent, with alpha zero: no sky, no clouds, no haze, no glow, no stars, no sun, no moon. Transparent background with a real alpha channel. ${NO_FIGURES}`,
    transparent: true,
    process: { type: 'background', stage: stage.id, layer: 'far', ...LAYER_SPECS.far },
  };
}

function midJob(stage: StageBrief): ArtJob {
  return {
    id: `stage-${stage.id}-mid`,
    prompt: `${STYLE_SCENERY} A middle-distance scenery layer for the stage ${stage.place}, as a wide panoramic strip with a 3:1 aspect ratio (three times as wide as it is tall). ${stage.mid} The large structures stand in a row along the bottom edge as separate pieces, spread across the full width from the left edge to the right edge. Every structure is rooted at the bottom edge and cut off by it, and nothing floats. Their heights vary, the tallest reaching about four fifths of the image height. Between the structures there are wide empty gaps that are completely transparent, with alpha zero, and everything above and around the structures is transparent too: no sky, no clouds, no haze, no glow. The structures show readable panels, pipes and frames, in mid-dark tones with soft contrast. ${SCENERY_TONE} Transparent background with a real alpha channel. ${NO_FIGURES}`,
    transparent: true,
    process: { type: 'background', stage: stage.id, layer: 'mid', ...LAYER_SPECS.mid },
  };
}

function propList(props: StageProp[]): string {
  return props.map((prop) => prop.look).join('; ');
}

function propsJob(stage: StageBrief): ArtJob {
  const topRow = stage.props.slice(0, PROPS_GRID.cols);
  const bottomRow = stage.props.slice(PROPS_GRID.cols);
  return {
    id: `stage-${stage.id}-props`,
    prompt: `${STYLE_SCENERY} Every object has a dark navy outline. A sprite sheet of eight separate set-dressing props for the stage ${stage.place}. ${gridLayout(PROPS_GRID.cols, PROPS_GRID.rows)} Top row, left to right: ${propList(topRow)}. Bottom row, left to right: ${propList(bottomRow)}. Each prop is one single object seen from the side, standing upright on its own base, drawn large and centred in its own cell with clear empty margin on all sides, never touching or overlapping a neighbour. Colours are a little muted and weathered, lamps and lights are small and dull, and there is no magenta or pink anywhere on the props. No characters, no creatures. ${BACKDROP_MAGENTA}`,
    process: {
      type: 'props',
      set: `props-${stage.id}`,
      ...PROPS_GRID,
      names: stage.props.map((prop) => prop.name),
      heights: stage.props.map((prop) => prop.height),
    },
  };
}

function materialJob(stage: StageBrief): ArtJob {
  return {
    id: `stage-${stage.id}-material`,
    prompt: `${STYLE_SCENERY} A texture sheet for the stage ${stage.place}, on a square image: four flat square material swatches in a strict grid of 2 columns and 2 rows. Each swatch is a large perfect square of seamless tileable surface texture seen exactly straight on, like a scanned flat sample: no perspective, no depth, no visible sides, evenly lit with no light direction, no cast shadows, no vignette, no bevelled or darkened rim, no border and no frame. The pattern continues right up to all four edges of its swatch. The four swatches are the same size and are separated from each other and from the image edges by a narrow gutter of flat solid magenta (#FF00FF). Top left, the wall, the solid structural fill: ${stage.materials.wall}. Top right, the floor, the top walking surface: ${stage.materials.floor}. Bottom left, the back wall, a darker interior wall: ${stage.materials.backwall}. Bottom right, the trim, an accent panel: ${stage.materials.trim}. Colours are muted and low in contrast. No objects sit on top of the textures, and there is no magenta or pink inside the swatches. No text, no letters, no numbers, no labels, no icons, no watermark.`,
    process: { type: 'material', stage: stage.id, ...MATERIAL_SPEC, names: MATERIAL_NAMES },
  };
}

function keyartJob(stage: StageBrief): ArtJob {
  return {
    id: `stage-${stage.id}-keyart`,
    prompt: `${STYLE_SCENERY} A moody establishing illustration of ${stage.place}, in 16:9 widescreen format. ${stage.keyart} The scene has layered depth with strong atmospheric perspective and restrained dramatic lighting, and it is deserted. ${NO_FIGURES}`,
    process: { type: 'keyart', name: stage.id, ...KEYART_SPEC },
  };
}

function stageJobs(stage: StageBrief): ArtJob[] {
  return [
    skyJob(stage),
    farJob(stage),
    midJob(stage),
    propsJob(stage),
    materialJob(stage),
    keyartJob(stage),
  ];
}

const TITLE_JOB: ArtJob = {
  id: 'keyart-title',
  prompt: `Title key art illustration for an original side-scrolling action game, in 16:9 widescreen format. ${STYLE_PIXEL} Four free combat androids stand guard in a loose ring around a glowing fusion core on a ruined rooftop at dusk, each facing outward and ready. In the centre stands the Hearth Core: a glowing gold-white fusion sphere held in a three-armed steel cradle on a heavy crawler base, about one and a half times as tall as the androids, casting warm light on their backs. Front left is KESTREL, a slim duelist in dark steel-blue armour with plasma-cyan energy lines, a white faceplate with a cyan visor band, two swept-back head fins like a falcon crest and a short tattered grey half-cape on the left shoulder, holding a cyan energy blade low. Front right is CINDER, a stocky broad gunner in crimson and charcoal armour with gold trim, a heavy rotary repeater cannon built over the right forearm, two tall exhaust stacks on the back, a wide flat visor glowing orange and one short antenna on the left side of the helmet. Back left is ORYX, a tall long-legged lancer in sand-gold and bone-white armour over dark brown joints, with two long back-swept horns on the helmet, a narrow amber eye slit and a waist sash of torn banner cloth, holding a long spear with a glowing amber tip upright. Back right is NETTLE, a lithe low-crouched controller in dark olive and black armour with toxic green energy lines, a pointed hood-like cowl helmet with a single round green eye lens and two long cable tails hanging from the back of the hood, holding a segmented chain whip with a glowing green barbed tip in each hand. The rooftop is cracked concrete with bent rebar and a broken parapet. Behind them a ruined skyline of leaning towers sinks into haze under an orange and magenta sky fading to indigo, and the upper third of the image is calm open sky. No text, no title, no letters, no numbers, no logo, no watermark, no border, no frame.`,
  refs: ['hero-kestrel-concept'],
  process: { type: 'keyart', name: 'title', ...KEYART_SPEC },
};

export const STAGES_JOBS: ArtJob[] = [...STAGE_BRIEFS.flatMap(stageJobs), TITLE_JOB];
