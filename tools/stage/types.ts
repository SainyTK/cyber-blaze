import type { StageRuntime } from '@shared/sim';
import type { StageDef } from '@shared/types';

export type IssueLevel = 'error' | 'warning';

export interface Issue {
  level: IssueLevel;
  check: string;
  message: string;
}

export interface StageContext {
  def: StageDef;
  runtime: StageRuntime;
  columns: number;
  rows: number;
  width: number;
  height: number;
  propNames: string[];
}

export type StageCheck = (context: StageContext) => Issue[];

export interface TileCell {
  column: number;
  row: number;
}
