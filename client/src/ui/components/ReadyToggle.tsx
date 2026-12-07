import { MenuButton } from './MenuButton';
import { ReadyLamp } from './ReadyLamp';
import './ReadyToggle.css';

interface ReadyToggleProps {
  label: string;
  ready: boolean;
  disabled?: boolean;
  navDefault?: boolean;
  onToggle: (ready: boolean) => void;
}

export function ReadyToggle({
  label,
  ready,
  disabled = false,
  navDefault = false,
  onToggle,
}: ReadyToggleProps) {
  return (
    <MenuButton
      class="ready-toggle"
      navKey="ready"
      navDefault={navDefault}
      active={ready}
      disabled={disabled}
      sound={ready ? 'back' : 'ready'}
      onPress={() => {
        onToggle(!ready);
      }}
    >
      <ReadyLamp lit={ready} />
      <span>{label}</span>
    </MenuButton>
  );
}
