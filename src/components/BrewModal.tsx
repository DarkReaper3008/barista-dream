import { useEffect, useMemo, useRef, useState } from 'react';
import type { BrewStepKind, Recipe, SaveData } from '../game/types';
import { RECIPES, asset, brewSpeedFactor, qualityBonus } from '../game/data';
import { sfx } from '../game/audio';
import { PanelShell, WoodButton } from './ui';

export interface BrewOrder {
  drink: Recipe;
  pastry: Recipe | null;
  premium: boolean;
}

interface Props {
  meta: SaveData;
  order: BrewOrder;
  tableId: number;
  customerSprite: string;
  customerName: string;
  onDone: (quality: number) => void;
  onClose: () => void;
}

const STEP_TITLES: Record<BrewStepKind, string> = {
  grind: 'Grind & Tamp',
  extract: 'Espresso Extraction',
  pour: 'Latte Art Pouring',
  grab: 'Pastry Station',
};

function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  const rad = (deg * Math.PI) / 180;
  return [cx + r * Math.sin(rad), cy - r * Math.cos(rad)];
}
function arcPath(cx: number, cy: number, r: number, a1: number, a2: number): string {
  const [x1, y1] = polar(cx, cy, r, a1);
  const [x2, y2] = polar(cx, cy, r, a2);
  const large = Math.abs(a2 - a1) > 180 ? 1 : 0;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

function GaugeStep({
  title,
  speedFactor,
  wideZone,
  onScore,
}: {
  title: string;
  speedFactor: number;
  wideZone: boolean;
  onScore: (score: number) => void;
}) {
  const [angle, setAngle] = useState(-115);
  const dirRef = useRef(1);
  const [pos, setPos] = useState(4);
  const pdirRef = useRef(1);
  const isGrind = title === 'Grind & Tamp';
  const perfectHalf = wideZone ? 26 : 18;

  useEffect(() => {
    const id = window.setInterval(() => {
      if (isGrind) {
        setPos((p) => {
          let np = p + pdirRef.current * 1.9 * speedFactor;
          if (np >= 98) { np = 98; pdirRef.current = -1; }
          if (np <= 2) { np = 2; pdirRef.current = 1; }
          return np;
        });
      } else {
        setAngle((a) => {
          let na = a + dirRef.current * 3.4 * speedFactor;
          if (na >= 115) { na = 115; dirRef.current = -1; }
          if (na <= -115) { na = -115; dirRef.current = 1; }
          return na;
        });
      }
    }, 16);
    return () => window.clearInterval(id);
  }, [isGrind, speedFactor]);

  const stop = () => {
    if (isGrind) {
      const zoneC = 70;
      const d = Math.abs(pos - zoneC);
      const half = wideZone ? 15 : 10;
      let score: number;
      if (d <= half) score = 100;
      else if (d <= half + 14) score = Math.round(92 - (d - half) * 1.1);
      else score = Math.max(28, Math.round(74 - (d - half - 14) * 1.1));
      onScore(score);
    } else {
      const d = Math.abs(angle);
      let score: number;
      if (d <= perfectHalf) score = 100;
      else if (d <= 48) score = Math.round(90 - (d - perfectHalf) * 1.15);
      else score = Math.max(25, Math.round(64 - (d - 48) * 0.75));
      onScore(score);
    }
  };

  if (isGrind) {
    const half = wideZone ? 15 : 10;
    return (
      <div className="brew-step">
        <div className="brew-step-title">{title}</div>
        <img src={asset('grinder')} alt="" className="brew-step-art" draggable={false} />
        <div className="grind-track">
          <span className="grind-zone" style={{ left: `${70 - half}%`, width: `${half * 2}%` }} />
          <span className="grind-marker" style={{ left: `${pos}%` }} />
        </div>
        <div className="grind-labels"><span>COARSE</span><span className="grind-perfect">PERFECT!</span><span>FINE</span></div>
        <WoodButton variant="green" className="brew-stop" onClick={stop}>TAP TO TAMP!</WoodButton>
      </div>
    );
  }

  const inPerfect = Math.abs(angle) <= perfectHalf;
  return (
    <div className="brew-step">
      <div className="brew-step-title">{title}</div>
      <svg viewBox="0 0 300 190" className="brew-gauge">
        <path d={arcPath(150, 150, 104, -115, -48)} stroke="#e14b4b" strokeWidth="26" fill="none" strokeLinecap="round" />
        <path d={arcPath(150, 150, 104, -48, -perfectHalf)} stroke="#e8b93e" strokeWidth="26" fill="none" />
        <path d={arcPath(150, 150, 104, -perfectHalf, perfectHalf)} stroke="#5aa53c" strokeWidth="26" fill="none" />
        <path d={arcPath(150, 150, 104, perfectHalf, 48)} stroke="#e8b93e" strokeWidth="26" fill="none" />
        <path d={arcPath(150, 150, 104, 48, 115)} stroke="#e14b4b" strokeWidth="26" fill="none" strokeLinecap="round" />
        <line x1="150" y1="150" x2="150" y2="52" stroke="#4a2c14" strokeWidth="7" strokeLinecap="round" transform={`rotate(${angle} 150 150)`} />
        <circle cx="150" cy="150" r="13" fill="#8a5a33" stroke="#5d3a1e" strokeWidth="3.4" />
        <text x="150" y="184" textAnchor="middle" fontSize="17" fontWeight="800" fill={inPerfect ? '#3f7d24' : '#9a6836'}>
          {inPerfect ? 'PERFECT!' : 'SWEET SPOT'}
        </text>
      </svg>
      <WoodButton variant="green" className="brew-stop" onClick={stop}>TAP TO EXTRACT!</WoodButton>
    </div>
  );
}

function PourStep({
  drinkIcon,
  onScore,
}: {
  drinkIcon: string;
  onScore: (score: number) => void;
}) {
  const [fill, setFill] = useState(0);
  const holdingRef = useRef(false);
  const fillRef = useRef(0);
  const doneRef = useRef(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (holdingRef.current && !doneRef.current) {
        fillRef.current = Math.min(100, fillRef.current + 0.85);
        setFill(fillRef.current);
      }
    }, 16);
    return () => { window.clearInterval(id); sfx.stopPour(); };
  }, []);

  const release = () => {
    if (doneRef.current) return;
    holdingRef.current = false;
    sfx.stopPour();
    const f = fillRef.current;
    if (f < 18) return; // too early — keep pouring
    doneRef.current = true;
    let score: number;
    if (f >= 68 && f <= 86) score = 100;
    else {
      const dist = f < 68 ? 68 - f : f - 86;
      score = Math.max(25, Math.round(94 - dist * 1.7));
    }
    onScore(score);
  };

  return (
    <div className="brew-step">
      <div className="brew-step-title">Latte Art Pouring</div>
      <div className="pour-stage">
        <img src={asset('pitcher-pour')} alt="" className="pour-pitcher" draggable={false} />
        {fill > 2 && fill < 100 && <div className="pour-stream" />}
        <div className="pour-cup-wrap">
          <img src={asset(drinkIcon)} alt="" className="pour-cup" draggable={false} />
          <img src={asset('pour-art')} alt="" className="pour-art-img" style={{ opacity: fill / 100 }} draggable={false} />
          <div className="pour-fill" style={{ height: `${fill}%` }} />
        </div>
        <div className="pour-meter">
          <span className="pour-zone" />
          <span className="pour-fillbar" style={{ width: `${fill}%` }} />
        </div>
        <div className="pour-hint">Hold in the green zone, release to stop!</div>
      </div>
      <button
        type="button"
        className="wood-btn wood-btn--green brew-stop"
        onPointerDown={(e) => { e.preventDefault(); if (!doneRef.current) { holdingRef.current = true; sfx.pourStart(); } }}
        onPointerUp={release}
        onPointerLeave={release}
        onPointerCancel={release}
        onContextMenu={(e) => e.preventDefault()}
      >
        HOLD TO POUR — RELEASE IN ZONE
      </button>
    </div>
  );
}

