import { announcement } from '@/store';
import { classNames } from '../../utils/classNames';
import { AnnouncementCard } from './AnnouncementCard';
import { WarningBanner } from './WarningBanner';
import './AnnouncementLayer.css';

export function AnnouncementLayer() {
  const current = announcement.value;
  if (!current) {
    return null;
  }
  return (
    <div
      key={current.id}
      class={classNames(
        'announcement',
        `announcement-${current.kind}`,
        current.seconds > 0 && 'announcement-timed',
      )}
      style={{ '--announce-seconds': current.seconds }}
      role="status"
    >
      {current.kind === 'coreDown' ? <div class="announcement-veil" /> : null}
      {current.kind === 'warning' ? (
        <WarningBanner title={current.title} subtitle={current.subtitle} />
      ) : (
        <AnnouncementCard kind={current.kind} title={current.title} subtitle={current.subtitle} />
      )}
    </div>
  );
}
