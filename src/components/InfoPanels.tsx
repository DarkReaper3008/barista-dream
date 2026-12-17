import { useState } from 'react';
import type { RunState, SaveData } from '../game/types';
import {
  CUSTOMERS,
  EARLY_UNLOCK_BEANS,
  RECIPES,
  RIVALS,
  asset,
  fmtCoins,
  isRecipeUnlocked,
  playerScore,
  xpForLevel,
} from '../game/data';
import BaristaFigure from './BaristaFigure';
import { BeanIcon, CheckIcon, LockIcon, PanelShell, StarRating, Toggle, TrophyIcon, WoodButton } from './ui';
import { sfx } from '../game/audio';

/* ---------------------------------- Recipes --------------------------------- */

export function RecipesPanel({
  meta,
  onClose,
  onBuyRecipe,
}: {
  meta: SaveData;
  onClose: () => void;
  onBuyRecipe: (id: string) => void;
}) {
  return (
    <PanelShell title="RECIPE BOOK" onClose={onClose} wide>
      <div className="recipes-grid">
        {RECIPES.map((r) => {
          const unlocked = isRecipeUnlocked(meta, r);
          const beans = EARLY_UNLOCK_BEANS[r.id];
          return (
            <div key={r.id} className={`recipe-card${unlocked ? '' : ' recipe-card--locked'}`}>
              <img src={asset(r.icon)} alt={r.name} className="recipe-icon" draggable={false} />
              <div className="recipe-info">
                <div className="recipe-name">{r.name}</div>
                <div className="recipe-meta">{r.kind === 'drink' ? 'Drink' : 'Pastry'} · {fmtCoins(r.price)}</div>
                <div className="recipe-steps">
                  {r.steps.map((s) => (
                    <span key={s} className="recipe-step-chip">
                      {s === 'grind' ? 'Grind' : s === 'extract' ? 'Extract' : s === 'pour' ? 'Pour' : 'Grab'}
                    </span>
                  ))}
                </div>
                <div className="recipe-blurb">{r.blurb}</div>
              </div>
              <div className="recipe-status">
                {unlocked ? (
                  <span className="shop-owned"><CheckIcon size={18} /> UNLOCKED</span>
                ) : beans && meta.beans >= beans ? (
                  <WoodButton variant="green" onClick={() => onBuyRecipe(r.id)}>
                    <BeanIcon size={16} /> UNLOCK {beans}
                  </WoodButton>
                ) : (
                  <span className="recipe-lock"><LockIcon size={16} /> Level {r.unlockLevel}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="panel-foot">
        <span className="panel-foot-note">Perfect brews earn bigger tips — and customers notice.</span>
        <WoodButton onClick={onClose}>BACK TO CAFÉ</WoodButton>
      </div>
    </PanelShell>
  );
}

/* ----------------------------------- Menu ----------------------------------- */

export function MenuPanel({
  meta,
  fromTitle,
  onClose,
  onOpenPanel,
  onQuitTitle,
  onResetSave,
  onToggleSetting,
}: {
  meta: SaveData;
  fromTitle: boolean;
  onClose: () => void;
  onOpenPanel: (p: 'shop' | 'customize' | 'recipes' | 'daily' | 'leaderboard') => void;
  onQuitTitle: () => void;
  onResetSave: () => void;
  onToggleSetting: (key: 'music' | 'sfx' | 'vibrate', value: boolean) => void;
}) {
  const [confirmReset, setConfirmReset] = useState(false);
  const xpPct = Math.min(100, (meta.xp / xpForLevel(meta.level)) * 100);
  return (
    <PanelShell title="BARISTA DREAM • GAME MENU" onClose={onClose}>
      <div className="menu-layout">
        <div className="menu-profile">
          <div className="menu-avatar">
            <BaristaFigure customize={meta.customize} pose="tray" />
          </div>
          <div className="menu-profile-info">
            <div className="menu-name">BARISTA {meta.customize.name.toUpperCase()}</div>
            <div className="menu-xp"><span style={{ width: `${xpPct}%` }} /></div>
            <div className="menu-scores">
              <span>Level {meta.level}</span>
              <span>High Score: {playerScore(meta).toLocaleString()}</span>
              <span>Best day: {Math.max(meta.bestServedDay, 0)} served</span>
            </div>
          </div>
        </div>

        <div className="menu-buttons">
          <WoodButton variant="green" className="menu-main-btn" onClick={onClose}>
            ▶ {fromTitle ? 'BACK' : 'RESUME GAME'}
          </WoodButton>
          <WoodButton className="menu-btn" onClick={() => onOpenPanel('daily')}>🏆 DAILY CHALLENGES</WoodButton>
          <WoodButton className="menu-btn" onClick={() => onOpenPanel('shop')}>🛒 BARISTA SHOP &amp; UPGRADES</WoodButton>
          <WoodButton className="menu-btn" onClick={() => onOpenPanel('customize')}>👕 CUSTOMIZE BARISTA</WoodButton>
          <WoodButton className="menu-btn" onClick={() => onOpenPanel('recipes')}>📖 RECIPE BOOK</WoodButton>
          <WoodButton className="menu-btn" onClick={() => onOpenPanel('leaderboard')}><TrophyIcon size={18} /> LEADERBOARD</WoodButton>
        </div>

        <div className="menu-settings">
          <div className="menu-settings-title">SETTINGS &amp; AUDIO</div>
          <Toggle label="🎵 Music" on={meta.settings.music} onChange={(v) => onToggleSetting('music', v)} />
          <Toggle label="🔔 Sound FX" on={meta.settings.sfx} onChange={(v) => onToggleSetting('sfx', v)} />
          <Toggle label="📳 Vibration" on={meta.settings.vibrate} onChange={(v) => onToggleSetting('vibrate', v)} />
        </div>

        <div className="menu-foot">
          {!fromTitle && <WoodButton onClick={onQuitTitle}>QUIT TO TITLE</WoodButton>}
          {confirmReset ? (
            <WoodButton variant="red" onClick={onResetSave}>TAP AGAIN TO ERASE SAVE</WoodButton>
          ) : (
            <WoodButton onClick={() => setConfirmReset(true)}>RESET SAVE</WoodButton>
          )}
          <span className="menu-version">v1.0.0 debug</span>
        </div>
      </div>
    </PanelShell>
  );
}

/* -------------------------------- Leaderboard -------------------------------- */

type BoardTab = 'global' | 'friends' | 'weekly';

export function LeaderboardPanel({ meta, onClose }: { meta: SaveData; onClose: () => void }) {
  const [tab, setTab] = useState<BoardTab>('global');
  const [copied, setCopied] = useState(false);

  const you = { name: `YOU (${meta.customize.name})`, score: playerScore(meta), level: meta.level, you: true };
  const base =
    tab === 'weekly'
      ? RIVALS.map((r, i) => ({ ...r, you: false, score: Math.round(r.score * (0.62 + (i % 4) * 0.06)) }))
      : RIVALS.map((r) => ({ ...r, you: false }));
  const pool = tab === 'friends' ? [...base.slice(0, 5), you] : [...base, you];
  const sorted = [...pool].sort((a, b) => b.score - a.score);
  const rank = sorted.findIndex((e) => e.you) + 1;
  const top3 = sorted.slice(0, 3);
  const podiumSprites = ['cust-student', 'cust-barista', 'cust-reader'];
  const medalClasses = ['podium-1', 'podium-2', 'podium-3'];

  const share = async () => {
    const text = `Barista Dream — I'm #${rank} on the leaderboard with ${you.score.toLocaleString()} pts (Level ${meta.level})!`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      sfx.perfect();
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
      sfx.error();
    }
  };

  return (
    <PanelShell title="GLOBAL BARISTA LEADERBOARD" onClose={onClose} wide>
      <div className="board-tabs">
        {(['global', 'friends', 'weekly'] as BoardTab[]).map((t) => (
          <button key={t} type="button" className={`board-tab${tab === t ? ' board-tab--on' : ''}`} onClick={() => { setTab(t); sfx.click(); }}>
            {t === 'global' ? '🏆 GLOBAL' : t === 'friends' ? '👥 FRIENDS' : '☕ WEEKLY RUSH'}
          </button>
        ))}
      </div>

      <div className="podium">
        {[top3[1], top3[0], top3[2]].map((e, i) => {
          if (!e) return null;
          const place = [2, 1, 3][i];
          const sprite = podiumSprites[sorted.indexOf(e)];
          return (
            <div key={e.name} className={`podium-card podium-card--${place}`}>
              <img src={asset(sprite)} alt="" className="podium-sprite" draggable={false} />
              <span className={`podium-medal ${medalClasses[place - 1]}`}>{place}</span>
              <div className="podium-name">{e.name}</div>
              <div className="podium-score">{e.score.toLocaleString()} pts</div>
              <div className="podium-base" />
            </div>
          );
        })}
      </div>

      <div className="board-list">
        {sorted.map((e, i) => (
          <div key={e.name + i} className={`board-row${e.you ? ' board-row--you' : ''}`}>
            <span className="board-rank">#{i + 1}</span>
            <span className="board-name">{e.you ? `⭐ ${e.name}` : e.name} <small>· {e.score.toLocaleString()} pts</small></span>
            <span className="board-level">Level {e.level}</span>
          </div>
        ))}
      </div>

      <div className="board-player-note">
        #{rank} • YOU ({meta.customize.name}) • {you.score.toLocaleString()} pts • TOP {Math.max(1, Math.round((rank / sorted.length) * 100))}% • Level {meta.level}
        <br />
        <small>🏅 Weekly Tier Reward: 500 Coins + Golden Bean Badge</small>
      </div>

      <div className="panel-foot">
        <span className="panel-foot-note">Local board for this debug build — online seasons later.</span>
        <span className="panel-foot-btns">
          <WoodButton onClick={onClose}>← BACK TO GAME</WoodButton>
          <WoodButton variant="green" onClick={share}>{copied ? 'COPIED ✓' : 'SHARE'}</WoodButton>
        </span>
      </div>
    </PanelShell>
  );
}

/* --------------------------------- Day ending -------------------------------- */

export function DayEndPanel({
  meta,
  run,
  onNext,
  onReplay,
  onTitle,
}: {
  meta: SaveData;
  run: RunState;
  onNext: () => void;
  onReplay: () => void;
  onTitle: () => void;
}) {
  const newUnlocks = RECIPES.filter(
    (r) => r.unlockLevel > run.startLevel && r.unlockLevel <= meta.level,
  );
  return (
    <PanelShell title={run.failed ? 'DAY ENDED EARLY' : 'DAY COMPLETED!'}>
      <div className="dayend">
        <StarRating value={run.failed ? 0 : run.stars} size={52} />
        {run.failed && <div className="dayend-failed">Too many customers walked out… the café closes early today.</div>}
        <div className="dayend-stats">
          <div className="dayend-row"><span>Customers Served:</span><strong>{run.served}/{run.attempted}</strong></div>
          <div className="dayend-row"><span>Revenue:</span><strong>{fmtCoins(run.revenue)}</strong></div>
          <div className="dayend-row"><span>Tips:</span><strong className="green">+{fmtCoins(run.tips)}</strong></div>
          <div className="dayend-row"><span>Perfect Brews:</span><strong>{run.perfects}</strong></div>
          {run.dayBonus > 0 && <div className="dayend-row"><span>Day Bonus:</span><strong className="green">+{fmtCoins(run.dayBonus)}</strong></div>}
        </div>
        {run.levelsGained > 0 && (
          <div className="dayend-levelup">
            <div className="dayend-levelup-title">★ LEVEL UP! LV. {meta.level} ★</div>
            {newUnlocks.length > 0 && (
              <div className="dayend-unlocks">
                UNLOCKED: {newUnlocks.map((r) => r.name).join(' · ')}
              </div>
            )}
          </div>
        )}
        <div className="dayend-btns">
          <WoodButton variant="green" className="dayend-main" onClick={onNext}>
            {run.failed ? 'TRY AGAIN — NEXT DAY' : 'CONTINUE TO NEXT DAY'}
          </WoodButton>
          {!run.failed && <WoodButton onClick={onReplay}>REPLAY DAY</WoodButton>}
          <WoodButton onClick={onTitle}>TITLE</WoodButton>
        </div>
        <div className="dayend-custs">
          {CUSTOMERS.slice(0, 3).map((c) => (
            <img key={c.id} src={asset(c.sprite)} alt={c.name} draggable={false} />
          ))}
        </div>
      </div>
    </PanelShell>
  );
}
