import { actions, connection } from '@/store';
import { MenuButton } from '../../components';
import './RoomShare.css';

interface RoomShareProps {
  code: string;
}

export function RoomShare({ code }: RoomShareProps) {
  const shareUrl = connection.value.shareUrl;
  return (
    <div class="room-share">
      <span class="room-share-label">ROOM</span>
      <span class="room-share-code cb-display">{code}</span>
      {shareUrl ? (
        <span class="room-share-link cb-body">{shareUrl.replace(/^https?:\/\//, '')}</span>
      ) : null}
      {shareUrl ? (
        <MenuButton
          class="room-share-copy"
          label="COPY"
          onPress={() => {
            actions.copyShareLink();
          }}
        />
      ) : null}
    </div>
  );
}
