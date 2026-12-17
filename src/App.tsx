import { useEffect, useRef, useState } from 'react';
import type {
  ClientState,
  PanelId,
  RunState,
  SaveData,
  TableRun,
} from './game/types';
import {
  BARISTA_HOME,
  CUSTOMERS,
  DAILY_REWARDS,
  DAY_DURATION,
  EARLY_UNLOCK_BEANS,
  RECIPE_BY_ID,
  SHOP_ITEMS,
  STORE_PACKS,
  TABLE_POS,
  fmtCoins,
  patienceMult,
  tipMult,
  totalTables,
  unlockedRecipes,
} from './game/data';
import { addXp, boostActive, loadSave, persistSave, resetSave, todayStr } from './game/save';
import { sfx } from './game/audio';
import CafeScene from './components/CafeScene';
import HUD from './components/HUD';
import BrewModal from './components/BrewModal';
import TitleScreen from './components/TitleScreen';
import ShopPanel from './components/ShopPanel';
import CustomizePanel from './components/CustomizePanel';
import { DayEndPanel, LeaderboardPanel, MenuPanel, RecipesPanel } from './components/InfoPanels';
import DailyPanel from './components/DailyPanel';

type SoundName =
  | 'click' | 'pop' | 'bell' | 'coin' | 'perfect' | 'good' | 'mediocre'
  | 'angry' | 'steam' | 'clean' | 'error' | 'levelUp' | 'dayEnd';

interface Ev {
  sounds: SoundName[];
  vibrates: number[];
}

let nextFxId = 1;
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const NAMES: Record<string, string[]> = {
  student: ['Alex', 'Sam', 'Jo', 'Tobi'],
  reader: ['Elena', 'Noah', 'Priya', 'Ben'],
  business: ['Ada', 'Mr. Park', 'Chris', 'Lena'],
  hipster: ['River', 'Jules', 'Bea', 'Neo'],
  elder: ['Gran Rose', 'Mr. Ito', 'Aunt May'],
};

function emptyTable(id: number): TableRun {
  return { id, status: 'free', orderStatus: 'none', customer: null, quality: 0, phaseT: 0, phaseDur: 0, eatT: 0, cleanT: 0, readyAge: 0, cleanAge: 0 };
}

function makeRun(day: number, meta: SaveData): RunState {
  return {
    day,
    startLevel: meta.level,
    timeLeft: DAY_DURATION,
    duration: DAY_DURATION,
    spawnIn: 1.1,
    spawned: 0,
    quota: Math.min(9 + day * 2, 16),
    hearts: 3,
    combo: 0,
    comboTimer: 0,
    served: 0,
    attempted: 0,
    revenue: 0,
    tips: 0,
    perfects: 0,
    tables: Array.from({ length: totalTables(meta) }, (_, i) => emptyTable(i)),
    trayTableId: null,
    trayIcon: null,
    barista: { x: BARISTA_HOME.x, y: BARISTA_HOME.y, flip: true, moving: false, wiping: false, task: null },
    floaters: [],
    fx: [],
    over: false,
    failed: false,
    stars: 0,
    dayBonus: 0,
    levelsGained: 0,
  };
}

function addFloater(run: RunState, tableId: number, text: string, kind: import('./game/types').Floater['kind'], dy = 0) {
  const pos = TABLE_POS[tableId];
  run.floaters.push({ id: nextFxId++, x: pos.x, y: pos.y - 24 + dy, text, kind, t: 1.6 });
}

function spawnCustomer(ns: ClientState): boolean {
  const run = ns.run;
  if (!run) return false;
  const free = run.tables.find((t) => t.status === 'free');
  if (!free) return false;
  const rush = run.timeLeft <= 30;
  const weighted = CUSTOMERS.flatMap((c) => {
    const w = c.weight + (c.id === 'business' && rush ? 3 : 0);
    return Array.from({ length: w }, () => c);
  });
  const type = pick(weighted);
  const vip = run.day >= 3 && Math.random() < 0.1;
  const drinks = unlockedRecipes(ns.meta).filter((r) => r.kind === 'drink');
  const pastries = unlockedRecipes(ns.meta).filter((r) => r.kind === 'pastry');
  const drink = pick(drinks.length ? drinks : [RECIPE_BY_ID.espresso]);
  const pastry = pastries.length && Math.random() < 0.35 ? pick(pastries) : null;
  const premium = ns.meta.upgrades.syrups && (drink.id === 'latte' || drink.id === 'iced-latte') && Math.random() < 0.3;
  const patience = rand(type.patienceMin, type.patienceMax) * patienceMult(ns.meta) * (vip ? 0.85 : 1);
  free.status = 'entering';
  free.phaseT = free.phaseDur = 1.15;
  free.orderStatus = 'ordered';
  free.quality = 0;
  free.readyAge = 0;
  free.cleanAge = 0;
  free.customer = {
    typeId: type.id,
    sprite: type.sprite,
    name: vip ? 'VIP Critic' : pick(NAMES[type.id] ?? ['Guest']),
    patience,
    maxPatience: patience,
    drinkId: drink.id,
    pastryId: pastry?.id ?? null,
    premium,
    vip,
  };
  run.spawned += 1;
  run.attempted += 1;
  return true;
}

