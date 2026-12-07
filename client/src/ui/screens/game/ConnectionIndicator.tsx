import { connection } from '@/store';
import { PixelIcon } from '../../components';
import { CONNECTION_STATUS_LABEL } from '../../constants/text';
import { layoutMode } from '../../state';
import { classNames } from '../../utils/classNames';
import './ConnectionIndicator.css';

const GOOD_PING_MS = 90;
const FAIR_PING_MS = 180;

function pingGrade(pingMs: number): string {
  if (pingMs <= GOOD_PING_MS) {
    return 'good';
  }
  return pingMs <= FAIR_PING_MS ? 'fair' : 'poor';
}

export function ConnectionIndicator() {
  const { mode, status, pingMs } = connection.value;
  if (mode !== 'online') {
    return null;
  }
  if (status === 'reconnecting' || status === 'failed') {
    return (
      <span class="connection-indicator connection-indicator-lost">
        {CONNECTION_STATUS_LABEL[status]}
      </span>
    );
  }
  return (
    <span class={classNames('connection-indicator', `connection-indicator-${pingGrade(pingMs)}`)}>
      <PixelIcon name="signal" />
      {layoutMode.value === 'portrait' ? null : <span>{Math.round(pingMs)}</span>}
    </span>
  );
}
