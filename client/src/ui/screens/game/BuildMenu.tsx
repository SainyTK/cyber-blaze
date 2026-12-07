import { HEROES, TURRET_MAX_LEVEL, TURRETS } from '@shared/constants';
import { actions, buildMenu, hudHeroes, viewport } from '@/store';
import { CrystalCount, PixelIcon } from '../../components';
import { uiUnit } from '../../state';
import { classNames } from '../../utils/classNames';
import { hexColor } from '../../utils/color';
import { BuildPlate, type PlateDirection } from './BuildPlate';
import './BuildMenu.css';

const HALF_WIDTH_UNITS = 91;
const HALF_HEIGHT_UNITS = 52;
const OPTION_DIRECTIONS: PlateDirection[] = ['up', 'right', 'down', 'left'];
const UPGRADE_INDEX = 0;
const SELL_INDEX = 2;

function clampCenter(value: number, start: number, size: number, half: number): number {
  if (size <= half * 2) {
    return start + size / 2;
  }
  return Math.min(start + size - half, Math.max(start + half, value));
}

export function BuildMenu() {
  const menu = buildMenu.value;
  if (!menu.open) {
    return null;
  }
  const view = viewport.value;
  const unit = uiUnit.value;
  const windowWidth = view.cssWidth > 0 ? view.cssWidth : window.innerWidth;
  const bandTop = view.gameHeight > 0 ? view.gameTop : 0;
  const bandHeight = view.gameHeight > 0 ? view.gameHeight : window.innerHeight;
  const centerX = clampCenter(menu.screenX, 0, windowWidth, HALF_WIDTH_UNITS * unit);
  const centerY = clampCenter(menu.screenY, bandTop, bandHeight, HALF_HEIGHT_UNITS * unit);
  const owner = hudHeroes.value.find((hero) => hero.slot === menu.slot);
  const turret = menu.turret;
  return (
    <div
      class={classNames('build-menu', !menu.inReach && 'build-menu-far')}
      style={{
        left: `${Math.round(centerX)}px`,
        top: `${Math.round(centerY)}px`,
        '--player-color': owner ? HEROES[owner.heroId].colorCss : undefined,
      }}
    >
      <span class="build-menu-hub" />
      {turret ? (
        <>
          <BuildPlate
            direction="up"
            highlighted={menu.highlighted === UPGRADE_INDEX}
            disabled={!turret.canUpgrade || !turret.upgradeAffordable || !menu.inReach}
            onPress={() => {
              actions.upgradeTurret();
            }}
          >
            <span class="build-plate-name">UPGRADE</span>
            {turret.level >= TURRET_MAX_LEVEL ? (
              <span class="build-plate-detail">MAX</span>
            ) : (
              <CrystalCount value={turret.upgradeCost} />
            )}
          </BuildPlate>
          <BuildPlate
            direction="down"
            highlighted={menu.highlighted === SELL_INDEX}
            disabled={!turret.canSell || !menu.inReach}
            onPress={() => {
              actions.sellTurret();
            }}
          >
            <span class="build-plate-name">SELL</span>
            <span class="build-plate-line">
              <CrystalCount value={turret.refund} />
              {turret.canSell ? (
                <span class="build-plate-detail">{Math.ceil(turret.sellSeconds)}S</span>
              ) : null}
            </span>
          </BuildPlate>
          <div class="build-plate build-plate-left build-plate-info">
            <span class="build-plate-line">
              <span style={{ color: hexColor(TURRETS[turret.kind].color) }}>
                <PixelIcon name={turret.kind} />
              </span>
              <span class="build-plate-detail">LV {turret.level}</span>
            </span>
            <span class="build-plate-name">{turret.name}</span>
          </div>
        </>
      ) : (
        menu.options.slice(0, OPTION_DIRECTIONS.length).map((option, index) => (
          <BuildPlate
            key={option.kind}
            direction={OPTION_DIRECTIONS[index]}
            highlighted={menu.highlighted === index}
            disabled={!option.affordable || !menu.inReach}
            onPress={() => {
              actions.buildTurret(option.kind);
            }}
          >
            <span class="build-plate-line">
              <span style={{ color: hexColor(TURRETS[option.kind].color) }}>
                <PixelIcon name={option.kind} />
              </span>
              <CrystalCount value={option.cost} />
            </span>
            <span class="build-plate-name">{option.name}</span>
          </BuildPlate>
        ))
      )}
      {menu.inReach ? null : <p class="build-menu-note">OUT OF REACH</p>}
    </div>
  );
}
