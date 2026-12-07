import { ICONS, type IconName } from '../constants/icons';
import { classNames } from '../utils/classNames';
import { pixelPath } from '../utils/pixelPath';
import './PixelIcon.css';

interface PixelIconProps {
  name: IconName;
  scale?: number;
  class?: string;
}

export function PixelIcon({ name, scale = 1, class: className }: PixelIconProps) {
  const rows = ICONS[name];
  const columns = rows[0].length;
  return (
    <svg
      class={classNames('pixel-icon', className)}
      viewBox={`0 0 ${columns} ${rows.length}`}
      style={{ '--icon-columns': columns * scale, '--icon-rows': rows.length * scale }}
      shape-rendering="crispEdges"
      aria-hidden="true"
    >
      <path d={pixelPath(rows)} fill="currentColor" />
    </svg>
  );
}
