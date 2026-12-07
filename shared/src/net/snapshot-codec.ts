import type { Snapshot } from '../types';
import { BINARY_TAG } from '../types';
import { readExpectedTag } from './binary-tag';
import { readBoss, writeBoss } from './boss-section';
import { ByteReader } from './byte-reader';
import { ByteWriter } from './byte-writer';
import { readEnemies, writeEnemies } from './enemy-section';
import { MATCH_PHASE_TABLE } from './enum-tables';
import { readEvents, writeEvents } from './event-codec';
import { readHazards, writeHazards } from './hazard-section';
import { readHeroes, writeHeroes } from './hero-section';
import { readPickups, writePickups } from './pickup-section';
import { readShots, writeShots } from './shot-section';
import { readTurrets, writeTurrets } from './turret-section';

const SLOW_MOTION_BIT = 1 << 0;
const BOSS_BIT = 1 << 1;
const PHASE_SHIFT = 2;
const MIN_ACK_BYTES = 1;

const writer = new ByteWriter();

export function encodeSnapshot(snapshot: Snapshot): Uint8Array {
  let head = MATCH_PHASE_TABLE.indexOf(snapshot.phase) << PHASE_SHIFT;
  if (snapshot.slowMotion) {
    head |= SLOW_MOTION_BIT;
  }
  if (snapshot.boss) {
    head |= BOSS_BIT;
  }
  writer.reset();
  writer.u8(BINARY_TAG.snapshot);
  writer.varuint(snapshot.tick);
  writer.varuint(head);
  writer.varuint(snapshot.phaseTicksLeft);
  writer.varuint(snapshot.wave);
  writer.varuint(snapshot.waveCount);
  writer.varuint(snapshot.crystals);
  writer.varuint(snapshot.wipeTicksLeft);
  writer.f32(snapshot.coreHp);
  writer.f32(snapshot.coreMaxHp);
  writer.varuint(snapshot.acks.length);
  for (const ack of snapshot.acks) {
    writer.varuint(ack);
  }
  writeHeroes(writer, snapshot.heroes);
  writeEnemies(writer, snapshot.enemies);
  writeTurrets(writer, snapshot.turrets);
  writeShots(writer, snapshot.shots);
  writeHazards(writer, snapshot.hazards);
  writePickups(writer, snapshot.pickups);
  if (snapshot.boss) {
    writeBoss(writer, snapshot.boss);
  }
  writeEvents(writer, snapshot.events);
  return writer.finish();
}

export function decodeSnapshot(bytes: Uint8Array): Snapshot {
  const reader = new ByteReader(bytes);
  readExpectedTag(reader, BINARY_TAG.snapshot, 'snapshot');
  const tick = reader.varuint();
  const head = reader.varuint();
  const phase = MATCH_PHASE_TABLE.valueAt(head >>> PHASE_SHIFT);
  const phaseTicksLeft = reader.varuint();
  const wave = reader.varuint();
  const waveCount = reader.varuint();
  const crystals = reader.varuint();
  const wipeTicksLeft = reader.varuint();
  const coreHp = reader.f32();
  const coreMaxHp = reader.f32();
  const ackCount = reader.count(MIN_ACK_BYTES);
  const acks: number[] = [];
  for (let index = 0; index < ackCount; index += 1) {
    acks.push(reader.varuint());
  }
  const heroes = readHeroes(reader);
  const enemies = readEnemies(reader);
  const turrets = readTurrets(reader);
  const shots = readShots(reader);
  const hazards = readHazards(reader);
  const pickups = readPickups(reader);
  const boss = (head & BOSS_BIT) !== 0 ? readBoss(reader) : null;
  const events = readEvents(reader);
  reader.finish();
  return {
    tick,
    phase,
    phaseTicksLeft,
    wave,
    waveCount,
    crystals,
    coreHp,
    coreMaxHp,
    wipeTicksLeft,
    slowMotion: (head & SLOW_MOTION_BIT) !== 0,
    acks,
    heroes,
    enemies,
    turrets,
    shots,
    hazards,
    pickups,
    boss,
    events,
  };
}
