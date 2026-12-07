import type { AtlasManifest } from '@shared/types';
import { fileExists, readJson, readRaster } from '../io';
import { assetPath, SPRITES_FILE } from '../outputs';
import { cropRaster } from '../pixel';
import type { Raster, SpriteSet } from '../types';

async function readPage(cache: Map<string, Raster | null>, file: string): Promise<Raster | null> {
  if (!cache.has(file)) {
    const path = assetPath(file);
    cache.set(file, (await fileExists(path)) ? await readRaster(path) : null);
  }
  return cache.get(file) ?? null;
}

export async function loadBuiltSets(names: string[]): Promise<SpriteSet[]> {
  const manifest = await readJson<AtlasManifest>(assetPath(SPRITES_FILE));
  if (!manifest) {
    return [];
  }
  const cache = new Map<string, Raster | null>();
  const sets: SpriteSet[] = [];
  for (const name of names) {
    const built = manifest.sets[name];
    if (!built) {
      continue;
    }
    const frames = [];
    for (const frame of built.frames) {
      const page = manifest.pages[frame.page];
      const albedo = await readPage(cache, page.albedo);
      const normal = await readPage(cache, page.normal);
      if (!albedo || !normal) {
        break;
      }
      const rect = { x: frame.x, y: frame.y, width: frame.w, height: frame.h };
      frames.push({
        albedo: cropRaster(albedo, rect),
        normal: cropRaster(normal, rect),
        anchorX: frame.anchorX,
        anchorY: frame.anchorY,
      });
    }
    if (frames.length === built.frames.length) {
      sets.push({ name, frames, animations: built.animations });
    }
  }
  return sets;
}
