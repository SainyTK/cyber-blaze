import { useState } from 'preact/hooks';
import { ConnectionNotice, Logotype } from '../../components';
import { TITLE_KEYART_URL } from '../../constants/assets';
import { useImageFailed } from '../../hooks/useImageFailed';
import { JoinRoomPanel } from './JoinRoomPanel';
import { TitleMenu } from './TitleMenu';
import './TitleScreen.css';

export function TitleScreen() {
  const [joining, setJoining] = useState(false);
  const [returned, setReturned] = useState(false);
  const [keyartFailed, markKeyartFailed] = useImageFailed(TITLE_KEYART_URL);
  return (
    <div class="title-screen">
      {keyartFailed ? null : (
        <img
          class="title-keyart"
          src={TITLE_KEYART_URL}
          alt=""
          draggable={false}
          onError={markKeyartFailed}
        />
      )}
      <div class="title-brand">
        <Logotype />
      </div>
      <div class="title-column">
        {joining ? (
          <JoinRoomPanel
            onClose={() => {
              setReturned(true);
              setJoining(false);
            }}
          />
        ) : (
          <TitleMenu
            defaultItem={returned ? 'join' : 'play'}
            onJoin={() => {
              setJoining(true);
            }}
          />
        )}
        <ConnectionNotice />
      </div>
    </div>
  );
}
