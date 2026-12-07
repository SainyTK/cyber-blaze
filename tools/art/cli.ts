import { buildArt } from './build';
import { generateJobs } from './generate';
import { ART_JOBS, findJob } from './manifest';

interface CliOptions {
  command: string;
  ids: string[];
  force: boolean;
  concurrency: number;
}

function parseArgs(argv: string[]): CliOptions {
  const [command = '', ...rest] = argv;
  const options: CliOptions = { command, ids: [], force: false, concurrency: 2 };
  for (const arg of rest) {
    if (arg === '--force') {
      options.force = true;
    } else if (arg.startsWith('--concurrency=')) {
      options.concurrency = Number(arg.slice('--concurrency='.length));
    } else {
      options.ids.push(arg);
    }
  }
  return options;
}

function selectJobs(ids: string[]) {
  if (ids.length === 0) {
    return ART_JOBS;
  }
  return ids.flatMap((id) => {
    if (id.endsWith('*')) {
      const prefix = id.slice(0, -1);
      return ART_JOBS.filter((job) => job.id.startsWith(prefix));
    }
    return [findJob(id)];
  });
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  if (options.command === 'gen') {
    await generateJobs(selectJobs(options.ids), options.force, options.concurrency);
    return;
  }
  if (options.command === 'build') {
    await buildArt(ART_JOBS, options.ids);
    return;
  }
  if (options.command === 'list') {
    for (const job of ART_JOBS) {
      console.info(`${job.id}\t${job.process.type}`);
    }
    return;
  }
  throw new Error(
    `Unknown command "${options.command}". Use: gen [ids...] [--force] [--concurrency=N] | build [set or job ids...] | list`,
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
