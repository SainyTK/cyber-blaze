import { type ChipElement, ELEMENT_LABEL } from '@shared/constants';
import { CHIP_EFFECT } from '../../constants/text';
import { classNames } from '../../utils/classNames';
import './ChipEffect.css';

interface ChipEffectProps {
  chip: ChipElement | null;
  class?: string;
}

export function ChipEffect({ chip, class: className }: ChipEffectProps) {
  return (
    <span class={classNames('chip-effect', className)}>
      <span class="chip-effect-label">{ELEMENT_LABEL[chip ?? 'none']}</span>
      {chip ? <span class="cb-body">{CHIP_EFFECT[chip]}</span> : null}
    </span>
  );
}
