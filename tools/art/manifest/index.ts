import type { ArtJob } from '../types';
import { BOSSES_JOBS } from './bosses';
import { ENEMIES_JOBS } from './enemies';
import { HERO_CINDER_JOBS } from './hero-cinder';
import { HERO_KESTREL_JOBS } from './hero-kestrel';
import { HERO_NETTLE_JOBS } from './hero-nettle';
import { HERO_ORYX_JOBS } from './hero-oryx';
import { STAGES_JOBS } from './stages';
import { TURRETS_JOBS } from './turrets';

export const ART_JOBS: ArtJob[] = [
  ...HERO_KESTREL_JOBS,
  ...HERO_CINDER_JOBS,
  ...HERO_ORYX_JOBS,
  ...HERO_NETTLE_JOBS,
  ...ENEMIES_JOBS,
  ...TURRETS_JOBS,
  ...BOSSES_JOBS,
  ...STAGES_JOBS,
];

export function findJob(id: string): ArtJob {
  const job = ART_JOBS.find((candidate) => candidate.id === id);
  if (!job) {
    throw new Error(`Unknown art job: ${id}`);
  }
  return job;
}
