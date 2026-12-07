import { focusRings, ringsVisible } from '../navigation';
import './FocusRings.css';

export function FocusRings() {
  if (!ringsVisible.value) {
    return null;
  }
  return (
    <div class="focus-rings" aria-hidden="true">
      {focusRings.value.map((ring) => (
        <div
          key={ring.cursor}
          class="focus-ring"
          style={{
            left: `${ring.left}px`,
            top: `${ring.top}px`,
            width: `${ring.width}px`,
            height: `${ring.height}px`,
            '--ring-color': ring.color || undefined,
          }}
        />
      ))}
    </div>
  );
}
