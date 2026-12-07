import type { JSX } from 'preact';
import { hudHeroes } from '@/store';
import { input } from '../system';
import { TouchButton } from './TouchButton';

interface TouchSkillButtonProps {
  skill: 'skill1' | 'skill2';
}

export function TouchSkillButton({ skill }: TouchSkillButtonProps): JSX.Element {
  const localIndex = input.assignments.value.indexOf('touch');
  const hero = hudHeroes.value.find((entry) => entry.local && entry.localIndex === localIndex);
  const fraction = skill === 'skill1' ? hero?.skill1Fraction : hero?.skill2Fraction;
  return <TouchButton action={skill} readiness={fraction ?? 1} />;
}
