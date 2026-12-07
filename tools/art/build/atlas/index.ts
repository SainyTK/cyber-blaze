import { removeOtherFiles, writeJson, writeRaster } from '../io';
import { ATLAS_FOLDER, assetPath, SPRITES_FILE } from '../outputs';
import type { SpriteSet } from '../types';
import { composeAtlas } from './compose';

export { loadBuiltSets } from './built';

export async function writeAtlas(sets: SpriteSet[]): Promise<void> {
  const atlas = composeAtlas(sets);
  const written: string[] = [];
  for (const page of atlas.pages) {
    await writeRaster(assetPath(ATLAS_FOLDER, page.albedoFile), page.albedo);
    await writeRaster(assetPath(ATLAS_FOLDER, page.normalFile), page.normal);
    written.push(page.albedoFile, page.normalFile);
  }
  await removeOtherFiles(assetPath(ATLAS_FOLDER), written);
  await writeJson(assetPath(SPRITES_FILE), atlas.manifest);
  console.info(`atlas: ${atlas.pages.length} page(s), ${sets.length} set(s)`);
}
