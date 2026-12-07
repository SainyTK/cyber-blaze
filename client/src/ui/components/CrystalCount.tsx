import { classNames } from '../utils/classNames';
import { PixelIcon } from './PixelIcon';
import './CrystalCount.css';

interface CrystalCountProps {
  value: number;
  class?: string;
}

export function CrystalCount({ value, class: className }: CrystalCountProps) {
  return (
    <span class={classNames('crystal-count', className)}>
      <PixelIcon name="crystal" />
      <span>{value}</span>
    </span>
  );
}
