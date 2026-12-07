import { PixelIcon } from '../../components';
import { classNames } from '../../utils/classNames';
import './SeatLink.css';

interface SeatLinkProps {
  connected: boolean;
}

export function SeatLink({ connected }: SeatLinkProps) {
  return (
    <span
      class={classNames('seat-link', !connected && 'seat-link-lost')}
      role="img"
      aria-label={connected ? 'CONNECTED' : 'DISCONNECTED'}
    >
      <PixelIcon name={connected ? 'signal' : 'cross'} />
    </span>
  );
}
