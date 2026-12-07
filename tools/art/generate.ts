import { spawn } from 'node:child_process';
import { copyFile, mkdir, readdir, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { CODEX_IMAGE_DIR, LOG_DIR, RAW_DIR, rawPath } from './paths';
import type { ArtJob } from './types';

const SESSION_ID_PATTERN = /session id:\s*([0-9a-f-]{36})/i;

interface CodexRun {
  exitCode: number;
  output: string;
}

function instructionFor(job: ArtJob): string {
  const imageKind = job.transparent
    ? 'exactly one image with a TRANSPARENT background (real alpha channel)'
    : 'exactly one image';
  return `Use the built-in image_gen tool to generate ${imageKind}, then stop. Do not run any shell commands. Prompt: ${job.prompt}`;
}

function runCodex(job: ArtJob): Promise<CodexRun> {
  const referenceArgs = (job.refs ?? []).map((ref) => `--image=${rawPath(ref)}`);
  const args = [
    'exec',
    '--sandbox',
    'read-only',
    '--skip-git-repo-check',
    ...referenceArgs,
    instructionFor(job),
  ];
  return new Promise((resolve, reject) => {
    const child = spawn('codex', args, { cwd: tmpdir(), stdio: ['ignore', 'pipe', 'pipe'] });
    let output = '';
    child.stdout.on('data', (chunk: Buffer) => {
      output += chunk.toString();
    });
    child.stderr.on('data', (chunk: Buffer) => {
      output += chunk.toString();
    });
    child.on('error', reject);
    child.on('close', (code) => {
      resolve({ exitCode: code ?? 1, output });
    });
  });
}

async function newestPng(directory: string): Promise<string | null> {
  let names: string[];
  try {
    names = await readdir(directory);
  } catch {
    return null;
  }
  let newest: { path: string; time: number } | null = null;
  for (const name of names) {
    if (!name.toLowerCase().endsWith('.png')) {
      continue;
    }
    const path = join(directory, name);
    const info = await stat(path);
    if (!newest || info.mtimeMs > newest.time) {
      newest = { path, time: info.mtimeMs };
    }
  }
  return newest ? newest.path : null;
}

async function exists(path: string): Promise<boolean> {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

export class ImageGenerationError extends Error {}

export async function generateJob(job: ArtJob, force: boolean): Promise<'generated' | 'skipped'> {
  const target = rawPath(job.id);
  if (!force && (await exists(target))) {
    return 'skipped';
  }
  await mkdir(RAW_DIR, { recursive: true });
  await mkdir(LOG_DIR, { recursive: true });
  const run = await runCodex(job);
  await writeFile(join(LOG_DIR, `${job.id}.log`), run.output);
  const sessionMatch = SESSION_ID_PATTERN.exec(run.output);
  const tail = run.output.slice(-1200);
  if (run.exitCode !== 0 || !sessionMatch) {
    throw new ImageGenerationError(
      `codex exited with code ${run.exitCode} for job ${job.id}. Output tail:\n${tail}`,
    );
  }
  const image = await newestPng(join(CODEX_IMAGE_DIR, sessionMatch[1]));
  if (!image) {
    throw new ImageGenerationError(
      `codex produced no image for job ${job.id} (session ${sessionMatch[1]}). Output tail:\n${tail}`,
    );
  }
  await copyFile(image, target);
  return 'generated';
}

export async function generateJobs(
  jobs: ArtJob[],
  force: boolean,
  concurrency: number,
): Promise<void> {
  const queue = [...jobs];
  let failure: Error | null = null;
  const worker = async (): Promise<void> => {
    while (queue.length > 0 && !failure) {
      const job = queue.shift();
      if (!job) {
        return;
      }
      try {
        const outcome = await generateJob(job, force);
        console.info(`${outcome}: ${job.id}`);
      } catch (error) {
        failure = error instanceof Error ? error : new Error(String(error));
      }
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, concurrency) }, worker));
  if (failure) {
    throw failure;
  }
}
