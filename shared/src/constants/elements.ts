export const ELEMENTS = ['none', 'fire', 'ice', 'thunder'] as const;
export type Element = (typeof ELEMENTS)[number];

export const CHIP_ELEMENTS = ['fire', 'ice', 'thunder'] as const;
export type ChipElement = (typeof CHIP_ELEMENTS)[number];

export const ELEMENT_LABEL: Record<Element, string> = {
  none: 'NEUTRAL',
  fire: 'EMBER CHIP',
  ice: 'FROST CHIP',
  thunder: 'VOLT CHIP',
};

export const ELEMENT_COLOR: Record<Element, number> = {
  none: 0xbfe9ff,
  fire: 0xff6a2a,
  ice: 0x8fe6ff,
  thunder: 0xfff06a,
};

export const WEAKNESS_DAMAGE_MULTIPLIER = 1.5;
export const WEAKNESS_STAGGER_TICKS = 24;
export const BURN_TICKS = 180;
export const BURN_DAMAGE_PER_SECOND_FRACTION = 0.35;
export const CHILL_TICKS = 150;
export const CHILL_SPEED_FACTOR = 0.55;
export const SHOCK_CHAIN_COUNT = 3;
export const SHOCK_CHAIN_RADIUS = 56;
export const SHOCK_CHAIN_DAMAGE_FRACTION = 0.45;
export const SHOCK_STUN_TICKS = 18;
