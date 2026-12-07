import { hudMatch } from '@/store';
import type { AnnouncementKind } from '@/types/app';
import { formatCountdown } from '../../utils/format';
import './AnnouncementCard.css';

interface AnnouncementCardProps {
  kind: AnnouncementKind;
  title: string;
  subtitle: string;
}

export function AnnouncementCard({ kind, title, subtitle }: AnnouncementCardProps) {
  const wipeSeconds = hudMatch.value?.wipeSeconds ?? 0;
  return (
    <div class="announcement-card">
      <span class="announcement-rule" />
      <p class="announcement-title cb-display">{title}</p>
      {subtitle ? <p class="announcement-subtitle cb-body">{subtitle}</p> : null}
      {kind === 'squadWipe' ? (
        <p class="announcement-count cb-display">{formatCountdown(wipeSeconds)}</p>
      ) : null}
      <span class="announcement-rule" />
    </div>
  );
}
