import { classNames } from '../utils/classNames';
import './ReadyLamp.css';

interface ReadyLampProps {
  lit: boolean;
}

export function ReadyLamp({ lit }: ReadyLampProps) {
  return <span class={classNames('ready-lamp', lit && 'ready-lamp-lit')} aria-hidden="true" />;
}
