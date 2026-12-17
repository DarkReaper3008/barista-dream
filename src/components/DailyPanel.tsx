import { useEffect, useRef, useState } from 'react';
import type { SaveData } from '../game/types';
import { DAILY_REWARDS, SPIN_SEGMENTS, STORE_PACKS, asset } from '../game/data';
import { todayStr } from '../game/save';
import { sfx } from '../game/audio';
import { BeanIcon, CheckIcon, LockIcon, PanelShell, WoodButton } from './ui';

export type AdKind = 'coins' | 'beans' | 'boost' | 'spin';

interface Props {
  meta: SaveData;
  onClose: () => void;
  onClaimDaily: () => void;
  onSpinResult: (prize: (typeof SPIN_SEGMENTS)[number]) => void;
  onAdComplete: (kind: AdKind) => void;
  onStoreBuy: (packId: string) => void;
}

function RewardIcon({ coins, beans, boostMin }: { coins?: number; beans?: number; boostMin?: number }) {
  if (beans) return <BeanIcon size={34} />;
  if (boostMin) return <span className="daily-boost-icon">⚡</span>;
  return <img src={asset('icon-coin-dollar')} alt="" className="daily-coin-icon" draggable={false} />;
}

export default function DailyPanel({ meta, onClose, onClaimDaily, onSpinResult, onAdComplete, onStoreBuy }: Props) {
  const today = todayStr();
  const claimedToday = meta.daily.lastClaimDate === today;
  const freeSpin = meta.daily.spinDate !== today;
  const adToday = meta.daily.adDate === today ? meta.daily : { adCoins: 0, adBeans: 0, adBoost: 0 };

  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [spinMsg, setSpinMsg] = useState<string | null>(null);
  const [adKind, setAdKind] = useState<AdKind | null>(null);
  const [storeTab, setStoreTab] = useState<'coins' | 'beans' | 'bundles'>('coins');
  const [confirmPack, setConfirmPack] = useState<string | null>(null);
  const spinTimer = useRef<number | null>(null);

  useEffect(() => () => { if (spinTimer.current) window.clearTimeout(spinTimer.current); }, []);

  const doSpin = (paidBeans: boolean) => {
    if (spinning) return;
    if (paidBeans && meta.beans < 20) { sfx.error(); return; }
    const idx = Math.floor(Math.random() * SPIN_SEGMENTS.length);
    const prize = SPIN_SEGMENTS[idx];
    setSpinMsg(null);
    setSpinning(true);
    setRotation((r) => r + 1800 + (360 - idx * 45) + Math.floor(Math.random() * 20));
    sfx.pop();
    spinTimer.current = window.setTimeout(() => {
      setSpinning(false);
      onSpinResult(prize);
      setSpinMsg(`You won: ${prize.label}!`);
    }, 3750);
    void paidBeans;
  };

  const handleAdDone = () => {
    const kind = adKind;
    setAdKind(null);
    if (!kind) return;
    if (kind === 'spin') {
      // free spin earned by the mock ad — run it right away
      window.setTimeout(() => doSpin(false), 60);
    } else {
      onAdComplete(kind);
    }
  };

  const packs = STORE_PACKS.filter((p) => p.tab === storeTab);
  const selPack = STORE_PACKS.find((p) => p.id === confirmPack);

  return (
    <PanelShell title="DAILY REWARDS, SPIN & COFFEE SHOP" onClose={onClose} wide>
      <div className="daily-layout">
        <div className="daily-row">
          {/* 7-day rewards */}
          <section className="daily-card">
            <h3 className="daily-card-title">7-DAY LOGIN REWARDS {claimedToday ? '' : '• DAY ' + (meta.daily.streak + 1) + ' AVAILABLE!'}</h3>
            <div className="daily-rewards-row">
              {DAILY_REWARDS.map((r, i) => {
                const claimed = i < meta.daily.streak || (i === meta.daily.streak && claimedToday);
                const claimable = i === meta.daily.streak && !claimedToday;
                return (
                  <div key={i} className={`daily-day${claimable ? ' daily-day--hot' : ''}${claimed ? ' daily-day--done' : ''}`}>
                    <div className="daily-day-head">Day {i + 1}{i === 6 ? <small>GRAND PRIZE!</small> : null}</div>
                    <RewardIcon coins={r.coins} beans={r.beans} boostMin={r.boostMin} />
                    <div className="daily-day-label">{r.label}</div>
                    {claimed ? (
                      <span className="daily-stamp"><CheckIcon size={14} /> CLAIMED</span>
                    ) : claimable ? (
                      <WoodButton variant="green" className="daily-claim" onClick={onClaimDaily}>CLAIM NOW</WoodButton>
                    ) : (
                      <span className="daily-lock"><LockIcon size={14} /></span>
                    )}
                  </div>
                );
              })}
            </div>
            <p className="daily-note">Login daily to claim the Day 7 Grand Prize!</p>
          </section>

          {/* spin */}
          <section className="daily-card daily-spin-card">
            <h3 className="daily-card-title">DAILY COFFEE SPIN {freeSpin ? '• FREE SPIN TODAY!' : ''}</h3>
            <div className="spin-wrap">
              <div className="spin-pointer" />
              <div className="spin-wheel" style={{ transform: `rotate(${rotation}deg)` }}>
                {SPIN_SEGMENTS.map((s, i) => (
                  <span key={i} className="spin-label" style={{ transform: `rotate(${i * 45 + 22.5}deg) translateY(-74px)` }}>
                    {s.label}
                  </span>
                ))}
                <span className="spin-hub">SPIN!</span>
              </div>
            </div>
            {spinMsg && <div className="spin-msg">{spinMsg}</div>}
            <div className="spin-btns">
              {freeSpin ? (
                <WoodButton variant="green" disabled={spinning} onClick={() => doSpin(false)}>FREE SPIN</WoodButton>
              ) : (
                <>
                  <WoodButton variant="green" disabled={spinning} onClick={() => setAdKind('spin')}>WATCH AD TO SPIN</WoodButton>
                  <WoodButton disabled={spinning || meta.beans < 20} onClick={() => doSpin(true)}>
                    <BeanIcon size={16} /> 20 BEANS
                  </WoodButton>
                </>
              )}
            </div>
          </section>
        </div>

        <div className="daily-row">
          {/* mock ads */}
          <section className="daily-card">
            <h3 className="daily-card-title">FREE CAFÉ PERKS • WATCH VIDEO (mock ads)</h3>
            <div className="ad-cards">
              <div className="ad-card">
                <span className="ad-icon">🎬</span>
                <strong>+200 Coins</strong>
                <WoodButton variant="green" disabled={adToday.adCoins >= 3} onClick={() => setAdKind('coins')}>
                  WATCH AD ({Math.max(0, 3 - adToday.adCoins)}/3)
                </WoodButton>
              </div>
              <div className="ad-card">
                <span className="ad-icon">🎬</span>
                <strong>+5 Roasted Beans</strong>
                <WoodButton variant="green" disabled={adToday.adBeans >= 3} onClick={() => setAdKind('beans')}>
                  WATCH AD ({Math.max(0, 3 - adToday.adBeans)}/3)
                </WoodButton>
              </div>
              <div className="ad-card">
                <span className="ad-icon">🎬</span>
                <strong>Double Tip Booster (10 min)</strong>
                <WoodButton variant="green" disabled={adToday.adBoost >= 1} onClick={() => setAdKind('boost')}>
                  WATCH AD ({Math.max(0, 1 - adToday.adBoost)}/1)
                </WoodButton>
              </div>
            </div>
          </section>

          {/* mock store */}
          <section className="daily-card">
            <h3 className="daily-card-title">COFFEE SHOP &amp; CURRENCY STORE (demo)</h3>
            <div className="store-tabs">
              {(['coins', 'beans', 'bundles'] as const).map((t) => (
                <button key={t} type="button" className={`store-tab${storeTab === t ? ' store-tab--on' : ''}`} onClick={() => setStoreTab(t)}>
                  {t === 'coins' ? '🪙 COIN PACKS' : t === 'beans' ? '🫘 BEAN PACKS' : '☕ BUNDLES'}
                </button>
              ))}
            </div>
            <div className="store-grid">
              {packs.map((p) => (
                <div key={p.id} className="store-pack">
                  <img src={asset(p.icon)} alt="" className="store-pack-icon" draggable={false} />
                  <div className="store-pack-name">{p.name}</div>
                  <div className="store-pack-amount">{p.amount}</div>
                  <WoodButton variant="green" onClick={() => setConfirmPack(p.id)}>{p.price}</WoodButton>
                </div>
              ))}
            </div>
            <p className="daily-note">Demo store — no real payment is taken in this debug build.</p>
          </section>
        </div>
      </div>

      {selPack && (
        <div className="confirm-overlay">
          <div className="confirm-card">
            <h4>Confirm demo purchase</h4>
            <p>{selPack.name} — {selPack.amount}</p>
            <p className="confirm-price">{selPack.price} <small>(mock — nothing is charged)</small></p>
            <div className="confirm-btns">
              <WoodButton onClick={() => setConfirmPack(null)}>CANCEL</WoodButton>
              <WoodButton
                variant="green"
                onClick={() => {
                  onStoreBuy(selPack.id);
                  setConfirmPack(null);
                }}
              >
                CONFIRM
              </WoodButton>
            </div>
          </div>
        </div>
      )}

      {adKind && <FakeAdOverlay kind={adKind} onDone={handleAdDone} />}
    </PanelShell>
  );
}

