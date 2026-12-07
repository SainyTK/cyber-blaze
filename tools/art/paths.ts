import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const PROJECT_ROOT = fileURLToPath(new URL('../..', import.meta.url));
export const RAW_DIR = join(PROJECT_ROOT, 'art', 'raw');
export const PREVIEW_DIR = join(PROJECT_ROOT, 'art', 'preview');
export const LOG_DIR = join(PROJECT_ROOT, 'art', 'logs');
export const ASSET_DIR = join(PROJECT_ROOT, 'client', 'public', 'assets');
export const CODEX_IMAGE_DIR = join(homedir(), '.codex', 'generated_images');

export function rawPath(jobId: string): string {
  return join(RAW_DIR, `${jobId}.png`);
}
