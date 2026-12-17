import type { SaveData } from './types';
import { xpForLevel } from './data';

const KEY = 'barista-dream-save-v1';

export function defaultSave(): SaveData {
  return {
    v: 1,
    chosen: false,
    coins: 80,
    beans: 5,
    xp: 0,
    level: 1,
    day: 1,
    lifetimeEarned: 0,
    lifetimeServed: 0,
    bestServedDay: 0,
    totalSpent: 0,
    upgrades: {
      tableTier: 1,
      extraTables: 0,
      armchairs: false,
      grinderTier: 1,
      machineTier: 1,
      pitcher: false,
      syrups: false,
      helper: false,
    },
    customize: {
      base: 'mia',
      name: 'Mia',
      hairStyle: 'bun',
      hairColor: '#4a2f1d',
      apron: 'canvas',
      shirt: '#fff6e6',
      face: 'smile',
      accessory: 'none',
    },
    settings: { music: true, sfx: true, vibrate: true },
    unlockedEarly: [],
    daily: {
      lastClaimDate: null,
      streak: 0,
      spinDate: null,
      adDate: null,
      adCoins: 0,
      adBeans: 0,
      adBoost: 0,
    },
    boostUntil: 0,
  };
}

export function loadSave(): SaveData {
  const d = defaultSave();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return d;
    const p = JSON.parse(raw) as Partial<SaveData>;
    return {
      ...d,
      ...p,
      upgrades: { ...d.upgrades, ...(p.upgrades ?? {}) },
      customize: { ...d.customize, ...(p.customize ?? {}) },
      settings: { ...d.settings, ...(p.settings ?? {}) },
      daily: { ...d.daily, ...(p.daily ?? {}) },
      unlockedEarly: Array.isArray(p.unlockedEarly) ? p.unlockedEarly : [],
    };
  } catch {
    return d;
  }
}

export function persistSave(meta: SaveData): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(meta));
  } catch {
    /* storage unavailable (private mode) — game still runs */
  }
}

export function resetSave(): SaveData {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  return defaultSave();
}

/** Returns new meta with xp applied; levelsGained counts level-ups. */
export function addXp(meta: SaveData, amount: number): { meta: SaveData; levelsGained: number } {
  let { xp, level } = meta;
  let gained = 0;
  xp += amount;
  while (xp >= xpForLevel(level)) {
    xp -= xpForLevel(level);
    level += 1;
    gained += 1;
  }
  return { meta: { ...meta, xp, level }, levelsGained: gained };
}

export function todayStr(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function boostActive(meta: SaveData): boolean {
  return Date.now() < meta.boostUntil;
}
