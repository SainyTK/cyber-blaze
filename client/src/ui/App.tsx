import type { ComponentType } from 'preact';
import { screen } from '@/store';
import type { Screen } from '@/types/app';
import { FocusRings, ToastStack } from './components';
import { useAnimationFrame } from './hooks/useAnimationFrame';
import { tickNavigation } from './navigation';
import { OverlayHost } from './overlays';
import {
  BootScreen,
  DebriefScreen,
  EndingScreen,
  FailedScreen,
  GameScreen,
  LobbyScreen,
  TitleScreen,
} from './screens';

const SCREENS: Record<Screen, ComponentType> = {
  boot: BootScreen,
  title: TitleScreen,
  lobby: LobbyScreen,
  game: GameScreen,
  debrief: DebriefScreen,
  failed: FailedScreen,
  ending: EndingScreen,
};

export function App() {
  useAnimationFrame(tickNavigation);
  const ActiveScreen = SCREENS[screen.value];
  return (
    <>
      <ActiveScreen key={screen.value} />
      <ToastStack />
      <OverlayHost />
      <FocusRings />
    </>
  );
}
