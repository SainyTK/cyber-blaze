import type { ArtJob } from '../types';

function setOf(job: ArtJob): string | null {
  return job.process.type === 'sheet' || job.process.type === 'props' ? job.process.set : null;
}

function matches(job: ArtJob, id: string): boolean {
  if (id.endsWith('*')) {
    const prefix = id.slice(0, -1);
    return job.id.startsWith(prefix) || (setOf(job)?.startsWith(prefix) ?? false);
  }
  return job.id === id || setOf(job) === id;
}

export function selectJobs(jobs: ArtJob[], ids: string[]): ArtJob[] {
  if (ids.length === 0) {
    return jobs;
  }
  const selected = new Set<ArtJob>();
  for (const id of ids) {
    const found = jobs.filter((job) => matches(job, id));
    if (found.length === 0) {
      throw new Error(`Unknown art set or job: ${id}`);
    }
    for (const job of found) {
      selected.add(job);
    }
  }
  return jobs.filter((job) => selected.has(job));
}

export function spriteSetNames(jobs: ArtJob[]): string[] {
  const names = new Set<string>();
  for (const job of jobs) {
    const set = setOf(job);
    if (set !== null) {
      names.add(set);
    }
  }
  return [...names];
}