function completeServe(ns: ClientState, table: TableRun, ev: Ev) {
  const run = ns.run;
  const cust = table.customer;
  if (!run || !cust) return;
  const drink = RECIPE_BY_ID[cust.drinkId];
  const pastry = cust.pastryId ? RECIPE_BY_ID[cust.pastryId] : null;
  const base = drink.price + (pastry?.price ?? 0) + (cust.premium ? 5 : 0);
  const quality = table.quality || 50;
  const qMult = quality >= 85 ? 1.35 : quality >= 65 ? 1.12 : quality >= 45 ? 1 : 0.8;
  if (quality >= 65) {
    run.combo += 1;
    run.comboTimer = 10;
  } else {
    run.combo = 0;
  }
  const comboMult = run.combo >= 2 ? Math.min(run.combo, 4) : 1;
  const patienceRatio = Math.max(0, cust.patience / cust.maxPatience);
  let tip = Math.round(
    base * 0.15 * (0.4 + patienceRatio) * (quality >= 85 ? 2 : quality >= 65 ? 1.2 : 0.6) * comboMult * tipMult(ns.meta) * (boostActive(ns.meta) ? 2 : 1),
  );
  let coins = Math.round(base * qMult) + tip;
  if (cust.vip) {
    coins = Math.round(base * qMult) * 2 + tip * 2;
    tip = tip * 2;
  }
  const beansGain = (quality >= 85 ? 1 : 0) + (cust.vip ? 1 : 0);
  const xpGain = Math.round(10 * qMult) + (quality >= 85 ? 10 : 0);

  ns.meta.coins += coins;
  ns.meta.beans += beansGain;
  ns.meta.lifetimeEarned += coins;
  ns.meta.lifetimeServed += 1;
  const xpRes = addXp(ns.meta, xpGain);
  ns.meta = xpRes.meta;
  run.levelsGained += xpRes.levelsGained;

  run.served += 1;
  run.revenue += coins;
  run.tips += tip;
  if (quality >= 85) run.perfects += 1;

  table.status = 'eating';
  table.eatT = 5;
  table.orderStatus = 'none';
  table.quality = 0;
  if (run.trayTableId === table.id) {
    run.trayTableId = null;
    run.trayIcon = null;
  }

  addFloater(run, table.id, `+${fmtCoins(coins)}`, 'coin');
  if (tip > 0) addFloater(run, table.id, `Tip +${fmtCoins(tip)}`, 'tip', -4);
  if (quality >= 85) addFloater(run, table.id, 'PERFECT! ★', 'perfect', -8);
  if (run.combo >= 2) addFloater(run, table.id, `COMBO x${comboMult}!`, 'perfect', -12);
  if (xpRes.levelsGained > 0) addFloater(run, table.id, `LEVEL UP! Lv${ns.meta.level}`, 'xp', -16);
  for (let i = 0; i < 3; i++) {
    run.fx.push({ id: nextFxId++, x: TABLE_POS[table.id].x, y: TABLE_POS[table.id].y - 16, t: 1.4 });
  }
  ev.sounds.push('coin');
  if (quality >= 85) {
    ev.sounds.push('perfect');
    ev.vibrates.push(25, 40, 25);
  } else {
    ev.sounds.push('good');
    ev.vibrates.push(18);
  }
}

function endDay(ns: ClientState, failed: boolean, ev: Ev) {
  const run = ns.run;
  if (!run || run.over) return;
  run.over = true;
  run.failed = failed;
  const ratio = run.attempted > 0 ? run.served / run.attempted : 0;
  run.stars = failed ? 0 : ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : ratio >= 0.3 ? 1 : 0;
  run.dayBonus = failed ? 0 : run.stars * 50;
  if (run.dayBonus > 0) {
    ns.meta.coins += run.dayBonus;
    ns.meta.lifetimeEarned += run.dayBonus;
    run.revenue += run.dayBonus;
  }
  ns.meta.bestServedDay = Math.max(ns.meta.bestServedDay, run.served);
  run.barista.task = null;
  run.barista.moving = false;
  run.barista.wiping = false;
  ns.panel = 'dayEnd';
  ev.sounds.push(failed ? 'angry' : 'dayEnd');
  ev.vibrates.push(40, 60, 40);
}

