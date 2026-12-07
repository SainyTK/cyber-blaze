import { ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH } from '@shared/constants';
import { useEffect, useRef, useState } from 'preact/hooks';
import { actions, connection } from '@/store';
import { MenuButton, Panel, PixelIcon } from '../../components';
import { useNavLayer } from '../../hooks/useNavLayer';
import { activateShared, focusElement, navigateShared, setKeyboardCapture } from '../../navigation';
import { classNames } from '../../utils/classNames';
import { sanitizeRoomCode } from '../../utils/roomCode';
import type { Direction } from '../../utils/spatial';
import './JoinRoomPanel.css';

const CODE_CELLS = Array.from({ length: ROOM_CODE_LENGTH }, (_, index) => index);
const CODE_KEYS = Array.from(ROOM_CODE_ALPHABET);
const ARROW_DIRECTION: Record<string, Direction> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
};

interface JoinRoomPanelProps {
  onClose: () => void;
}

export function JoinRoomPanel({ onClose }: JoinRoomPanelProps) {
  const [code, setCode] = useState('');
  const close = () => {
    actions.playUiSound('back');
    onClose();
  };
  const layer = useNavLayer<HTMLDivElement>({ onBack: close });
  const complete = code.length === ROOM_CODE_LENGTH;
  const busy = connection.value.status === 'connecting';
  const latestClose = useRef(close);
  latestClose.current = close;

  useEffect(() => {
    setKeyboardCapture(true);
    const onKeyDown = (event: KeyboardEvent) => {
      const direction = ARROW_DIRECTION[event.key];
      const character = event.key.toUpperCase();
      if (direction) {
        navigateShared(direction);
      } else if (event.repeat) {
        return;
      } else if (event.key === 'Escape') {
        latestClose.current();
      } else if (event.key === 'Enter') {
        activateShared();
      } else if (event.key === 'Backspace') {
        setCode((current) => current.slice(0, -1));
      } else if (character.length === 1 && ROOM_CODE_ALPHABET.includes(character)) {
        setCode((current) => sanitizeRoomCode(current + character));
      } else {
        return;
      }
      event.preventDefault();
    };
    const onPaste = (event: ClipboardEvent) => {
      setCode(sanitizeRoomCode(event.clipboardData?.getData('text') ?? ''));
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('paste', onPaste);
    return () => {
      setKeyboardCapture(false);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('paste', onPaste);
    };
  }, []);

  useEffect(() => {
    const joinButton = layer.current?.querySelector<HTMLElement>('[data-nav="join"]');
    if (complete && joinButton) {
      focusElement(joinButton);
    }
  }, [complete, layer]);

  return (
    <Panel class="join-room" title="ROOM CODE">
      <div ref={layer} class="join-room-body" data-nav-layer="">
        <div class="join-room-cells">
          {CODE_CELLS.map((index) => (
            <span
              key={index}
              class={classNames(
                'join-room-cell cb-display',
                index === code.length && 'join-room-cell-next',
              )}
            >
              {code[index] ?? ''}
            </span>
          ))}
        </div>
        <div class="join-room-keys">
          {CODE_KEYS.map((character, index) => (
            <MenuButton
              key={character}
              class="join-room-key"
              label={character}
              navDefault={index === 0}
              onPress={() => {
                setCode((current) => sanitizeRoomCode(current + character));
              }}
            />
          ))}
        </div>
        <div class="join-room-actions">
          <MenuButton
            class="join-room-erase"
            disabled={code.length === 0}
            sound="back"
            onPress={() => {
              setCode((current) => current.slice(0, -1));
            }}
          >
            <PixelIcon name="erase" />
          </MenuButton>
          <MenuButton
            label="JOIN"
            tone="gold"
            navKey="join"
            disabled={!complete || busy}
            onPress={() => {
              actions.joinOnlineRoom(code);
            }}
          />
          <MenuButton label="BACK" sound="back" onPress={onClose} />
        </div>
      </div>
    </Panel>
  );
}
