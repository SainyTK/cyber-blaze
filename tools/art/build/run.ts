import type { ArtJob } from '../types';
import { loadBuiltSets, writeAtlas } from './atlas';
import { writeContactSheets } from './preview';
import { buildScenery } from './scenery';
import { selectJobs, spriteSetNames } from './select';
import { buildSpriteSet, type SpriteJob } from './sprites';
import type { SpriteSet } from './types';

function spriteJobsOf(jobs: ArtJob[], setName: string): SpriteJob[] {
  const matching: SpriteJob[] = [];
  for (const job of jobs) {
    const { process } = job;
    if ((process.type === 'sheet' || process.type === 'props') && process.set === setName) {
      matching.push({ id: job.id, process });
    }
  }
  return matching;
}

async function buildSprites(jobs: ArtJob[], selected: ArtJob[], partial: boolean): Promise<void> {
  const chosen = spriteSetNames(selected);
  if (chosen.length === 0 && partial) {
    return;
  }
  const fresh = new Map<string, SpriteSet>();
  for (const setName of chosen) {
    const set = await buildSpriteSet(setName, spriteJobsOf(jobs, setName));
    if (set) {
      await writeContactSheets(set);
      fresh.set(setName, set);
    }
  }
  const everySet = spriteSetNames(jobs);
  const kept = partial
    ? await loadBuiltSets(everySet.filter((name) => !chosen.includes(name)))
    : [];
  const built = new Map([...kept.map((set): [string, SpriteSet] => [set.name, set]), ...fresh]);
  await writeAtlas(everySet.flatMap((name) => built.get(name) ?? []));
}

export async function buildArt(jobs: ArtJob[], ids: string[]): Promise<void> {
  const selected = selectJobs(jobs, ids);
  await buildSprites(jobs, selected, ids.length > 0);
  for (const job of selected) {
    await buildScenery(job);
  }
}
