import type { RunState, SaveData, PanelId } from '../game/types';
import { DAY_DURATION, asset, fmtClock, fmtCoins, xpForLevel } from '../game/data';
import { boostActive, todayStr } from '../game/save';
import { BeanIcon, ClockIcon, GiftIcon, HeartIcon, PauseIcon, Pill, PlayIcon, BookIcon, CartIcon } from './ui';

interface Props {
  meta: SaveData;
  run: RunState | null;
  hint: string;
  onOpenPanel: (p: Exclude<PanelId, 'brew' | 'dayEnd'>) => void;
}

export default function HUD({ meta, run, hint, onOpenPanel }: Props) {
  const xpPct = Math.min(100, (meta.xp / xpForLevel(meta.level)) * 100);
  const elapsed = run ? run.duration - run.timeLeft : 0;
  const dayPct = run ? Math.max(0, (run.timeLeft / run.duration) * 100) : 100;
  const rush = !!run && !run.over && run.timeLeft <= 30;
  const pending = run?.tables.filter((t) => t.status === 'waiting' && t.orderStatus === 'ordered').length ?? 0;
  const dirty = run?.tables.filter((t) => t.status === 'dirty').length ?? 0;
  const dailyReady = meta.daily.lastClaimDate !== todayStr();
  const comboMult = run ? Math.min(Math.max(run.combo, 1), 4) : 1;

  return (
    <div className="hud">
      <div className="hud-top">
        <div className="hud-level">
          <img src={asset('icon-star-badge')} alt="" className="hud-level-badge" draggable={false} />
          <div className="hud-level-info">
            <span className="hud-level-text">LV. {meta.level}</span>
            <div className="hud-xp-bar">
              <span style={{ width: `${xpPct}%` }} />
            </div>
          </div>
        </div>

        <Pill icon={<img src={asset('icon-coin-dollar')} alt="" className="hud-pill-icon" draggable={false} />}>
          {fmtCoins(meta.coins)}
        </Pill>
        <Pill icon={<BeanIcon size={26} />}>{meta.beans}</Pill>

        <div className="hud-pill hud-clock">
          <ClockIcon size={24} />
          <span className="hud-clock-wrap">
            <span>{run ? fmtClock(elapsed) : '08:30 AM'}</span>
            <span className="hud-day-bar">
              <span style={{ width: `${dayPct}%` }} />
            </span>
          </span>
        </div>
        {rush && <div className="hud-rush">⚠ RUSH HOUR</div>}
        {boostActive(meta) && <div className="hud-boost">x2 TIPS</div>}

        <div className="hud-hearts" aria-label={`${run?.hearts ?? 3} hearts`}>
          {[0, 1, 2].map((i) => (
            <HeartIcon key={i} size={26} filled={!run || i < run.hearts} />
          ))}
        </div>

        {run && run.combo >= 2 && !run.over && (
          <div key={comboMult} className="hud-combo">
            COMBO
            <strong>x{comboMult}!</strong>
          </div>
        )}

        <div className="hud-top-right">
          <button
            type="button"
            className="hud-icon-btn"
            onClick={() => onOpenPanel('daily')}
            aria-label="Daily rewards"
            title="Daily rewards, spin & store"
          >
            <GiftIcon size={24} />
            {dailyReady && <span className="hud-dot" />}
          </button>
          <button
            type="button"
            className="hud-icon-btn"
            onClick={() => onOpenPanel('menu')}
            aria-label="Pause menu"
            title="Menu"
          >
            <PauseIcon size={24} />
          </button>
        </div>
      </div>

      <div className="hud-bottom">
        <div className="hud-actions">
          <button type="button" className="wood-btn wood-btn--wood hud-action" onClick={() => onOpenPanel('menu')}>
            <PauseIcon size={18} /> MENU
          </button>
          <button type="button" className="wood-btn wood-btn--wood hud-action" onClick={() => onOpenPanel('shop')}>
            <CartIcon size={18} /> SHOP
          </button>
          <button type="button" className="wood-btn wood-btn--wood hud-action" onClick={() => onOpenPanel('recipes')}>
            <BookIcon size={18} /> RECIPES
          </button>
          <button type="button" className="wood-btn wood-btn--green hud-action" onClick={() => onOpenPanel('daily')}>
            <GiftIcon size={18} /> DAILY
            {dailyReady && <span className="hud-dot hud-dot--inline" />}
          </button>
        </div>

        <div className="hud-hint">{hint}</div>

        <div className="hud-status">
          {run?.trayTableId !== null && run?.trayTableId !== undefined && run.trayIcon ? (
            <div className="hud-tray hud-tray--ready">
              <img src={asset(run.trayIcon)} alt="" draggable={false} />
              <span>Tap table to SERVE</span>
              <PlayIcon size={16} />
            </div>
          ) : (
            <div className="hud-tray">
              <img src={asset('drink-espresso')} alt="" draggable={false} />
              <span>Brewing queue: {pending}</span>
            </div>
          )}
          {dirty > 0 && <div className="hud-tray hud-tray--dirty">🧽 Tables to clean: {dirty} <span className="hud-day-sep">·</span> Day {run?.day ?? meta.day} · {DAY_DURATION}s</div>}
        </div>
      </div>
    </div>
  );
}
