import { ELEMENT_COLOR, type Element } from '@shared/constants';
import { hexColor } from '../utils/color';
import { PixelIcon } from './PixelIcon';

interface ElementIconProps {
  element: Element;
  scale?: number;
}

export function ElementIcon({ element, scale = 1 }: ElementIconProps) {
  return (
    <span class="element-icon" style={{ color: hexColor(ELEMENT_COLOR[element]) }}>
      <PixelIcon name={element} scale={scale} />
    </span>
  );
}
