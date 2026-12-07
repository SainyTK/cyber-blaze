import type { AtlasFrame, AtlasManifest } from '@shared/types';
import { ATLAS_PAGE_NAME } from '../constants';
import { familyOf } from '../family';
import { ATLAS_FOLDER } from '../outputs';
import { blitRaster, createRaster } from '../pixel';
import type { Raster, SetFamily, SpriteFrame, SpriteSet } from '../types';
import { packShelves } from './pack';

const FAMILY_ORDER: SetFamily[] = ['hero', 'field', 'boss', 'stageProps'];

export interface AtlasPageImage {
  albedoFile: string;
  normalFile: string;
  albedo: Raster;
  normal: Raster;
}

export interface ComposedAtlas {
  manifest: AtlasManifest;
  pages: AtlasPageImage[];
}

function createNormalPage(width: number, height: number): Raster {
  const page = createRaster(width, height);
  for (let offset = 0; offset < page.data.length; offset += 4) {
    page.data[offset] = 128;
    page.data[offset + 1] = 128;
  }
  return page;
}

function pageFileName(family: SetFamily, pageInFamily: number): string {
  const base = ATLAS_PAGE_NAME[family];
  return pageInFamily === 0 ? base : `${base}-${pageInFamily + 1}`;
}

export function composeAtlas(sets: SpriteSet[]): ComposedAtlas {
  const manifest: AtlasManifest = { pages: [], sets: {} };
  const pages: AtlasPageImage[] = [];
  const placed = new Map<SpriteFrame, AtlasFrame>();
  for (const family of FAMILY_ORDER) {
    const frames = sets.filter((set) => familyOf(set.name) === family).flatMap((set) => set.frames);
    const packing = packShelves(
      frames.map((frame) => ({ width: frame.albedo.width, height: frame.albedo.height })),
    );
    const firstPage = pages.length;
    packing.pages.forEach((size, pageInFamily) => {
      const name = pageFileName(family, pageInFamily);
      const albedoFile = `${name}.png`;
      const normalFile = `${name}_n.png`;
      pages.push({
        albedoFile,
        normalFile,
        albedo: createRaster(size.width, size.height),
        normal: createNormalPage(size.width, size.height),
      });
      manifest.pages.push({
        albedo: `${ATLAS_FOLDER}/${albedoFile}`,
        normal: `${ATLAS_FOLDER}/${normalFile}`,
        width: size.width,
        height: size.height,
      });
    });
    frames.forEach((frame, index) => {
      const placement = packing.placements[index];
      const page = firstPage + placement.page;
      blitRaster(pages[page].albedo, frame.albedo, placement.x, placement.y);
      blitRaster(pages[page].normal, frame.normal, placement.x, placement.y);
      placed.set(frame, {
        page,
        x: placement.x,
        y: placement.y,
        w: frame.albedo.width,
        h: frame.albedo.height,
        anchorX: frame.anchorX,
        anchorY: frame.anchorY,
      });
    });
  }
  for (const set of sets) {
    manifest.sets[set.name] = {
      frames: set.frames.map((frame) => placed.get(frame) as AtlasFrame),
      animations: set.animations,
    };
  }
  return { manifest, pages };
}
