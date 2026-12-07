import type { ComponentChildren } from 'preact';
import { actions } from '@/store';
import { classNames } from '../utils/classNames';
import './MenuButton.css';

export type ButtonTone = 'default' | 'danger' | 'gold';
export type ButtonSound = 'select' | 'back' | 'ready';

interface MenuButtonProps {
  label?: string;
  onPress: () => void;
  disabled?: boolean;
  active?: boolean;
  tone?: ButtonTone;
  sound?: ButtonSound;
  navKey?: string;
  navDefault?: boolean;
  class?: string;
  children?: ComponentChildren;
}

export function MenuButton({
  label,
  onPress,
  disabled = false,
  active = false,
  tone = 'default',
  sound = 'select',
  navKey,
  navDefault = false,
  class: className,
  children,
}: MenuButtonProps) {
  const press = () => {
    if (disabled) {
      actions.playUiSound('denied');
      return;
    }
    actions.playUiSound(sound);
    onPress();
  };
  return (
    <button
      type="button"
      class={classNames('menu-button', `menu-button-${tone}`, className)}
      aria-disabled={disabled}
      aria-pressed={active}
      data-nav={navKey}
      data-nav-default={navDefault ? '' : undefined}
      onClick={press}
    >
      {children ?? <span class="menu-button-label">{label}</span>}
    </button>
  );
}
