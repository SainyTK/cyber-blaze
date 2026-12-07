import { HEROES, type HeroId } from '@shared/constants';
import { SKILL_NUMERALS } from '../../constants/text';
import './HeroInfo.css';

interface HeroInfoProps {
  heroId: HeroId | null;
}

export function HeroInfo({ heroId }: HeroInfoProps) {
  if (!heroId) {
    return <div class="hero-info" />;
  }
  const hero = HEROES[heroId];
  return (
    <div class="hero-info">
      <p class="hero-info-blurb cb-body">{hero.blurb}</p>
      <dl class="hero-info-skills">
        {hero.skills.map((skill, index) => (
          <div key={skill.id} class="hero-info-skill">
            <dt>
              <span class="hero-info-numeral">{SKILL_NUMERALS[index]}</span>
              <span>{skill.name}</span>
            </dt>
            <dd class="cb-body">{skill.description}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