function enqueue(ns: ClientState, kind: 'serve' | 'clean', tableId: number): boolean {
  const run = ns.run;
  if (!run || run.barista.task) return false;
  run.barista.task = { kind, tableId };
  run.barista.moving = true;
  run.barista.wiping = false;
  return true;
}

function advanceRun(ns: ClientState, dt: number, ev: Ev) {
  const run = ns.run;
  if (!run || run.over) return;
  run.timeLeft -= dt;
  const rush = run.timeLeft <= 30 && run.timeLeft > 0;

  // spawning
  run.spawnIn -= dt;
  if (run.spawnIn <= 0 && run.timeLeft > 10 && run.spawned < run.quota) {
    if (spawnCustomer(ns)) {
      run.spawnIn = rush ? rand(2.2, 4.2) : rand(4.5, 8);
    } else {
      run.spawnIn = 1.2;
    }
  }

  // table/customer simulation
  for (const table of run.tables) {
    const cust = table.customer;
    if (table.status === 'entering') {
      table.phaseT -= dt;
      if (table.phaseT <= 0) {
        table.phaseT = 0;
        table.status = 'waiting';
      }
    } else if (table.status === 'leaving') {
      table.phaseT -= dt;
      if (table.phaseT <= 0) {
        table.phaseT = 0;
        table.status = 'dirty';
        table.customer = null;
        table.cleanAge = 0;
        addFloater(run, table.id, 'Table to clean 🧽', 'info');
      }
    } else if (table.status === 'waiting' && cust) {
      const rate = table.orderStatus === 'ready' ? 0.55 : 1;
      cust.patience -= dt * rate;
      if (cust.patience <= 0) {
        table.status = 'dirty';
        table.orderStatus = 'none';
        table.customer = null;
        table.cleanAge = 0;
        if (run.trayTableId === table.id) {
          run.trayTableId = null;
          run.trayIcon = null;
        }
        if (run.barista.task?.kind === 'serve' && run.barista.task.tableId === table.id) {
          run.barista.task = null;
          run.barista.moving = false;
        }
        run.hearts -= 1;
        run.combo = 0;
        addFloater(run, table.id, 'Too slow! 💔', 'angry');
        ev.sounds.push('angry');
        ev.vibrates.push(70);
        if (run.hearts <= 0) {
          endDay(ns, true, ev);
          return;
        }
        continue;
      }
      if (ns.meta.upgrades.helper && table.orderStatus === 'ready') {
        table.readyAge += dt;
        if (table.readyAge > 1.2 && !run.barista.task) enqueue(ns, 'serve', table.id);
      }
    } else if (table.status === 'eating') {
      table.eatT -= dt;
      if (table.eatT <= 0) {
        table.status = 'leaving';
        table.phaseT = table.phaseDur = 0.95;
        table.eatT = 0;
      }
    } else if (table.status === 'dirty') {
      const beingCleaned = run.barista.task?.kind === 'clean' && run.barista.task.tableId === table.id && run.barista.wiping;
      if (ns.meta.upgrades.helper && !beingCleaned) {
        table.cleanAge += dt;
        if (table.cleanAge > 2 && !run.barista.task) enqueue(ns, 'clean', table.id);
      }
    }
  }

  if (run.combo > 0) {
    run.comboTimer -= dt;
    if (run.comboTimer <= 0) run.combo = 0;
  }

  // barista movement / tasks
  const b = run.barista;
  if (b.task) {
    const table = run.tables[b.task.tableId];
    const pos = TABLE_POS[b.task.tableId];
    const tx = pos.x - 8;
    const ty = pos.y + 2;
    if (b.wiping) {
      table.cleanT += dt;
      if (table.cleanT >= 1.1) {
        table.cleanT = 0;
        table.cleanAge = 0;
        if (table.status === 'dirty') {
          table.status = 'free';
          const xpRes = addXp(ns.meta, 5);
          ns.meta = xpRes.meta;
          run.levelsGained += xpRes.levelsGained;
          addFloater(run, table.id, '+5 XP · Clean!', 'xp');
        }
        b.task = null;
        b.wiping = false;
        b.moving = false;
        ev.sounds.push('clean');
      }
    } else {
      const dxPx = (tx - b.x) * 12.8;
      const dyPx = (ty - b.y) * 7.2;
      const dist = Math.hypot(dxPx, dyPx);
      const step = 300 * dt;
      b.flip = tx < b.x;
      if (dist <= Math.max(step * 0.7, 6)) {
        b.x = tx;
        b.y = ty;
        b.moving = false;
        if (b.task.kind === 'serve') {
          if (table.status === 'waiting' && table.orderStatus === 'ready') completeServe(ns, table, ev);
          b.task = null;
        } else {
          b.wiping = true;
          ev.sounds.push('pop');
        }
      } else {
        b.x += (dxPx / dist) * step / 12.8;
        b.y += (dyPx / dist) * step / 7.2;
        b.moving = true;
      }
    }
  }

  // floaters / fx lifetimes
  run.floaters = run.floaters.filter((f) => (f.t -= dt) > 0);
  run.fx = run.fx.filter((f) => (f.t -= dt) > 0);

  if (run.timeLeft <= 0) {
    run.timeLeft = 0;
    endDay(ns, false, ev);
  }
}

