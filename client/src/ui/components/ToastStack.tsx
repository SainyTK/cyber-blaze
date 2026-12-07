import { toasts } from '@/store';
import { classNames } from '../utils/classNames';
import './ToastStack.css';

export function ToastStack() {
  const entries = toasts.value;
  if (entries.length === 0) {
    return null;
  }
  return (
    <ul class="toast-stack" aria-live="polite">
      {entries.map((toast) => (
        <li key={toast.id} class={classNames('toast', `toast-${toast.tone}`)}>
          {toast.text}
        </li>
      ))}
    </ul>
  );
}
