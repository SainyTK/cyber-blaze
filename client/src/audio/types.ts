export type SfxId =
  | 'swing1'
  | 'swing2'
  | 'swing3'
  | 'swingHeavy'
  | 'whipCrack'
  | 'spearThrust'
  | 'slashHit'
  | 'slashHitHeavy'
  | 'shieldClang'
  | 'shot'
  | 'chargedShot1'
  | 'chargedShot2'
  | 'shotHit'
  | 'dash'
  | 'airDash'
  | 'jump'
  | 'land'
  | 'wallKick'
  | 'heroHurt'
  | 'heroDown'
  | 'revive'
  | 'respawn'
  | 'skillGaleRush'
  | 'skillSkybreak'
  | 'skillSuppressor'
  | 'skillShrapnel'
  | 'skillLanceDrive'
  | 'skillVaultBreaker'
  | 'skillReel'
  | 'skillMaelstrom'
  | 'skillImpact'
  | 'elementFire'
  | 'elementIce'
  | 'elementThunder'
  | 'pulseFire'
  | 'mortarFire'
  | 'mortarThump'
  | 'coilCrack'
  | 'barrierHit'
  | 'barrierDown'
  | 'barrierUp'
  | 'podLand'
  | 'turretUnfold'
  | 'turretOnline'
  | 'turretUpgrade'
  | 'turretSell'
  | 'turretOffline'
  | 'buildDenied'
  | 'rifleShot'
  | 'sniperLock'
  | 'sniperShot'
  | 'mineArm'
  | 'mineBlast'
  | 'bombBlast'
  | 'enemyHit'
  | 'enemyDown'
  | 'explosionSmall'
  | 'explosionLarge'
  | 'carrierSplit'
  | 'crystalDrop'
  | 'crystalPickup'
  | 'waveSiren'
  | 'waveClear'
  | 'bossWarning'
  | 'bossIntro'
  | 'bossStep'
  | 'bossTelegraph'
  | 'bossStrike'
  | 'bossStagger'
  | 'bossPhase'
  | 'bossDown'
  | 'coreHit'
  | 'coreAlarm'
  | 'coreOverload'
  | 'squadWipe'
  | 'stageClear'
  | 'uiMove'
  | 'uiSelect'
  | 'uiBack'
  | 'uiReady'
  | 'uiDenied'
  | 'rankStamp'
  | 'upgradeBuy'
  | 'countdownTick';

export type MusicId =
  | 'title'
  | 'lobby'
  | 'meridian'
  | 'tern'
  | 'deepwell'
  | 'skyhook'
  | 'verdigris'
  | 'kiln'
  | 'boss'
  | 'rank'
  | 'gameOver'
  | 'victory';

export type AmbienceId = 'meridian' | 'tern' | 'deepwell' | 'skyhook' | 'verdigris' | 'kiln';

export type ChargeElement = 'none' | 'fire' | 'ice' | 'thunder';

export interface SfxOptions {
  pan?: number;
  gain?: number;
  pitch?: number;
}

export interface AudioVolumes {
  master: number;
  music: number;
  sfx: number;
}

export interface AudioEngine {
  readonly unlocked: boolean;
  unlock(): void;
  setVolumes(volumes: AudioVolumes): void;
  playSfx(id: SfxId, options?: SfxOptions): void;
  setCharge(slot: number, progress: number, element: ChargeElement): void;
  playMusic(id: MusicId | null, fadeSeconds?: number): void;
  setAmbience(id: AmbienceId | null): void;
  setMusicDucked(ducked: boolean): void;
  suspend(): void;
  resume(): void;
}

export interface MusicPlayer {
  play(id: MusicId | null, fadeSeconds: number): void;
  setDucked(ducked: boolean): void;
  dispose(): void;
}
