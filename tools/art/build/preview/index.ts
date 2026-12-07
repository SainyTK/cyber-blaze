import { writeRaster } from '../io';
import { previewPath } from '../outputs';
import type { SpriteSet } from '../types';
import { renderContactSheet } from './contact-sheet';
import { emissiveView, normalView } from './views';

export async function writeContactSheets(set: SpriteSet): Promise<void> {
  await writeRaster(
    previewPath(set.name),
    renderContactSheet(set, (frame) => frame.albedo),
  );
  await writeRaster(
    previewPath(`${set.name}_n`),
    renderContactSheet(set, (frame) => normalView(frame.normal)),
  );
  await writeRaster(
    previewPath(`${set.name}_e`),
    renderContactSheet(set, (frame) => emissiveView(frame.normal)),
  );
}
