import type { Issue } from './types';

export function errorIssue(check: string, message: string): Issue {
  return { level: 'error', check, message };
}

export function warningIssue(check: string, message: string): Issue {
  return { level: 'warning', check, message };
}

export function pixel(x: number, y: number): string {
  return `(${Math.round(x)}, ${Math.round(y)})`;
}
