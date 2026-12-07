import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { StageId } from '@shared/types';

interface SpriteSheetFile {
  sets: Record<string, { animations: Record<string, unknown> }>;
}

const SPRITES_PATH = fileURLToPath(
  new URL('../../client/public/assets/sprites.json', import.meta.url),
);

function readSpriteSheet(): SpriteSheetFile {
  if (!existsSync(SPRITES_PATH)) {
    return { sets: {} };
  }
  return JSON.parse(readFileSync(SPRITES_PATH, 'utf8')) as SpriteSheetFile;
}

const spriteSheet = readSpriteSheet();

export function propNamesFor(stage: StageId): string[] {
  const set = spriteSheet.sets[`props-${stage}`];
  return set ? Object.keys(set.animations) : [];
}
