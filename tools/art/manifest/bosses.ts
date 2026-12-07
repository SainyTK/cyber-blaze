import type { ArtJob, SheetProcess } from '../types';
import { BACKDROP_MAGENTA, gridLayout, SHEET_RULES, STYLE_PIXEL } from './style';

const BOSS_CELLS = [
  'idle',
  'move',
  'windupA',
  'strikeA',
  'windupB',
  'strikeB',
  'stagger',
  'roar',
] as const;

type BossCell = (typeof BOSS_CELLS)[number];

type BossAnchor = NonNullable<SheetProcess['anchor']>;

interface BossSpec {
  id: string;
  bodyHeight: number;
  anchor: BossAnchor;
  keyTolerance?: number;
  emissive?: SheetProcess['emissive'];
  design: string;
  poses: Record<BossCell, string>;
}

const BOSS_COLS = 4;
const BOSS_ROWS = 2;
const BOSS_PALETTE_SIZE = 24;
const BOSS_FPS = 1;
const STYLE_REF = 'hero-kestrel-concept';
const ROW_NAMES = ['top', 'bottom'];

const CELL_MEANING: Record<BossCell, string> = {
  idle: 'neutral idle stance',
  move: 'moving forward',
  windupA: 'warning wind-up before the first attack',
  strikeA: 'first attack at full extension',
  windupB: 'warning wind-up before the second attack',
  strikeB: 'second attack at full extension',
  stagger: 'staggered by a heavy hit',
  roar: 'roar at full height',
};

const PLACEMENT: Record<BossAnchor, string> = {
  feet: 'The machine stays on the ground in every cell and never jumps.',
  center:
    'The machine is airborne in every cell, hovering at the centre of its cell at the same height within each row.',
};

const STYLE_REF_NOTE =
  'The attached image is a reference for art style, outline weight and pixel size only. Draw in exactly that style, but the subject here is completely different: do not copy that character, its colours, its cape or its energy trail. This boss machine is far larger than that character.';

const BOSS_SIZING =
  'Treat the canvas as eight separate square cells with an invisible wall between them: nothing from one pose may reach into a neighbouring cell. Every pose is centred in its own cell and is drawn small enough to leave a wide band of empty magenta, at least one sixth of a cell, between it and every neighbouring pose and every image edge. No pose is wider or taller than three quarters of a cell. When a lunge or a raised weapon would not fit, bend the body or shorten the reach and keep the margin. All eight poses share one scale, so the idle pose looks small inside its cell.';

const BOSS_RULES =
  'It is the same machine in all eight cells, with the same design, colours and proportions. Every cell uses the same three-quarter side view with the front of the machine turned to the right, and no cell shows it front-on. Both wind-up poses must read at a glance as warnings and look clearly different from the idle pose and from each other. Draw only the machine: no ground, no floor line, no cast shadows, no dust, no smoke, no glow halos, no light rays, no beams, no projectiles, no muzzle flashes, no motion lines, no slash arcs. Glowing parts are flat bright saturated pixels inside the outline. Magenta and purple-pink belong to the background only: no part of the machine, no eye and no spark uses them.';

