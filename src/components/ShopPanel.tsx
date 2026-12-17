import { useState } from 'react';
import type { SaveData } from '../game/types';
import {
  EARLY_UNLOCK_BEANS,
  RECIPES,
  SHOP_ITEMS,
  ShopItemDef,
  asset,
  fmtCoins,
  isRecipeUnlocked,
} from '../game/data';
import { sfx } from '../game/audio';
import { BeanIcon, CheckIcon, LockIcon, PanelShell, WoodButton } from './ui';

interface Props {
  meta: SaveData;
  onClose: () => void;
  onBuy: (itemId: string) => void;
  onBuyRecipe: (recipeId: string) => void;
}

type Tab = ShopItemDef['tab'];

function ownedTier(meta: SaveData, itemId: string): number {
  const u = meta.upgrades;
  switch (itemId) {
    case 'coffee-table': return u.tableTier;
    case 'extra-table': return u.extraTables;
    case 'armchairs': return u.armchairs ? 1 : 0;
    case 'grinder': return u.grinderTier;
    case 'espresso-machine': return u.machineTier;
    case 'pitcher-kit': return u.pitcher ? 1 : 0;
    case 'syrups': return u.syrups ? 1 : 0;
    case 'helper': return u.helper ? 1 : 0;
    default: return 0;
  }
}

function nextCost(item: ShopItemDef, owned: number): number | null {
  const idx = item.id === 'extra-table' || item.id === 'armchairs' || item.id === 'pitcher-kit' || item.id === 'syrups' || item.id === 'helper'
    ? owned
    : owned - 1;
  if (owned >= item.maxTier) return null;
  return item.costs[Math.max(0, idx)] ?? null;
}

function tierLabel(item: ShopItemDef, owned: number): string {
  if (item.id === 'coffee-table') return owned === 1 ? 'Simple Wooden' : owned === 2 ? 'Cozy Oak' : 'Luxury Antique';
  if (item.id === 'grinder') return owned === 1 ? 'Manual Grinder' : 'High-Speed Burr';
  if (item.id === 'espresso-machine') return owned === 1 ? 'Home Espresso Machine' : owned === 2 ? 'Pro Espresso Machine' : 'Dual-Group Machine';
  return owned >= 1 ? 'Owned' : 'Not owned';
}

const TABS: { id: Tab; label: string }[] = [
  { id: 'tables', label: 'TABLES & DECOR' },
  { id: 'gear', label: 'BREWING GEAR' },
  { id: 'menu', label: 'MENU & RECIPES' },
  { id: 'staff', label: 'STAFF & PERKS' },
];

