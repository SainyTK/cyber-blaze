import type { AtlasManifest, StageDef } from '@shared/types';
import type { Renderer, SpriteAtlas, Texture } from '../render';
import { createTexture, deleteTexture } from '../render';
import { imagePixels, loadImage, loadJson } from '../services/images';
import { bakeTerrain, type MaterialPixels } from './terrain';

const ASSET_ROOT = '/assets';
const MATERIAL_NAMES = ['wall', 'floor', 'backwall', 'trim'] as const;

export interface StageArt {
  stageId: string;
  sky: Texture;
  far: Texture;
  mid: Texture;
  terrainAlbedo: Texture;
  terrainNormal: Texture;
}

export async function loadSpriteAtlas(
  renderer: Renderer,
  onProgress: (fraction: number) => void,
): Promise<SpriteAtlas> {
  const manifest = await loadJson<AtlasManifest>(`${ASSET_ROOT}/sprites.json`);
  const total = manifest.pages.length * 2;
  let loaded = 0;
  const load = async (path: string): Promise<Texture> => {
    const image = await loadImage(`${ASSET_ROOT}/${path}`);
    loaded += 1;
    onProgress(loaded / total);
    return createTexture(renderer.gl, image);
  };
  const pages = await Promise.all(
    manifest.pages.map(async (page) => {
      const [albedo, normal] = await Promise.all([load(page.albedo), load(page.normal)]);
      return { albedo, normal };
    }),
  );
  return { manifest, pages };
}

async function loadMaterial(stageId: string, name: string): Promise<MaterialPixels> {
  const base = `${ASSET_ROOT}/stages/${stageId}/material-${name}`;
  const [albedo, normal] = await Promise.all([
    loadImage(`${base}.png`),
    loadImage(`${base}_n.png`),
  ]);
  return { albedo: imagePixels(albedo), normal: imagePixels(normal) };
}

export async function loadStageArt(renderer: Renderer, stage: StageDef): Promise<StageArt> {
  const base = `${ASSET_ROOT}/stages/${stage.id}`;
  const [sky, far, mid, wall, floor, backwall, trim] = await Promise.all([
    loadImage(`${base}/sky.png`),
    loadImage(`${base}/far.png`),
    loadImage(`${base}/mid.png`),
    ...MATERIAL_NAMES.map((name) => loadMaterial(stage.id, name)),
  ] as const);
  const terrain = bakeTerrain(stage, {
    wall: wall as MaterialPixels,
    floor: floor as MaterialPixels,
    backwall: backwall as MaterialPixels,
    trim: trim as MaterialPixels,
  });
  const gl = renderer.gl;
  return {
    stageId: stage.id,
    sky: createTexture(gl, sky as HTMLImageElement, { wrapX: 'mirror', wrapY: 'clamp' }),
    far: createTexture(gl, far as HTMLImageElement, { wrapX: 'mirror', wrapY: 'clamp' }),
    mid: createTexture(gl, mid as HTMLImageElement, { wrapX: 'mirror', wrapY: 'clamp' }),
    terrainAlbedo: createTexture(gl, terrain.albedo),
    terrainNormal: createTexture(gl, terrain.normal),
  };
}

export function disposeStageArt(renderer: Renderer, art: StageArt): void {
  const gl = renderer.gl;
  deleteTexture(gl, art.sky);
  deleteTexture(gl, art.far);
  deleteTexture(gl, art.mid);
  deleteTexture(gl, art.terrainAlbedo);
  deleteTexture(gl, art.terrainNormal);
}