function GrabStep({ pastry, onScore }: { pastry: Recipe; onScore: (score: number) => void }) {
  const options = useMemo(() => {
    const others = RECIPES.filter((r) => r.kind === 'pastry' && r.id !== pastry.id);
    const picks = [others[(pastry.id.length * 7) % others.length], others[(pastry.id.length * 3 + 1) % others.length]];
    const arr = [pastry, picks[0], picks[1]];
    const shift = pastry.id.length % 3;
    return [...arr.slice(shift), ...arr.slice(0, shift)];
  }, [pastry]);
  const [highlight, setHighlight] = useState(0);
  const doneRef = useRef(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setHighlight((h) => (h + 1) % options.length);
    }, 650);
    return () => window.clearInterval(id);
  }, [options.length]);

  const tap = (idx: number) => {
    if (doneRef.current) return;
    doneRef.current = true;
    const r = options[idx];
    if (r.id === pastry.id) onScore(highlight === idx ? 100 : 62);
    else onScore(25);
  };

  return (
    <div className="brew-step">
      <div className="brew-step-title">Pastry Station — grab the {pastry.name}!</div>
      <div className="grab-tray">
        {options.map((r, i) => (
          <button
            key={r.id + i}
            type="button"
            className={`grab-card${highlight === i ? ' grab-card--hot' : ''}`}
            onClick={() => tap(i)}
          >
            <img src={asset(r.icon)} alt={r.name} draggable={false} />
            <span>{r.name}</span>
          </button>
        ))}
      </div>
      <div className="pour-hint">Tap the glowing pastry fast!</div>
    </div>
  );
}

