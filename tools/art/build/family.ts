import type { SetFamily } from './types';

const FAMILY_PREFIXES: [string, SetFamily][] = [
  ['hero-', 'hero'],
  ['boss-', 'boss'],
  ['props-', 'stageProps'],
];

export function familyOf(setName: string): SetFamily {
  const match = FAMILY_PREFIXES.find(([prefix]) => setName.startsWith(prefix));
  return match ? match[1] : 'field';
}
