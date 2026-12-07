import { readLocalJson, writeLocalJson } from '@/services/storage';
import { BINDINGS_STORAGE_KEY, BINDINGS_STORAGE_VERSION } from '../constants/tuning';
import type { Bindings } from '../types';

interface StoredBindings {
  version: number;
  bindings: unknown;
}

export function readStoredBindings(): unknown {
  const stored = readLocalJson<Partial<StoredBindings>>(BINDINGS_STORAGE_KEY);
  if (typeof stored !== 'object' || stored === null) {
    return null;
  }
  if (stored.version !== BINDINGS_STORAGE_VERSION) {
    return null;
  }
  return stored.bindings ?? null;
}

export function writeStoredBindings(bindings: Bindings): void {
  const stored: StoredBindings = { version: BINDINGS_STORAGE_VERSION, bindings };
  writeLocalJson(BINDINGS_STORAGE_KEY, stored);
}