export default function BrewModal({ meta, order, tableId, customerSprite, customerName, onDone, onClose }: Props) {
  const steps = useMemo<BrewStepKind[]>(() => {
    const s: BrewStepKind[] = [...order.drink.steps];
    if (order.pastry) s.push('grab');
    return s;
  }, [order]);
  const [stepIdx, setStepIdx] = useState(0);
  const [scores, setScores] = useState<number[]>([]);
  const [lastScore, setLastScore] = useState<number | null>(null);
  const [topping, setTopping] = useState<string | null>(null);
  const finishedRef = useRef(false);

  const step = steps[stepIdx];
  const hasPour = steps.includes('pour');
  const speed = brewSpeedFactor(meta);

  const handleScore = (score: number) => {
    if (lastScore !== null) return;
    setLastScore(score);
    const bonus =
      step === 'pour'
        ? qualityBonus(meta, true)
        : step === 'grind' && meta.upgrades.grinderTier >= 2
          ? 3
          : meta.customize.apron === 'champion'
            ? 3
            : 0;
    const adjusted = Math.min(100, Math.max(5, Math.round(score + bonus)));
    setScores((prev) => [...prev, adjusted]);
    if (adjusted >= 85) sfx.perfect();
    else if (adjusted >= 62) sfx.good();
    else sfx.mediocre();
  };

  useEffect(() => {
    if (lastScore === null) return;
    const t = window.setTimeout(() => {
      setLastScore(null);
      if (stepIdx + 1 < steps.length) {
        setStepIdx(stepIdx + 1);
      } else if (!finishedRef.current) {
        finishedRef.current = true;
        // scores already includes the adjusted final step (added in handleScore)
        const all = scores.length ? scores : [lastScore];
        let q = Math.round(all.reduce((a, b) => a + b, 0) / Math.max(1, all.length));
        if (topping && hasPour) q += 3;
        if (meta.upgrades.machineTier >= 3) q = Math.max(q, 60);
        q = Math.max(30, Math.min(100, q));
        onDone(q);
      }
    }, 880);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastScore]);

  const ratingLabel = lastScore === null ? '' : lastScore >= 85 ? 'PERFECT!' : lastScore >= 62 ? 'GOOD!' : 'OK…';

  return (
    <PanelShell title={`TABLE ${tableId + 1} • ${order.drink.name.toUpperCase()}${order.premium ? ' ★' : ''}`} onClose={onClose} wide>
      <div className="brew-layout">
        <div className="brew-left">
          <img src={asset(customerSprite)} alt={customerName} className="brew-customer" draggable={false} />
          <div className="brew-customer-name">{customerName}</div>
          <img src={asset(order.drink.icon)} alt={order.drink.name} className="brew-drink" draggable={false} />
          <div className="brew-order-name">
            {order.drink.name}
            {order.premium ? ' (Syrup ★)' : ''}
            {order.pastry ? ` + ${order.pastry.name}` : ''}
          </div>
          <div className="brew-steps">
            {steps.map((s, i) => (
              <div key={i} className={`brew-step-chip${i === stepIdx ? ' brew-step-chip--now' : ''}${i < scores.length ? ' brew-step-chip--done' : ''}`}>
                <span>{STEP_TITLES[s]}</span>
                {i < scores.length && <strong>{scores[i]}</strong>}
              </div>
            ))}
          </div>
          {hasPour && (
            <div className="brew-toppings">
              <div className="brew-toppings-title">Quick-grab toppings</div>
              {['Cinnamon', 'Cocoa', 'Caramel'].map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`topping-chip${topping === t ? ' topping-chip--on' : ''}`}
                  onClick={() => { setTopping(topping === t ? null : t); sfx.pop(); }}
                >
                  {t}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="brew-main">
          {step === 'grind' && lastScore === null && (
            <GaugeStep title="Grind & Tamp" speedFactor={speed} wideZone={meta.upgrades.grinderTier >= 2} onScore={handleScore} />
          )}
          {step === 'extract' && lastScore === null && (
            <GaugeStep title="Espresso Extraction" speedFactor={speed} wideZone={meta.upgrades.machineTier >= 2} onScore={handleScore} />
          )}
          {step === 'pour' && lastScore === null && <PourStep drinkIcon={order.drink.icon} onScore={handleScore} />}
          {step === 'grab' && order.pastry && lastScore === null && <GrabStep pastry={order.pastry} onScore={handleScore} />}
          {lastScore !== null && (
            <div className="brew-result">
              <div className={`brew-result-score${lastScore >= 85 ? ' brew-result-score--perfect' : ''}`}>
                {ratingLabel}
              </div>
              <div className="brew-result-pts">+{lastScore} quality</div>
              <img src={asset(order.drink.icon)} alt="" className="brew-result-drink" draggable={false} />
            </div>
          )}
        </div>
      </div>
    </PanelShell>
  );
}
