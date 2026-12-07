import { actions, connection } from '@/store';
import { MenuButton } from '../../components';
import { useNavLayer } from '../../hooks/useNavLayer';
import { openOverlay } from '../../state';
import './TitleMenu.css';

export type TitleMenuItem = 'play' | 'join';

interface TitleMenuProps {
  defaultItem: TitleMenuItem;
  onJoin: () => void;
}

export function TitleMenu({ defaultItem, onJoin }: TitleMenuProps) {
  const layer = useNavLayer<HTMLElement>();
  const busy = connection.value.status === 'connecting';
  return (
    <nav ref={layer} class="title-menu" data-nav-layer="">
      <MenuButton
        label="PLAY"
        tone="gold"
        navDefault={defaultItem === 'play'}
        disabled={busy}
        onPress={() => {
          actions.startOffline();
        }}
      />
      <MenuButton
        label="ONLINE: CREATE ROOM"
        disabled={busy}
        onPress={() => {
          actions.createOnlineRoom();
        }}
      />
      <MenuButton
        label="ONLINE: JOIN ROOM"
        navDefault={defaultItem === 'join'}
        disabled={busy}
        onPress={onJoin}
      />
      <MenuButton
        label="HOW TO PLAY"
        onPress={() => {
          openOverlay('howToPlay');
        }}
      />
      <MenuButton
        label="SETTINGS"
        onPress={() => {
          openOverlay('settings');
        }}
      />
    </nav>
  );
}
