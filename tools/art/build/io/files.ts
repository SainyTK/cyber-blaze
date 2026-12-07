import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

export async function fileExists(path: string): Promise<boolean> {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

export async function readJson<Value>(path: string): Promise<Value | null> {
  if (!(await fileExists(path))) {
    return null;
  }
  return JSON.parse(await readFile(path, 'utf8')) as Value;
}

export async function writeJson(path: string, value: unknown): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, `${JSON.stringify(value, null, 2)}\n`);
}

export async function removeOtherFiles(directory: string, keep: string[]): Promise<void> {
  if (!(await fileExists(directory))) {
    return;
  }
  for (const name of await readdir(directory)) {
    if (!keep.includes(name)) {
      await rm(join(directory, name), { force: true });
    }
  }
}
