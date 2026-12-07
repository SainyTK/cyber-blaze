import type { MusicId } from '../../types';
import type { SongData } from '../types';
import { boss } from './boss';
import { deepwell } from './deepwell';
import { gameOver } from './gameOver';
import { kiln } from './kiln';
import { lobby } from './lobby';
import { meridian } from './meridian';
import { rank } from './rank';
import { skyhook } from './skyhook';
import { tern } from './tern';
import { title } from './title';
import { verdigris } from './verdigris';
import { victory } from './victory';

export const songs: Record<MusicId, SongData> = {
  title,
  lobby,
  meridian,
  tern,
  deepwell,
  skyhook,
  verdigris,
  kiln,
  boss,
  rank,
  gameOver,
  victory,
};
