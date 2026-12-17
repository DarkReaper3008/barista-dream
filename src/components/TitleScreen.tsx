import { useState } from 'react';
import type { BaristaBase, PanelId, SaveData } from '../game/types';
import { asset, fmtCoins } from '../game/data';
import CafeBackground from './CafeBackground';
import BaristaFigure from './BaristaFigure';
import { BookIcon, CartIcon, GearIcon, PlayIcon, TrophyIcon, WoodButton } from './ui';
import { sfx } from '../game/audio';

interface Props {
  meta: SaveData;
  onStart: () => void;
  onChoose: (base: BaristaBase, name: string) => void;
  onOpenPanel: (p: Exclude<PanelId, 'brew' | 'dayEnd'>) => void;
}

export default function TitleScreen({ meta, onStart, onChoose, onOpenPanel }: Props) {
  const [base, setBase] = useState<BaristaBase>('mia');
  const [name, setName] = useState('Mia');

  if (!meta.chosen) {
    const draft = { ...meta.customize, base, name: name || (base === 'mia' ? 'Mia' : 'Leo') };
    return (
      <div className="title-screen">
        <CafeBackground />
        <div className="title-shade" />
        <div className="select-panel">
          <div className="select-title">CHOOSE YOUR BARISTA</div>
          <div className="select-cards">
            <button
              type="button"
              className={`select-card${base === 'mia' ? ' select-card--on' : ''}`}
              onClick={() => { setBase('mia'); setName('Mia'); sfx.pop(); }}
            >
              <BaristaFigure customize={{ ...draft, base: 'mia', hairStyle: 'bun', accessory: 'none' }} pose="tray" />
              <span className="select-name">MIA</span>
              <span className="select-desc">Warm, steady, latte-art champion.</span>
            </button>
            <button
              type="button"
              className={`select-card${base === 'leo' ? ' select-card--on' : ''}`}
              onClick={() => { setBase('leo'); setName('Leo'); sfx.pop(); }}
            >
              <BaristaFigure customize={{ ...draft, base: 'leo', hairStyle: 'messy', accessory: 'none' }} pose="tray" />
              <span className="select-name">LEO</span>
              <span className="select-desc">Quick hands, big heart, bigger smile.</span>
            </button>
          </div>
          <label className="select-name-row">
            BARISTA NAME
            <input
              value={name}
              onChange={(e) => setName(e.target.value.slice(0, 14))}
              placeholder={base === 'mia' ? 'Mia' : 'Leo'}
            />
          </label>
          <WoodButton variant="green" className="title-start" onClick={() => onChoose(base, name.trim() || (base === 'mia' ? 'Mia' : 'Leo'))}>
            <PlayIcon size={20} /> START YOUR CAFÉ
          </WoodButton>
          <div className="select-note">You can change the look anytime in Customize.</div>
        </div>
      </div>
    );
  }

  return (
    <div className="title-screen">
      <CafeBackground />
      <img src={asset('espresso-machine')} alt="" className="equip equip-machine" draggable={false} />
      <img src={asset('grinder')} alt="" className="equip equip-grinder" draggable={false} />
      <div className="title-table title-table--1">
        <img src={asset('cust-reader')} alt="" className="title-cust" draggable={false} />
        <img src={asset('table-rect')} alt="" className="title-table-img" draggable={false} />
      </div>
      <div className="title-table title-table--2">
        <img src={asset('cust-student')} alt="" className="title-cust" draggable={false} />
        <img src={asset('table-round')} alt="" className="title-table-img" draggable={false} />
      </div>
      <div className="title-barista">
        <BaristaFigure customize={meta.customize} pose="tray" />
      </div>

      <div className="title-logo">
        <img src={asset('icon-beans3')} alt="" className="title-logo-bean" draggable={false} />
        <div className="title-logo-text">
          <span className="title-logo-line1">BARISTA</span>
          <span className="title-logo-line2">DREAM</span>
        </div>
        <img src={asset('icon-star-badge')} alt="" className="title-logo-star" draggable={false} />
        <div className="title-logo-sub">☕ COFFEE TABLE TYCOON ☕</div>
      </div>

      <div className="title-actions">
        <div className="title-tap">TAP TO START</div>
        <WoodButton variant="green" className="title-start" onClick={onStart}>
          <PlayIcon size={22} /> START GAME
        </WoodButton>
        <div className="title-sub-actions">
          <WoodButton onClick={() => onOpenPanel('menu')}>
            <GearIcon size={18} /> OPTIONS
          </WoodButton>
          <WoodButton onClick={() => onOpenPanel('leaderboard')}>
            <TrophyIcon size={18} /> LEADERBOARD
          </WoodButton>
        </div>
      </div>

      <div className="title-corner title-corner--left">
        <WoodButton onClick={() => onOpenPanel('recipes')}>
          <BookIcon size={18} /> RECIPES
        </WoodButton>
        <WoodButton onClick={() => onOpenPanel('shop')}>
          <CartIcon size={18} /> SHOP · {fmtCoins(meta.coins)}
        </WoodButton>
      </div>

      <div className="title-version">v1.0.0 debug · © 2026 Barista Dream</div>
    </div>
  );
}
