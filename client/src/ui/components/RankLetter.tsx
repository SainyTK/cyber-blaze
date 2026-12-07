import type { RankLetter as RankLetterValue } from '@shared/constants';
import { classNames } from '../utils/classNames';
import './RankLetter.css';

interface RankLetterProps {
  letter: RankLetterValue;
  stamped?: boolean;
  class?: string;
}

export function RankLetter({ letter, stamped = false, class: className }: RankLetterProps) {
  return (
    <span
      class={classNames(
        'rank-letter',
        'cb-display',
        `rank-letter-${letter}`,
        stamped && 'rank-letter-stamped',
        className,
      )}
    >
      {letter}
    </span>
  );
}