export default function ShopPanel({ meta, onClose, onBuy, onBuyRecipe }: Props) {
  const [tab, setTab] = useState<Tab>('tables');
  const [selected, setSelected] = useState<string>('coffee-table');
  const items = SHOP_ITEMS.filter((i) => i.tab === tab);
  const selItem = SHOP_ITEMS.find((i) => i.id === selected);
  const selRecipe = RECIPES.find((r) => r.id === selected);

  return (
    <PanelShell title="BARISTA SHOP & UPGRADES" onClose={onClose} wide>
      <div className="shop-wallet">
        <span className="wallet-pill"><img src={asset('icon-coin-dollar')} alt="" draggable={false} /> {meta.coins.toLocaleString()}</span>
        <span className="wallet-pill"><BeanIcon size={20} /> {meta.beans}</span>
      </div>
      <div className="shop-tabs">
        {TABS.map((t) => (
          <button key={t.id} type="button" className={`shop-tab${tab === t.id ? ' shop-tab--on' : ''}`} onClick={() => { setTab(t.id); sfx.click(); }}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="shop-layout">
        <div className="shop-grid">
          {tab !== 'menu' &&
            items.map((item) => {
              const owned = ownedTier(meta, item.id);
              const cost = nextCost(item, owned);
              const maxed = cost === null;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`shop-card${selected === item.id ? ' shop-card--sel' : ''}`}
                  onClick={() => setSelected(item.id)}
                >
                  <span className="shop-card-name">{item.name}</span>
                  <span className="shop-card-tier">{tierLabel(item, owned)}</span>
                  <img src={asset(item.icon)} alt={item.name} className="shop-card-icon" draggable={false} />
                  <span className="shop-card-desc">{item.desc}</span>
                  {maxed ? (
                    <span className="shop-owned"><CheckIcon size={18} /> OWNED</span>
                  ) : (
                    <span className={`shop-buy${meta.coins < cost ? ' shop-buy--poor' : ''}`}>
                      {owned >= 1 && item.maxTier > 1 ? 'UPGRADE' : 'BUY'} • {cost} Coins
                    </span>
                  )}
                </button>
              );
            })}
          {tab === 'menu' &&
            RECIPES.map((r) => {
              const unlocked = isRecipeUnlocked(meta, r);
              const beans = EARLY_UNLOCK_BEANS[r.id];
              return (
                <button
                  key={r.id}
                  type="button"
                  className={`shop-card${selected === r.id ? ' shop-card--sel' : ''}`}
                  onClick={() => setSelected(r.id)}
                >
                  <span className="shop-card-name">{r.name}</span>
                  <span className="shop-card-tier">{r.kind === 'drink' ? 'Drink' : 'Pastry'} · {fmtCoins(r.price)}</span>
                  <img src={asset(r.icon)} alt={r.name} className="shop-card-icon" draggable={false} />
                  <span className="shop-card-desc">{r.blurb}</span>
                  {unlocked ? (
                    <span className="shop-owned"><CheckIcon size={18} /> UNLOCKED</span>
                  ) : beans ? (
                    <span className={`shop-buy shop-buy--beans${meta.beans < beans ? ' shop-buy--poor' : ''}`}>
                      UNLOCK • {beans} Beans
                    </span>
                  ) : (
                    <span className="shop-owned shop-owned--lock"><LockIcon size={16} /> Lv {r.unlockLevel}</span>
                  )}
                </button>
              );
            })}
        </div>

        <div className="shop-inspect">
          <div className="inspect-title">ITEM INSPECT</div>
          {selItem && tab !== 'menu' && (
            <>
              <div className="inspect-name">{selItem.name}</div>
              <img src={asset(selItem.icon)} alt="" className="inspect-icon" draggable={false} />
              <div className="inspect-row">
                <span>Current<br /><strong>{tierLabel(selItem, ownedTier(meta, selItem.id))}</strong></span>
                <span className="inspect-arrow">➜</span>
                <span>Next<br /><strong>{nextCost(selItem, ownedTier(meta, selItem.id)) === null ? 'MAX' : tierLabel(selItem, Math.min(selItem.maxTier, ownedTier(meta, selItem.id) + 1))}</strong></span>
              </div>
              <p className="inspect-effect">{selItem.effect}</p>
              {nextCost(selItem, ownedTier(meta, selItem.id)) !== null ? (
                <WoodButton
                  variant="green"
                  className="inspect-buy"
                  disabled={meta.coins < (nextCost(selItem, ownedTier(meta, selItem.id)) ?? Infinity)}
                  onClick={() => onBuy(selItem.id)}
                >
                  {ownedTier(meta, selItem.id) >= 1 && selItem.maxTier > 1 ? 'UPGRADE' : 'BUY'} • {nextCost(selItem, ownedTier(meta, selItem.id))} Coins
                </WoodButton>
              ) : (
                <div className="shop-owned inspect-owned"><CheckIcon size={18} /> OWNED</div>
              )}
            </>
          )}
          {tab === 'menu' && selRecipe && (
            <>
              <div className="inspect-name">{selRecipe.name}</div>
              <img src={asset(selRecipe.icon)} alt="" className="inspect-icon" draggable={false} />
              <div className="inspect-row">
                <span>Sells for<br /><strong>{fmtCoins(selRecipe.price)}</strong></span>
                <span className="inspect-arrow">➜</span>
                <span>Unlocks at<br /><strong>Level {selRecipe.unlockLevel}</strong></span>
              </div>
              <p className="inspect-effect">{selRecipe.blurb} Brew steps: {selRecipe.steps.join(' · ')}.</p>
              {!isRecipeUnlocked(meta, selRecipe) && EARLY_UNLOCK_BEANS[selRecipe.id] ? (
                <WoodButton
                  variant="green"
                  className="inspect-buy"
                  disabled={meta.beans < EARLY_UNLOCK_BEANS[selRecipe.id]}
                  onClick={() => onBuyRecipe(selRecipe.id)}
                >
                  UNLOCK • {EARLY_UNLOCK_BEANS[selRecipe.id]} Beans
                </WoodButton>
              ) : isRecipeUnlocked(meta, selRecipe) ? (
                <div className="shop-owned inspect-owned"><CheckIcon size={18} /> UNLOCKED</div>
              ) : (
                <div className="inspect-effect">Level up your barista to unlock this recipe.</div>
              )}
            </>
          )}
          {tab === 'menu' && !selRecipe && <p className="inspect-effect">Pick a recipe to inspect it.</p>}
        </div>
      </div>

      <div className="shop-footer">
        <span>TOTAL SPENT: {meta.totalSpent.toLocaleString()} Coins</span>
        <WoodButton onClick={onClose}>← BACK TO CAFÉ</WoodButton>
      </div>
    </PanelShell>
  );
}