const BOSSES: BossSpec[] = [
  {
    id: 'sandsaw',
    bodyHeight: 48,
    anchor: 'feet',
    emissive: {
      hues: [
        [0, 25],
        [45, 60],
      ],
    },
    design:
      'SANDSAW, a low burrowing crawler about as tall as a human-sized android but nearly three times as long. Its whole face is one huge vertical rotary saw blade, a toothed steel disc as tall as the body, held in a heavy fork yoke at the front, with an amber-glowing hub. The saw is the dominant feature: the full disc is in plain view in every cell and nothing covers its front half. Behind the saw the long low body is covered by five overlapping arched armour segments like the back of a pillbug, sand-scoured pale gunmetal worn down to rust at the edges. Six short digging legs with shovel claws carry it close to the ground (three visible on the near side). A thick segmented tail ends in a blunt scrap cannon nozzle. One glowing red eye slit sits in the yoke just above the saw. Its one accent colour is amber: the saw hub, a hazard stripe on each back segment and the vents on the tail.',
    poses: {
      idle: 'resting low on all six legs, saw upright and level in front, tail trailing low behind.',
      move: 'crawling forward mid-stride, front claws reaching ahead, back segments slightly arched, saw tilted a little downward.',
      windupA:
        'front half reared up with the front legs off the ground, the saw lifted high above its own back and tilted backward, hind legs bent deep, body coiled like a spring.',
      strikeA:
        'lunging with the rear end kicked up and the tail held stiff and straight behind it, the whole body tilted steeply nose down, the saw driven down and forward into the ground line just ahead of the front legs.',
      windupB:
        'crouched flat with the saw lowered, the tail curled high over the back like a scorpion sting with the cannon nozzle aimed forward, tail vents bright amber.',
      strikeB:
        'the tail snapped fully forward over the head at full extension with the nozzle wide open, the body rocked back on its hind legs by the recoil.',
      stagger:
        'flinching like a startled cat and clearly different from every other cell: the middle of the back hunched up high, the head and the saw hanging down crooked on a bent yoke with the saw tipped at a slant, front legs curled in off the ground, tail tucked under the body, back segments jolted apart, a few small spark pixels touching the bent yoke.',
      roar: 'reared up on its hind legs at full height, saw raised toward the sky, all free legs spread wide, back segments flared open like a fan, tail raised high.',
    },
  },
  {
    id: 'rimehound',
    bodyHeight: 44,
    anchor: 'feet',
    design:
      'RIMEHOUND, a lean four-legged hunter machine built like a greyhound, about as tall at the head as a human-sized android and twice as long. Long thin digitigrade legs end in hooked steel claws, the waist is narrow and the chest deep. The head is a long wedge with a hinged jaw full of steel teeth, and the inside of the maw glows icy cyan. Three cylindrical cryo tanks of frosted glass stand in a row along its spine, filled with glowing icy cyan coolant and joined to the jaw by ribbed hoses. A stiff segmented tail ends in a blade. The armour is dark gunmetal with rust at the joints and white frost crusted on the upper edges. One glowing amber-orange eye sits on the side of the head. Its one accent colour is icy cyan: the maw, the tanks and thin coolant lines on the legs.',
    poses: {
      idle: 'standing alert on four straight legs, head level, jaw closed, tail straight out behind.',
      move: 'running at full stride, front legs reaching far forward and hind legs pushing off behind, body stretched long and low.',
      windupA:
        'crouched to pounce, chest almost touching the ground with the front legs folded, haunches raised high, head low, jaw closed, tail pointing straight up.',
      strikeA:
        'lunging forward off planted hind legs with the body angled upward, both front claws slashing forward, jaws wide open biting, tail curled up over the back.',
      windupB:
        'all four legs planted wide, neck arched up and back with the head pointing at the sky and the jaws clamped shut, spine hunched, the three tanks at their brightest.',
      strikeB:
        'head thrust forward and low at full neck extension with the jaws gaping to their limit to show a cyan nozzle in the throat, front legs braced stiff ahead, hindquarters raised, vent flaps open on the tanks.',
      stagger:
        'knocked back onto its haunches, head snapped up and backward, one front leg lifted and flailing, one tank cracked, a few small spark pixels at the neck joint.',
      roar: 'reared up on its hind legs at full height, front legs spread wide with claws out, head thrown back and jaws fully open in a howl, tail raised.',
    },
  },
  {
    id: 'sluicer',
    bodyHeight: 66,
    anchor: 'feet',
    emissive: { hues: [[150, 200]] },
    design:
      'SLUICER, a tall eel-like pipe serpent rising from a pump housing, about one and a half times the height of a human-sized android. The base is a squat heavy cast-iron pump housing, a bolted drum with flanged ports, a valve wheel and four stubby piston feet. From its top rises a long thick serpent neck built from ribbed pipe segments joined by bolted brass collar rings, held in an S curve, with a row of thin steel fins along its back. The neck ends in a blunt eel head: a round pipe mouth ringed with inward-pointing steel teeth and a hinged lower jaw, with a teal glow deep in the throat. The metal is rust-red oxide paint over dark gunmetal with dull brass collars. One round glowing yellow eye lens sits on the side of the head. Its one accent colour is teal: the throat and narrow sight-glass bands along the neck.',
    poses: {
      idle: 'housing planted on its four feet, the neck raised in a relaxed S curve, head level and looking right, mouth closed.',
      move: 'the housing shuffling forward with two feet lifted, the neck leaning forward in a long shallow curve, head lowered ahead of the base.',
      windupA:
        'the neck reared far back and high like a cobra about to strike, the head pulled back behind the housing and angled down, jaws open to show the teeth.',
      strikeA:
        'the neck arched up and over in a tight hook, the head slamming straight down to bite the ground just ahead of the front feet, the housing tipped forward on its front feet.',
      windupB:
        'the neck compressed into a tight low coil above the housing like a wound spring, head tucked in the centre pointing right with the mouth shut, the sight-glass bands at their brightest teal.',
      strikeB:
        'the neck shot out straight and rigid, horizontal like a cannon barrel, the jaws opened wide into a round nozzle, the housing rocked back on its rear feet.',
      stagger:
        'the neck thrown backward with a sharp kink in the middle, the head lolling upside down behind the housing, one pipe segment burst open with a few small spark pixels, the housing tilted.',
      roar: 'the neck stretched straight up to its full height, head pointing at the sky with the jaws at full gape, all the fins flared out, the valve wheel and side ports of the housing blown open.',
    },
  },
  {
    id: 'gantryHawk',
    bodyHeight: 42,
    anchor: 'center',
    emissive: { hues: [[340, 20]] },
    design:
      'GANTRY HAWK, a raptor-shaped heavy lifter drone that never lands, about as tall as a human-sized android and almost twice as wide as it is tall with its wings out. It is seen from the side with both wings visible, the near wing in front of the body and the far wing behind it. The head is a steel wedge with a hooked beak clamp. The barrel-chested fuselage carries two wide flat cargo wings, each with a round lift fan set into it and a trailing edge of long feather-like flap plates, and a fan tail of flat steel plates. Two thick legs hang under the body and end in three-pronged grapple talons. Two hinged bay doors cover a launcher rack in the chest. The plating is pale gunmetal with rust streaks. One glowing red eye sits on the side of the head. Its one accent colour is hazard yellow with black diagonal stripes, on the wing tips, the chest doors and the leg cuffs.',
    poses: {
      idle: 'hovering level, wings held out flat and slightly raised, legs hanging relaxed with talons half closed, tail level.',
      move: 'flying forward, body pitched nose down, wings swept back, legs tucked up against the belly, tail streaming straight behind.',
      windupA:
        'body pitched steeply nose up, wings swept high and back above the body, both legs swung forward under the chest with the talons spread wide open.',
      strikeA:
        'stooping diagonally down and to the right, head lowest, wings half folded, both legs thrust out at full stretch ahead of the beak with the talons snapping shut.',
      windupB:
        'hovering upright with the wings raised into a steep V above the back, the chest bay doors swung half open to show the launcher rack, head pulled back.',
      strikeB:
        'wings snapped down and forward, the chest bay doors fully open with the launcher rack pushed out in front, head lowered behind it, tail fanned wide.',
      stagger:
        'tumbling backward out of control, the near wing bent upward and the far wing drooping, head snapped back, legs dangling loose and apart, a few small spark pixels at the wing root.',
      roar: 'body upright and vertical, both wings stretched to their maximum span, talons spread wide below, tail fanned, beak wide open in a screech.',
    },
  },
  {
    id: 'mulcher',
    bodyHeight: 58,
    anchor: 'feet',
    design:
      'MULCHER, a walking harvester rig about one and a quarter times the height of a human-sized android and very broad. It walks on two thick reverse-jointed legs with wide three-toed feet. The hunched torso is built around a huge horizontal intake drum, a cylinder covered in rows of hooked teeth, set in an open housing in the chest with a hinged upper and lower guard plate like a mouth. A small sensor head is sunk between the shoulders. Each of the two long arms ends in a cutting tool, a long curved sickle bar with a serrated edge, as long as the leg. A bent exhaust chute rises from the back. The body is dark gunmetal and heavy rust, with dark green vines and moss hanging from the shoulders, arms and chute. One glowing amber-yellow eye lamp sits in the head. Its one accent colour is crimson: the teeth of the drum and the cutting edge of both sickle bars.',
    poses: {
      idle: 'standing hunched on both feet, arms hanging with the sickle bars pointing down and forward, drum guards half closed, vines hanging straight.',
      move: 'striding forward with one leg lifted high and the body rocking forward, arms swinging opposite the legs, vines trailing back.',
      windupA:
        'knees bent deep, torso twisted back, both arms raised high overhead with the sickle bars crossed behind the head.',
      strikeA:
        'a lunging step forward with both arms slashed down in front, the two sickle bars crossing like shears near the ground just ahead of the front foot.',
      windupB:
        'leaning far back, both arms spread out wide and back, the chest guard plates cranked wide open so the whole drum shows, glowing hot crimson.',
      strikeB:
        'bent forward at the waist with the chest thrust out in front, guard plates gaping to their limit and the drum pushed forward on its rails, both arms thrown straight back behind the body.',
      stagger:
        'reeling backward on one leg with the other foot off the ground, arms flung up loose, head knocked sideways, one drum tooth snapped off, a few small spark pixels at the hip.',
      roar: 'standing at full height with legs wide apart, both arms spread wide and raised with the sickle bars pointing outward, chest guards wide open, head tilted up, vines swinging out.',
    },
  },
  {
    id: 'crucibleKnight',
    bodyHeight: 64,
    anchor: 'feet',
    design:
      'CRUCIBLE KNIGHT, a tall executioner machine in human shape, about one and a half times the height of a human-sized android, broad at the shoulder and narrow at the waist. Its black iron plate armour is split by thin molten orange seams, like cooling slag. The helm is a tapering flat-topped executioner hood of riveted iron with no face. Each huge shoulder guard is shaped like an upturned crucible bowl. A ragged skirt of ash-grey chain mesh hangs from the waist to the knees. In its right hand it carries a huge cleaver: a thick rectangular slab blade on a two-handed haft, the whole weapon about as long as the knight is tall, with the cutting edge heated to glowing orange. The left forearm is an oversized pouring gauntlet with a vented palm. One glowing ice-blue eye slit crosses the helm. Its one accent colour is molten orange: the armour seams, the cleaver edge and the gauntlet vent.',
    poses: {
      idle: 'standing upright with feet apart, holding the cleaver across the body in the right hand with the blade angled down toward the ground in front, left arm at its side.',
      move: 'striding forward with a long heavy step, torso leaning in, the cleaver carried over the right shoulder, skirt swinging back.',
      windupA:
        'both hands on the haft with the cleaver raised overhead and tilted back behind the head, back arched, front foot lifted to step in.',
      strikeA:
        'the cleaver chopped all the way down so the blade bites the ground just in front of the leading foot, body bent deep forward over a bent front knee, both hands low on the haft.',
      windupB:
        'turned side on in a low crouch, the cleaver held back behind the body in the right hand, the left gauntlet drawn back to the hip with its palm vent at its brightest.',
      strikeB:
        'the left arm thrust straight out in front at shoulder height with the palm open and fingers spread, body leaning forward, the cleaver trailing behind.',
      stagger:
        'reeling backward with the head snapped back and one knee buckling, the cleaver dropped low with its tip dragging behind, left arm flung up, a few small spark pixels at a cracked chest seam.',
      roar: 'standing at full height with legs wide, the cleaver thrust up and back at an angle in the right hand, left arm spread wide to the front with the fist clenched, head thrown back, every seam at its brightest.',
    },
  },
  {
    id: 'dustmaw',
    bodyHeight: 88,
    anchor: 'feet',
    design:
      'DUSTMAW, a four-legged siege walker about twice the height of a human-sized android and longer than it is tall. A massive armoured hull like a tank body is carried on four thick pillar legs with wide splayed hydraulic feet. The whole front of the hull is a grinder jaw: a hinged upper and lower jaw lined with toothed crusher rollers, big enough to swallow a car. A long-barrelled howitzer sits on a rotating mount on its back, with recoil pistons and an ammunition hopper, and two short exhaust stacks rise behind it. Chains hang under the belly. The armour is rust-red and sand-scoured ochre plate over dark gunmetal joints. One glowing red eye lens sits in an armoured brow slit above the jaw. Its one accent colour is amber: hazard chevrons on the leg plates, the lit vents along the hull and the glowing howitzer breech.',
    poses: {
      idle: 'standing square on four straight legs, jaw closed, the howitzer barrel level and pointing right.',
      move: 'mid-stride with the near front leg lifted high and forward and the far rear leg lifted, hull pitched slightly forward, chains swinging back.',
      windupA:
        'sunk back on its haunches like a bull about to charge, rear legs bent deep, front legs braced straight, the head drawn back and the jaw cranked open to its widest with every roller showing.',
      strikeA:
        'lunging forward with the rear legs extended behind and the hull tilted nose down, the jaw snapped shut at ground level just ahead of the front feet.',
      windupB:
        'squatting low with all four legs spread wide and braced, jaw closed, the howitzer barrel raised to a steep angle with its recoil pistons extended and the breech at its brightest amber.',
      strikeB:
        'the howitzer barrel levelled to the right and driven halfway back into its sleeve by the recoil so it looks short, the whole hull kicked back and tilted nose up with the rear legs compressed and both front feet clearly lifted off the ground, jaw closed.',
      stagger:
        'broken and off balance, clearly different from every other cell: the near front leg buckled and folded under so the hull lists heavily to the front corner, the howitzer knocked off its mount with the barrel sagging limp and pointing down at the ground behind the tail, the jaw hanging wide open and slack, one armour plate knocked loose, a few small spark pixels touching the buckled knee.',
      roar: 'reared up on its hind legs at full height, both front legs lifted and spread wide in the air, the jaw gaping at the sky, the howitzer barrel pointing straight up, every vent open.',
    },
  },
  {
    id: 'glacis',
    bodyHeight: 96,
    anchor: 'feet',
    design:
      'GLACIS, a hulking two-legged cryo warden about twice the height of a human-sized android and nearly as wide as it is tall. It has an enormous barrel torso, short thick legs with wide flat feet and a small head sunk under a domed armoured cowl. Its forward arm carries a tower shield: a huge jagged slab of translucent pale blue ice frozen onto a steel frame, as tall as its torso. Its other arm is a freeze cannon: a thick barrel wrapped in coolant coils that ends in a wide bell muzzle hung with icicles, fed by ribbed hoses from two cryo cylinders on its back. The armour is frost-white and pale grey-blue plate over a dark navy frame, with icicles hanging from the shoulders. One glowing red-orange eye slit sits under the cowl. Its one accent colour is pale blue: the ice slab, the cannon coils and thin coolant lines on the chest.',
    poses: {
      idle: 'standing with feet apart, the ice shield held upright in front of the body, the cannon arm lowered at its side with the barrel pointing right.',
      move: 'a heavy step forward with one foot lifted, body rocking to the side, shield held ahead, cannon arm swinging back.',
      windupA:
        'the shield arm raised high overhead with the slab tilted back behind the head, torso twisted back, knees bent, cannon arm low for balance.',
      strikeA:
        'the shield slammed down edge first into the ground just in front of the leading foot, body lunging forward over a bent front knee, cannon arm pulled back.',
      windupB:
        'a wide braced stance with the shield swung back out of the way behind the body, the cannon arm drawn back with the elbow far behind and the barrel pointing right at hip height, the coils at their brightest.',
      strikeB:
        'the cannon arm punched straight out in front at full extension and shoulder height, muzzle wide open, the body leaning in behind it, the shield arm thrown back.',
      stagger:
        'rocked back on its heels with the shield arm flung wide open to expose the chest, a deep crack and a missing chunk in the ice slab, the cannon drooping to the ground, head knocked back, a few small spark pixels on the chest.',
      roar: 'standing at full height with legs wide, both arms raised and spread wide, the shield lifted high on one side and the cannon lifted high on the other with its muzzle to the sky, chest pushed out, head tilted back.',
    },
  },
  {
    id: 'undertow',
    bodyHeight: 100,
    anchor: 'feet',
    design:
      'UNDERTOW, a many-armed pump hydra anchored in a reservoir housing, more than twice the height of a human-sized android. The base is a squat wide riveted tank with flanged ports, pressure gauges and valve wheels, standing on four short anchor struts with clamp feet. Five thick flexible pipe arms rise from its open top, each built from ribbed segments joined by brass collars. The central arm is the tallest and carries the main head, an armoured pump head with a round intake maw ringed with steel teeth. Two arms end in heavy three-fingered grabber claws. Two arms end in tapered nozzle heads. The steel is painted dark teal, corroded to brown at the seams. One large glowing toxic green eye sits on the main head and no other arm has an eye. Its one accent colour is bright teal: glowing sight-glass bands along every arm and a glow inside the maw.',
    poses: {
      idle: 'the tank planted on its struts, the five arms swaying upright in loose curves, main head highest and looking right, claws half open.',
      move: 'the two claw arms reaching forward and gripping low in front to drag the tank along, the tank tilted forward with its rear struts lifted, the other arms trailing back.',
      windupA:
        'both claw arms raised high and drawn far back behind the tank with the claws wide open, the main head ducked low and forward.',
      strikeA:
        'both claw arms bent in high arches and smashed down to ground level just in front of the tank with the claws clenched, the main head pulled back above them.',
      windupB:
        'the two nozzle arms wound into tight spring coils on each side of the main head with the nozzles aimed right, claw arms folded down against the tank, every sight-glass band at its brightest.',
      strikeB:
        'the two nozzle arms and the main head levelled to the right side by side like a battery of cannons, nozzles and maw wide open, the tank rocked back, claw arms folded back.',
      stagger:
        'all five arms thrown backward in a tangle, the main head hanging down limp, one arm kinked and torn open with a few small spark pixels, the tank tilted back on two struts.',
      roar: 'all five arms fanned out wide like an open hand at their full height, the main head straight up in the centre with the maw gaping, both claws spread open, nozzles flared.',
    },
  },
  {
    id: 'zenith',
    bodyHeight: 92,
    anchor: 'feet',
    keyTolerance: 0.65,
    design:
      'ZENITH, a mantis-like climbing mech about twice the height of a human-sized android, thin and long-limbed. A long narrow thorax is held upright at an angle and a long segmented abdomen stretches out behind as a counterweight. It stands on four long thin climbing legs that end in spiked clamp feet. The small triangular head has two short sensor vanes. Its two blade arms fold in front of the chest like the forelegs of a mantis, each forearm a long scythe blade as long as the thorax. Two thin tether booms rise from its back like fishing rods, each ending in a short cable and a heavy barbed hook. The armour is pale steel and white plate over a dark navy frame. One large glowing hot pink eye fills the side of the head, ringed by a dark navy rim. Its one accent colour is the same hot pink, as a thin glowing line along the cutting edge of each blade arm, always inside the dark outline of the blade. This hot pink is a warm rose pink that leans toward red, with no purple in it, so it can never be confused with the purple magenta of the background.',
    poses: {
      idle: 'standing tall on four legs, thorax upright, blade arms folded in front of the chest, tether booms angled back, abdomen level.',
      move: 'stalking forward with one front leg and the opposite rear leg lifted high, thorax tilted forward, blades still folded, abdomen raised.',
      windupA:
        'thorax reared up and leaning back, both blade arms unfolded and raised high above and behind the head, rear legs bent deep, front legs braced.',
      strikeA:
        'thorax lunged forward and low with both blade arms scissored down in front, blade tips at the ground just ahead of the front feet, abdomen raised high behind.',
      windupB:
        'blade arms folded tight against the chest, body crouched, both tether booms bent far back behind the abdomen like fishing rods about to be cast, hooks hanging at the rear.',
      strikeB:
        'both tether booms whipped forward over the head, the two hooks hanging out in front on short taut cables, body leaning forward on stiff front legs.',
      stagger:
        'knocked back with both front legs off the ground and flailing, blade arms flung apart and limp, head twisted backward, tether booms drooping, a few small spark pixels at the neck joint.',
      roar: 'reared up on its two rear legs at full height, both blade arms spread wide and raised like wings, front legs lifted and spread, tether booms flared out behind, head thrust forward.',
    },
  },
  {
    id: 'thornmother',
    bodyHeight: 104,
    anchor: 'feet',
    emissive: { hues: [[340, 15]] },
    design:
      'THORNMOTHER, an assembler core that has grown like a plant, more than twice the height of a human-sized android. A large egg-shaped assembler core of rusted yellow and dark gunmetal armour plates sits on a thick trunk of braided cables that spreads into a wide skirt of root-like cable feet. On the front of the core, facing right, opens a huge flower of pointed green metal petals. Two long thorned cable vines as thick as a leg grow from the sides of the core and end in barbed hooks. Clusters of ribbed pale seed pods the size of a helmet hang on stalks from its upper back. Two small jointed assembler arms with welding tips hang under the flower. Thin cable creepers wrap the whole body. One large glowing crimson eye sits in the centre of the flower. Its one accent colour is bright leaf green: the petals and small buds along the vines.',
    poses: {
      idle: 'upright on its trunk, flower half open and facing right, the two thorn vines hanging in loose curves at its sides, pods hanging still.',
      move: 'creeping forward with the front root feet reaching ahead and the core tilted forward, vines and pods trailing back.',
      windupA:
        'the core leaning back, both thorn vines reared high and far back, coiled like whips about to crack, petals half closed around the eye.',
      strikeA:
        'the core lunging forward with both thorn vines whipped down in short tight arcs so the hooks bite the ground just in front of the root feet, the whole pose no wider than the idle pose plus one hook length.',
      windupB:
        'the petals shut tight into a pointed bud that hides the eye, the vines wrapped around the trunk, every pod stalk raised stiffly upright above the core with the pods swollen.',
      strikeB:
        'the flower burst wide open, the core thrust forward, every pod stalk flung forward over the top with the pods split open and empty.',
      stagger:
        'the core slumped backward and sideways on a bent trunk, petals drooping and crumpled, the eye half shut, vines lying limp, one pod burst, a few small spark pixels at a torn cable.',
      roar: 'stretched up to its full height on a straight trunk, the flower still seen from the side and facing right with every petal flared to its widest and the eye wide, both thorn vines and every pod stalk fanned out wide and high, root feet spread.',
    },
  },
  {
    id: 'magistrate',
    bodyHeight: 112,
    anchor: 'feet',
    design:
      'THE MAGISTRATE, the overseer of the foundry, a towering robed judge machine about two and a half times the height of a human-sized android, tall and narrow. A long robe of overlapping black iron plates and chain mesh falls from a high stiff collar to the ground and hides the legs, flaring at the hem like a bell. A broad mantle of iron plates lies over the shoulders with short chains hanging from it. A barred furnace door sits in the chest. The head is a long narrow iron mask with no mouth, topped by a furnace crown: a ring of tall chimney spikes around a bowl of molten metal. Each of its two long arms ends in a huge gavel hammer in place of a hand, a banded cylindrical forge hammer head with flat striking faces. One glowing ice-blue eye, a tall vertical slit of pale cyan-white light, sits in the mask and is clearly visible in every cell. Its one accent colour is molten orange: the crown, the furnace door, the hammer faces and a thin line along the robe hem.',
    poses: {
      idle: 'standing perfectly upright with the mask, chest and furnace door turned to the right in the same three-quarter side view as the other cells, both hammer arms lowered with the hammer heads level with its waist, robe hanging straight.',
      move: 'gliding forward with the body leaning in, the robe hem tilted and trailing behind, one hammer swung forward low and the other back.',
      windupA:
        'body leaning back, one hammer arm cocked up and back behind the shoulder with the hammer head beside the crown, the other hammer held low in front as a guard.',
      strikeA:
        'bowed deep forward at the waist with the raised hammer smashed down onto the ground just in front of the robe hem, the other arm thrown back, robe swinging.',
      windupB:
        'hunched forward in a coil with both hammer arms drawn back behind its body at waist height, the furnace door in the chest swung open and at its brightest.',
      strikeB:
        'both hammers clapped together in front of the chest at arm length, the two hammer faces meeting, the body lunging in behind them, furnace door wide open.',
      stagger:
        'bent backward at the waist with both hammer arms dropped and dragging, the head knocked sideways with the crown tilted and dimmed, the mask cracked, robe plates jolted apart, a few small spark pixels at the chest door.',
      roar: 'at its full height with a straight back and the mask and chest still turned to the right, one hammer arm flung out in front and one behind, both raised to crown height, the robe plates flared out wide, the crown at its brightest and tallest, head tilted back.',
    },
  },
];