function currentTier(meta: SaveData, itemId: string): number {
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

function deriveHint(state: ClientState): string {
  const run = state.run;
  if (!run || state.screen === 'title') return 'Welcome to Barista Dream — tap START GAME!';
  if (run.over) return 'Day complete!';
  if (run.trayTableId !== null) return 'Tap the glowing table to SERVE your tray!';
  if (run.tables.some((t) => t.status === 'waiting' && t.orderStatus === 'ordered')) {
    return 'Tap a customer — or the espresso machine — to BREW!';
  }
  if (run.barista.task?.kind === 'clean') return 'Wiping the table… spotless soon!';
  if (run.tables.some((t) => t.status === 'dirty')) return 'Tap a dirty table to clean it 🧽';
  if (run.timeLeft < 12) return 'Last orders — finish the day strong! ☕';
  if (run.tables.some((t) => t.status === 'entering')) return 'A guest is arriving — get ready to brew!';
  if (run.tables.some((t) => t.status === 'eating')) return 'Customers are enjoying… more guests soon!';
  return 'Waiting for guests… Day ' + run.day + ' is open!';
}

export default function App() {
  const [state, setState] = useState<ClientState>(() => ({
    meta: loadSave(),
    screen: 'title',
    panel: null,
    run: null,
    brewingTableId: null,
    toast: null,
    toastId: 0,
  }));
  const [scale, setScale] = useState(1);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef(state);
  const persistedRef = useRef('');

  const update = (ns: ClientState) => {
    stateRef.current = ns;
    setState(ns);
    const j = JSON.stringify(ns.meta);
    if (j !== persistedRef.current) {
      persistedRef.current = j;
      persistSave(ns.meta);
    }
  };

  const playEv = (ev: Ev) => {
    const s = stateRef.current;
    if (s.meta.settings.sfx) {
      for (const name of ev.sounds) {
        try { sfx[name](); } catch { /* audio unavailable */ }
      }
    }
    if (s.meta.settings.vibrate) {
      for (const p of ev.vibrates) {
        try { navigator.vibrate?.(p); } catch { /* unsupported */ }
      }
    }
  };

  const toast = (msg: string) => {
    update({ ...stateRef.current, toast: msg, toastId: Date.now() + Math.random() });
  };

  /** Clone, mutate, publish. fn may return a toast message. */
  const mutate = (fn: (ns: ClientState, ev: Ev) => string | void) => {
    const ns = clone(stateRef.current);
    const ev: Ev = { sounds: [], vibrates: [] };
    const msg = fn(ns, ev);
    update(ns);
    playEv(ev);
    if (msg) toast(msg);
  };

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const compute = () => setScale(Math.min(el.clientWidth / 1280, el.clientHeight / 720));
    compute();
    const ro = new ResizeObserver(compute);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    sfx.setSfx(state.meta.settings.sfx);
    sfx.setMusic(state.meta.settings.music);
  }, [state.meta.settings.sfx, state.meta.settings.music]);

  useEffect(() => {
    if (!state.toast) return;
    const id = state.toastId;
    const t = window.setTimeout(() => {
      if (stateRef.current.toastId === id) update({ ...stateRef.current, toast: null });
    }, 2700);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.toastId]);

  // simulation tick (100ms; timer-based so it also runs where rAF stalls)
  useEffect(() => {
    const id = window.setInterval(() => {
      const s = stateRef.current;
      if (s.screen !== 'cafe' || !s.run || s.run.over || s.panel !== null) return;
      const ns = clone(s);
      const ev: Ev = { sounds: [], vibrates: [] };
      advanceRun(ns, 0.1, ev);
      update(ns);
      playEv(ev);
    }, 100);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ------------------------------- actions ------------------------------- */

  const openPanel = (p: Exclude<PanelId, 'brew' | 'dayEnd'>) => {
    mutate((ns, ev) => {
      ns.panel = p;
      ev.sounds.push('click');
    });
  };

  const closePanel = () => {
    mutate((ns, ev) => {
      ns.panel = null;
      ns.brewingTableId = null;
      ev.sounds.push('click');
    });
  };

  const startGame = () => {
    sfx.unlock();
    mutate((ns, ev) => {
      ns.screen = 'cafe';
      ns.panel = null;
      ns.brewingTableId = null;
      ns.run = makeRun(ns.meta.day, ns.meta);
      ev.sounds.push('bell');
      return `Day ${ns.meta.day} at the café — good morning, ${ns.meta.customize.name}!`;
    });
  };

  const chooseBarista = (base: SaveData['customize']['base'], name: string) => {
    sfx.unlock();
    mutate((ns, ev) => {
      ns.meta.customize = { ...ns.meta.customize, base, name };
      ns.meta.chosen = true;
      ns.screen = 'cafe';
      ns.panel = null;
      ns.run = makeRun(ns.meta.day, ns.meta);
      ev.sounds.push('perfect');
      return `Welcome to your café, Barista ${name}!`;
    });
  };

  const quitToTitle = () => {
    mutate((ns, ev) => {
      ns.screen = 'title';
      ns.panel = null;
      ns.run = null;
      ns.brewingTableId = null;
      ev.sounds.push('click');
    });
  };

  const nextDay = () => {
    mutate((ns, ev) => {
      if (ns.run && !ns.run.failed) ns.meta.day += 1;
      ns.run = makeRun(ns.meta.day, ns.meta);
      ns.panel = null;
      ns.brewingTableId = null;
      ev.sounds.push('bell');
      return `Day ${ns.meta.day} — doors open at 08:30!`;
    });
  };

  const replayDay = () => {
    mutate((ns, ev) => {
      ns.run = makeRun(ns.meta.day, ns.meta);
      ns.panel = null;
      ns.brewingTableId = null;
      ev.sounds.push('pop');
      return `Replaying Day ${ns.meta.day} — go for 3 stars!`;
    });
  };

  const tapTable = (id: number) => {
    mutate((ns, ev) => {
      const run = ns.run;
      if (!run || run.over) return;
      const table = run.tables[id];
      if (!table) return;
      if (table.status === 'entering') return 'Just taking a seat…';
      if (table.status === 'leaving') return 'They are heading out — table needs a wipe soon.';
      if (table.status === 'waiting') {
        if (table.orderStatus === 'ready') {
          if (enqueue(ns, 'serve', id)) {
            ev.sounds.push('pop');
            return 'On it — serving now!';
          }
          ev.sounds.push('error');
          return 'Your barista is busy for a moment…';
        }
        if (run.trayTableId !== null) {
          ev.sounds.push('error');
          return 'Serve the tray first — tap the glowing table!';
        }
        ns.panel = 'brew';
        ns.brewingTableId = id;
        ev.sounds.push('bell');
        return;
      }
      if (table.status === 'dirty') {
        if (enqueue(ns, 'clean', id)) {
          ev.sounds.push('pop');
          return 'Bus table, wipe, shine…';
        }
        ev.sounds.push('error');
        return 'Your barista is busy for a moment…';
      }
      if (table.status === 'eating') return 'Enjoying every sip…';
      return 'A clean table — waiting for the next guest.';
    });
  };

  const tapCounter = () => {
    mutate((ns, ev) => {
      const run = ns.run;
      if (!run || run.over) return;
      if (run.trayTableId !== null) {
        ev.sounds.push('error');
        return 'Tray full — tap the glowing table to serve!';
      }
      const next = run.tables.find((t) => t.status === 'waiting' && t.orderStatus === 'ordered');
      if (next) {
        ns.panel = 'brew';
        ns.brewingTableId = next.id;
        ev.sounds.push('bell');
        return;
      }
      ev.sounds.push('pop');
      return 'No orders yet — guests are on their way!';
    });
  };

  const brewDone = (quality: number) => {
    mutate((ns, ev) => {
      const run = ns.run;
      const id = ns.brewingTableId;
      if (!run || id === null) return;
      const table = run.tables[id];
      if (!table?.customer) return;
      table.orderStatus = 'ready';
      table.quality = quality;
      table.readyAge = 0;
      run.trayTableId = id;
      run.trayIcon = RECIPE_BY_ID[table.customer.drinkId].icon;
      ns.panel = null;
      ns.brewingTableId = null;
      addFloater(run, id, quality >= 85 ? 'PERFECT BREW! ★' : quality >= 62 ? 'Good brew!' : 'Brewed!', quality >= 85 ? 'perfect' : 'info');
      ev.sounds.push('steam');
      if (quality >= 85) {
        ev.sounds.push('perfect');
        ev.vibrates.push(25, 40, 25);
      } else {
        ev.sounds.push('good');
      }
      return 'Now tap the glowing table to serve it!';
    });
  };

  const brewCancel = () => {
    mutate((ns, ev) => {
      ns.panel = null;
      ns.brewingTableId = null;
      ev.sounds.push('click');
    });
  };

  const grant = (ns: ClientState, r: { coins?: number; beans?: number; boostMin?: number }, ev: Ev, sound: SoundName = 'coin') => {
    if (r.coins) ns.meta.coins += r.coins;
    if (r.beans) ns.meta.beans += r.beans;
    if (r.boostMin) ns.meta.boostUntil = Math.max(ns.meta.boostUntil, Date.now()) + r.boostMin * 60000;
    if (r.coins || r.beans) ev.sounds.push(sound);
    ev.vibrates.push(18);
  };

  const claimDaily = () => {
    mutate((ns, ev) => {
      const today = todayStr();
      if (ns.meta.daily.lastClaimDate === today) {
        ev.sounds.push('error');
        return 'Already claimed today — come back tomorrow!';
      }
      const reward = DAILY_REWARDS[ns.meta.daily.streak];
      grant(ns, reward, ev);
      ns.meta.daily.lastClaimDate = today;
      ns.meta.daily.streak = (ns.meta.daily.streak + 1) % 7;
      ev.sounds.push('perfect');
      return `Daily reward: ${reward.label}!`;
    });
  };

  const spinResult = (prize: { label: string; coins?: number; beans?: number; boostMin?: number }) => {
    mutate((ns, ev) => {
      ns.meta.daily.spinDate = todayStr();
      grant(ns, prize, ev);
      ev.sounds.push(prize.coins || prize.beans ? 'perfect' : 'good');
      return `Coffee Spin: ${prize.label}!`;
    });
  };

  const adComplete = (kind: 'coins' | 'beans' | 'boost' | 'spin') => {
    if (kind === 'spin') return; // spin ads are consumed inside DailyPanel
    mutate((ns, ev) => {
      const today = todayStr();
      if (ns.meta.daily.adDate !== today) {
        ns.meta.daily = { ...ns.meta.daily, adDate: today, adCoins: 0, adBeans: 0, adBoost: 0 };
      }
      if (kind === 'coins') {
        ns.meta.daily.adCoins += 1;
        grant(ns, { coins: 200 }, ev);
        return 'Reward: +200 Coins!';
      }
      if (kind === 'beans') {
        ns.meta.daily.adBeans += 1;
        grant(ns, { beans: 5 }, ev);
        return 'Reward: +5 Roasted Beans!';
      }
      ns.meta.daily.adBoost += 1;
      grant(ns, { boostMin: 10 }, ev);
      return 'Double Tip Booster active for 10 minutes!';
    });
  };

  const storeBuy = (packId: string) => {
    const pack = STORE_PACKS.find((p) => p.id === packId);
    if (!pack) return;
    mutate((ns, ev) => {
      grant(ns, { coins: 'coins' in pack ? (pack.coins as number) : 0, beans: 'beans' in pack ? (pack.beans as number) : 0 }, ev);
      ev.sounds.push('perfect');
      return `Demo purchase complete: ${pack.amount} added!`;
    });
  };

  const buyShop = (itemId: string) => {
    mutate((ns, ev) => {
      const item = SHOP_ITEMS.find((i) => i.id === itemId);
      if (!item) return;
      const owned = currentTier(ns.meta, itemId);
      const costIdx = itemId === 'extra-table' || item.maxTier === 1 ? owned : owned - 1;
      const cost = item.costs[Math.max(0, costIdx)];
      if (cost === undefined || owned >= item.maxTier) return `${item.name} is already maxed out.`;
      if (ns.meta.coins < cost) {
        ev.sounds.push('error');
        return `Not enough coins for ${item.name} — serve more guests!`;
      }
      ns.meta.coins -= cost;
      ns.meta.totalSpent += cost;
      const u = ns.meta.upgrades;
      switch (itemId) {
        case 'coffee-table': u.tableTier = Math.min(3, u.tableTier + 1); break;
        case 'extra-table':
          u.extraTables = Math.min(3, u.extraTables + 1);
          if (ns.run) {
            while (ns.run.tables.length < totalTables(ns.meta)) ns.run.tables.push(emptyTable(ns.run.tables.length));
          }
          break;
        case 'armchairs': u.armchairs = true; break;
        case 'grinder': u.grinderTier = 2; break;
        case 'espresso-machine': u.machineTier = Math.min(3, u.machineTier + 1); break;
        case 'pitcher-kit': u.pitcher = true; break;
        case 'syrups': u.syrups = true; break;
        case 'helper': u.helper = true; break;
      }
      ev.sounds.push('coin', 'perfect');
      ev.vibrates.push(25, 40, 25);
      return `${item.name} upgraded! The café feels new.`;
    });
  };

  const buyRecipe = (recipeId: string) => {
    mutate((ns, ev) => {
      const recipe = RECIPE_BY_ID[recipeId];
      const beans = EARLY_UNLOCK_BEANS[recipeId];
      if (!recipe || !beans) return;
      if (ns.meta.unlockedEarly.includes(recipeId)) return `${recipe.name} is already unlocked.`;
      if (ns.meta.beans < beans) {
        ev.sounds.push('error');
        return `Need ${beans} beans to unlock ${recipe.name} early.`;
      }
      ns.meta.beans -= beans;
      ns.meta.unlockedEarly = [...ns.meta.unlockedEarly, recipeId];
      ev.sounds.push('coin', 'perfect');
      return `${recipe.name} unlocked early!`;
    });
  };

  const saveCustomize = (c: SaveData['customize']) => {
    mutate((ns, ev) => {
      ns.meta.customize = c;
      ns.meta.chosen = true;
      ns.panel = null;
      ev.sounds.push('perfect');
      ev.vibrates.push(20, 30, 20);
      return `${c.name} is looking sharp!`;
    });
  };

  const toggleSetting = (key: 'music' | 'sfx' | 'vibrate', value: boolean) => {
    mutate((ns) => {
      ns.meta.settings = { ...ns.meta.settings, [key]: value };
    });
    if (key === 'music') sfx.setMusic(value);
    if (key === 'sfx') sfx.setSfx(value);
    toast(`${key === 'music' ? 'Music' : key === 'sfx' ? 'Sound FX' : 'Vibration'} ${value ? 'ON' : 'OFF'}`);
  };

  const doResetSave = () => {
    const meta = resetSave();
    persistedRef.current = JSON.stringify(meta);
    update({ meta, screen: 'title', panel: null, run: null, brewingTableId: null, toast: null, toastId: 0 });
    toast('Save erased — fresh start!');
  };

  /* ------------------------------ debug hook ------------------------------ */
  // Browser self-play harness: window.__barista.{getState,startDay,spawn,
  // brewPerfect,serve,clean,endDay,addCoins,setPanel}
  useEffect(() => {
    const w = window as unknown as Record<string, unknown>;
    w.__barista = {
      getState: () => stateRef.current,
      startDay: () => startGame(),
      spawn: () =>
        mutate((ns) => {
          if (ns.run) spawnCustomer(ns);
          return 'Spawned a customer';
        }),
      brewPerfect: () =>
        mutate((ns) => {
          const run = ns.run;
          if (!run) return 'No run — call startDay() first';
          let t = run.tables.find((x) => x.status === 'waiting' && x.orderStatus === 'ordered');
          if (ns.brewingTableId !== null) t = run.tables[ns.brewingTableId];
          if (!t?.customer) return 'No ordered table to brew';
          t.orderStatus = 'ready';
          t.quality = 97;
          run.trayTableId = t.id;
          run.trayIcon = RECIPE_BY_ID[t.customer.drinkId].icon;
          ns.panel = null;
          ns.brewingTableId = null;
          return `Brewed perfect ${t.customer.drinkId} for Table ${t.id + 1}`;
        }),
      serve: (i?: number) =>
        mutate((ns) => {
          const run = ns.run;
          if (!run) return 'No run';
          const t =
            i !== undefined
              ? run.tables[i]
              : run.tables.find((x) => x.status === 'waiting' && x.orderStatus === 'ready');
          if (!t || t.orderStatus !== 'ready') return 'No ready table to serve';
          const pos = TABLE_POS[t.id];
          run.barista.x = pos.x - 8;
          run.barista.y = pos.y + 2;
          run.barista.task = { kind: 'serve', tableId: t.id };
          run.barista.moving = true;
          ns.panel = null;
          return `Serving Table ${t.id + 1}`;
        }),
      clean: (i?: number) =>
        mutate((ns) => {
          const run = ns.run;
          if (!run) return 'No run';
          const t = i !== undefined ? run.tables[i] : run.tables.find((x) => x.status === 'dirty');
          if (!t || t.status !== 'dirty') return 'No dirty table';
          const pos = TABLE_POS[t.id];
          run.barista.x = pos.x - 8;
          run.barista.y = pos.y + 2;
          run.barista.task = { kind: 'clean', tableId: t.id };
          run.barista.moving = true;
          run.barista.wiping = true;
          ns.panel = null;
          return `Cleaning Table ${t.id + 1}`;
        }),
      endDay: () =>
        mutate((ns, ev) => {
          if (ns.run && !ns.run.over) endDay(ns, false, ev);
          return 'Day ended';
        }),
      addCoins: (n: number) =>
        mutate((ns) => {
          ns.meta.coins += n;
          return `+${n} coins (debug)`;
        }),
      setPatience: (i: number, v: number) =>
        mutate((ns) => {
          const t = ns.run?.tables[i];
          if (t?.customer) t.customer.patience = v;
          return `Patience table ${i + 1} -> ${v} (debug)`;
        }),
      setPanel: (p: PanelId) =>
        mutate((ns) => {
          ns.panel = p;
          return `Panel: ${p}`;
        }),
    };
  });

  const { meta, screen, panel, run } = state;
  const brewingTable = run && state.brewingTableId !== null ? run.tables[state.brewingTableId] : null;
  const brewCust = brewingTable?.customer;

  return (
    <div className="game-root" onPointerDown={() => sfx.unlock()}>
      <div className="game-frame" ref={frameRef}>
        <div className="stage" style={{ transform: `scale(${scale})` }}>
          {screen === 'title' ? (
            <TitleScreen meta={meta} onStart={startGame} onChoose={chooseBarista} onOpenPanel={openPanel} />
          ) : (
            run && (
              <>
                <CafeScene meta={meta} run={run} onTableTap={tapTable} onCounterTap={tapCounter} />
                <HUD meta={meta} run={run} hint={deriveHint(state)} onOpenPanel={openPanel} />
              </>
            )
          )}

          {panel === 'menu' && (
            <MenuPanel
              meta={meta}
              fromTitle={screen === 'title'}
              onClose={closePanel}
              onOpenPanel={(p) => mutate((ns) => { ns.panel = p; })}
              onQuitTitle={quitToTitle}
              onResetSave={doResetSave}
              onToggleSetting={toggleSetting}
            />
          )}
          {panel === 'shop' && <ShopPanel meta={meta} onClose={closePanel} onBuy={buyShop} onBuyRecipe={buyRecipe} />}
          {panel === 'customize' && <CustomizePanel meta={meta} onClose={closePanel} onSave={saveCustomize} />}
          {panel === 'recipes' && <RecipesPanel meta={meta} onClose={closePanel} onBuyRecipe={buyRecipe} />}
          {panel === 'daily' && (
            <DailyPanel
              meta={meta}
              onClose={closePanel}
              onClaimDaily={claimDaily}
              onSpinResult={spinResult}
              onAdComplete={adComplete}
              onStoreBuy={storeBuy}
            />
          )}
          {panel === 'leaderboard' && <LeaderboardPanel meta={meta} onClose={closePanel} />}
          {panel === 'brew' && brewingTable && brewCust && (
            <BrewModal
              meta={meta}
              order={{
                drink: RECIPE_BY_ID[brewCust.drinkId],
                pastry: brewCust.pastryId ? RECIPE_BY_ID[brewCust.pastryId] : null,
                premium: brewCust.premium,
              }}
              tableId={brewingTable.id}
              customerSprite={brewCust.sprite}
              customerName={brewCust.name}
              onDone={brewDone}
              onClose={brewCancel}
            />
          )}
          {panel === 'dayEnd' && run && (
            <DayEndPanel meta={meta} run={run} onNext={nextDay} onReplay={replayDay} onTitle={quitToTitle} />
          )}

          {state.toast && (
            <div key={state.toastId} className="toast">
              {state.toast}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