function FakeAdOverlay({ kind, onDone }: { kind: AdKind; onDone: () => void }) {
  const [left, setLeft] = useState(5);
  useEffect(() => {
    const id = window.setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, []);
  const rewardText =
    kind === 'coins' ? '+200 Coins' : kind === 'beans' ? '+5 Beans' : kind === 'boost' ? 'Double Tip Booster' : 'Extra Spin';
  return (
    <div className="fakead-overlay">
      <div className="fakead-card">
        <div className="fakead-top">
          <span>SPONSORED AD</span>
          <span className="fakead-badge">AD</span>
          <span className="fakead-close" title={left > 0 ? `Reward in ${left}s` : 'Claim reward'}>✕</span>
        </div>
        <div className="fakead-creative">
          <div className="fakead-brand">BARISTA<br />DREAM</div>
          <div className="fakead-copy">Your cosy café awaits — reward unlocks when the ad ends.</div>
          <img src={asset('drink-latte')} alt="" className="fakead-drink" draggable={false} />
        </div>
        <div className="fakead-progress"><span style={{ width: `${(5 - left) * 20}%` }} /></div>
        <div className="fakead-status">
          {left > 0 ? `Sponsored Ad — Reward in ${left}s...` : `Reward ready: ${rewardText}!`}
        </div>
        <WoodButton variant="green" className="fakead-claim" disabled={left > 0} onClick={onDone}>
          {left > 0 ? `PLEASE WAIT ${left}s` : `CLAIM ${rewardText.toUpperCase()}`}
        </WoodButton>
      </div>
    </div>
  );
}
