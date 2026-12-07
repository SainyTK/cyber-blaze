import { rawPath } from '../../paths';
import type { ArtJob } from '../../types';
import { fileExists, readRaster } from '../io';
import { buildBackground } from './background';
import { buildKeyArt } from './keyart';
import { buildMaterial } from './material';
import { buildPortrait } from './portrait';

export async function buildScenery(job: ArtJob): Promise<void> {
  const { process } = job;
  if (process.type === 'concept' || process.type === 'sheet' || process.type === 'props') {
    return;
  }
  const path = rawPath(job.id);
  if (!(await fileExists(path))) {
    console.warn(`skipped ${job.id}: raw image is missing`);
    return;
  }
  const raster = await readRaster(path);
  if (process.type === 'background') {
    await buildBackground(job.id, process, raster);
  } else if (process.type === 'material') {
    await buildMaterial(process, raster);
  } else if (process.type === 'keyart') {
    await buildKeyArt(process, raster);
  } else {
    await buildPortrait(process, raster);
  }
  console.info(`${job.id}: ${process.type} written`);
}
