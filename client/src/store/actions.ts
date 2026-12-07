import type { AppActions } from '../types/app';

const unbound = (): never => {
  throw new Error('App actions are not bound yet');
};

const handlers: AppActions = {
  unlockAudio: unbound,
  playUiSound: unbound,
  goToTitle: unbound,
  startOffline: unbound,
  createOnlineRoom: unbound,
  joinOnlineRoom: unbound,
  leaveRoom: unbound,
  addLocalPlayer: unbound,
  removeLocalPlayer: unbound,
  setPlayerName: unbound,
  pickHero: unbound,
  setReady: unbound,
  setChip: unbound,
  buyUpgrade: unbound,
  selectStage: unbound,
  openBuildMenu: unbound,
  closeBuildMenu: unbound,
  buildTurret: unbound,
  upgradeTurret: unbound,
  sellTurret: unbound,
  setOverlay: unbound,
  setVolumes: unbound,
  setVideo: unbound,
  copyShareLink: unbound,
};

export const actions: AppActions = {
  unlockAudio: () => handlers.unlockAudio(),
  playUiSound: (sound) => handlers.playUiSound(sound),
  goToTitle: () => handlers.goToTitle(),
  startOffline: () => handlers.startOffline(),
  createOnlineRoom: () => handlers.createOnlineRoom(),
  joinOnlineRoom: (code) => handlers.joinOnlineRoom(code),
  leaveRoom: () => handlers.leaveRoom(),
  addLocalPlayer: () => handlers.addLocalPlayer(),
  removeLocalPlayer: (localIndex) => handlers.removeLocalPlayer(localIndex),
  setPlayerName: (localIndex, name) => handlers.setPlayerName(localIndex, name),
  pickHero: (localIndex, heroId) => handlers.pickHero(localIndex, heroId),
  setReady: (localIndex, ready) => handlers.setReady(localIndex, ready),
  setChip: (localIndex, chip) => handlers.setChip(localIndex, chip),
  buyUpgrade: (localIndex, track) => handlers.buyUpgrade(localIndex, track),
  selectStage: (stageIndex) => handlers.selectStage(stageIndex),
  openBuildMenu: (localIndex, socket) => handlers.openBuildMenu(localIndex, socket),
  closeBuildMenu: () => handlers.closeBuildMenu(),
  buildTurret: (kind) => handlers.buildTurret(kind),
  upgradeTurret: () => handlers.upgradeTurret(),
  sellTurret: () => handlers.sellTurret(),
  setOverlay: (next) => handlers.setOverlay(next),
  setVolumes: (next) => handlers.setVolumes(next),
  setVideo: (next) => handlers.setVideo(next),
  copyShareLink: () => handlers.copyShareLink(),
};

export function bindActions(implementation: AppActions): void {
  Object.assign(handlers, implementation);
}
