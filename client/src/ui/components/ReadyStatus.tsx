import { classNames } from '../utils/classNames';
import { ReadyLamp } from './ReadyLamp';
import './ReadyStatus.css';

interface ReadyStatusProps {
  label: string;
  ready: boolean;
}

export function ReadyStatus({ label, ready }: ReadyStatusProps) {
  return (
    <span class={classNames('ready-status', ready && 'ready-status-lit')}>
      <ReadyLamp lit={ready} />
      <span>{label}</span>
    </span>
  );
}
