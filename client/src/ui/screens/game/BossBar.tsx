import { hudBoss } from '@/store';
import { ElementIcon } from '../../components';
import { BOSS_LAYER_COLORS } from '../../constants/palette';
import { bossLayerFill } from '../../utils/bossLayers';
import { classNames } from '../../utils/classNames';
import { formatPercent } from '../../utils/format';
import './BossBar.css';

function layerColor(layer: number): string {
  return BOSS_LAYER_COLORS[layer % BOSS_LAYER_COLORS.length];
}

export function BossBar() {
  const boss = hudBoss.value;
  if (!boss) {
    return null;
  }
  const layerCount = Math.max(1, Math.floor(boss.layerCount));
  const { activeLayer, activeFraction } = bossLayerFill(boss.hp, boss.maxHp, layerCount);
  const layers = Array.from({ length: layerCount }, (_, index) => index);
  return (
    <div class={classNames('boss-bar', boss.desperation && 'boss-bar-desperation')}>
      <div class="boss-bar-head">
        <span class="boss-bar-name cb-display">{boss.name}</span>
        <span class="boss-bar-epithet cb-body">{boss.epithet}</span>
      </div>
      <div class="boss-bar-row">
        <span class="boss-bar-weakness">
          <ElementIcon element={boss.weakness} />
        </span>
        <div class="boss-bar-track">
          {activeLayer > 0 ? (
            <div class="boss-bar-under" style={{ background: layerColor(activeLayer - 1) }} />
          ) : null}
          <div
            key={activeLayer}
            class="boss-bar-fill"
            style={{ width: formatPercent(activeFraction), background: layerColor(activeLayer) }}
          />
        </div>
        <div class="boss-bar-pips">
          {layers.map((layer) => (
            <span
              key={layer}
              class="boss-bar-pip"
              style={{
                background: layer <= activeLayer && boss.hp > 0 ? layerColor(layer) : undefined,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
