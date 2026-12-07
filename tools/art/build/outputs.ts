import { join } from 'node:path';
import { ASSET_DIR, PREVIEW_DIR } from '../paths';

export const ATLAS_FOLDER = 'atlas';
export const SPRITES_FILE = 'sprites.json';

export function assetPath(...parts: string[]): string {
  return join(ASSET_DIR, ...parts);
}

export function previewPath(name: string): string {
  return join(PREVIEW_DIR, `${name}.png`);
}