function cellPosition(index: number): string {
  const row = ROW_NAMES[Math.floor(index / BOSS_COLS)];
  const column = (index % BOSS_COLS) + 1;
  return `${row} row, column ${column}`;
}

function bossPrompt(boss: BossSpec): string {
  const poses = BOSS_CELLS.map(
    (cell, index) =>
      `Cell ${index + 1} (${cellPosition(index)}), ${CELL_MEANING[cell]}: ${boss.poses[cell]}`,
  );
  return [
    'Sprite sheet of eight key poses for one original boss machine in a side-view action video game, seen from the side.',
    STYLE_PIXEL,
    STYLE_REF_NOTE,
    `The image is a wide landscape canvas, twice as wide as it is tall, divided into ${BOSS_CELLS.length} equal square cells. ${gridLayout(BOSS_COLS, BOSS_ROWS)}`,
    `The machine: ${boss.design}`,
    'The eight poses, one per cell.',
    ...poses,
    SHEET_RULES,
    PLACEMENT[boss.anchor],
    BOSS_SIZING,
    BOSS_RULES,
    BACKDROP_MAGENTA,
  ].join(' ');
}

function bossJob(boss: BossSpec): ArtJob {
  const set = `boss-${boss.id}`;
  return {
    id: set,
    prompt: bossPrompt(boss),
    refs: [STYLE_REF],
    process: {
      type: 'sheet',
      set,
      cols: BOSS_COLS,
      rows: BOSS_ROWS,
      cells: [...BOSS_CELLS],
      bodyHeight: boss.bodyHeight,
      scaleReference: true,
      anchor: boss.anchor,
      fps: Object.fromEntries(BOSS_CELLS.map((cell) => [cell, BOSS_FPS])),
      loop: Object.fromEntries(BOSS_CELLS.map((cell) => [cell, false])),
      paletteSize: BOSS_PALETTE_SIZE,
      keyTolerance: boss.keyTolerance,
      emissive: boss.emissive,
    },
  };
}

export const BOSSES_JOBS: ArtJob[] = BOSSES.map(bossJob);
