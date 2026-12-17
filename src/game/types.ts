export type BaristaBase = 'mia' | 'leo';
export type HairStyle = 'messy' | 'bun' | 'curly' | 'braids' | 'beanie' | 'crop';
export type FaceKind = 'smile' | 'happy' | 'wink';
export type Accessory = 'none' | 'glasses' | 'cap' | 'headband' | 'pin' | 'watch' | 'mustache';
export type BrewStepKind = 'grind' | 'extract' | 'pour' | 'grab';

export interface Customize {
  base: BaristaBase;
  name: string;
  hairStyle: HairStyle;
  hairColor: string; // hex
  apron: string; // apron id
  shirt: string; // hex
  face: FaceKind;
  accessory: Accessory;
}

export interface Settings {
  music: boolean;
  sfx: boolean;
  vibrate: boolean;
}

export interface Upgrades {
  tableTier: number; // 1..3
  extraTables: number; // 0..3 (total tables = 2 + extra)
  armchairs: boolean;
  grinderTier: number; // 1..2
  machineTier: number; // 1..3
  pitcher: boolean;
  syrups: boolean;
  helper: boolean;
}

export interface DailyState {
  lastClaimDate: string | null;
  streak: number; // claimed count in current 7-day cycle (0..6 = next index)
  spinDate: string | null;
  adDate: string | null;
  adCoins: number;
  adBeans: number;
  adBoost: number;
}

export interface SaveData {
  v: 1;
  chosen: boolean;
  coins: number;
  beans: number;
  xp: number; // xp into current level
  level: number;
  day: number;
  lifetimeEarned: number;
  lifetimeServed: number;
  bestServedDay: number;
  totalSpent: number;
  upgrades: Upgrades;
  customize: Customize;
  settings: Settings;
  unlockedEarly: string[]; // recipe ids bought with beans ahead of level
  daily: DailyState;
  boostUntil: number; // epoch ms, double-tip boost
}

export interface Recipe {
  id: string;
  name: string;
  kind: 'drink' | 'pastry';
  price: number;
  unlockLevel: number;
  icon: string; // extracted asset file name (without extension)
  steps: BrewStepKind[];
  blurb: string;
}

export interface CustomerType {
  id: string;
  name: string;
  sprite: string; // extracted asset base name
  patienceMin: number;
  patienceMax: number;
  weight: number;
  trait: string;
}

export type TableStatus = 'free' | 'entering' | 'waiting' | 'eating' | 'leaving' | 'dirty';
export type OrderStatus = 'none' | 'ordered' | 'ready';

export interface CustomerRun {
  typeId: string;
  sprite: string;
  name: string;
  patience: number;
  maxPatience: number;
  drinkId: string;
  pastryId: string | null;
  premium: boolean;
  vip: boolean;
}

export interface TableRun {
  id: number;
  status: TableStatus;
  orderStatus: OrderStatus;
  customer: CustomerRun | null;
  quality: number;
  phaseT: number; // remaining seconds in entering/leaving phase
  phaseDur: number;
  eatT: number;
  cleanT: number; // wipe progress seconds while cleaning
  readyAge: number;
  cleanAge: number;
}

export interface Floater {
  id: number;
  x: number; // % of stage
  y: number;
  text: string;
  kind: 'coin' | 'tip' | 'perfect' | 'angry' | 'info' | 'xp';
  t: number; // seconds remaining
}

export interface FxHeart {
  id: number;
  x: number;
  y: number;
  t: number;
}

export type BaristaTaskKind = 'serve' | 'clean';
export interface BaristaTask {
  kind: BaristaTaskKind;
  tableId: number;
}

export interface BaristaRun {
  x: number; // % of stage (anchor: feet centre)
  y: number;
  flip: boolean;
  moving: boolean;
  wiping: boolean;
  task: BaristaTask | null;
}

export interface RunState {
  day: number;
  startLevel: number;
  timeLeft: number;
  duration: number;
  spawnIn: number;
  spawned: number;
  quota: number;
  hearts: number;
  combo: number;
  comboTimer: number;
  served: number;
  attempted: number;
  revenue: number;
  tips: number;
  perfects: number;
  tables: TableRun[];
  trayTableId: number | null;
  trayIcon: string | null;
  barista: BaristaRun;
  floaters: Floater[];
  fx: FxHeart[];
  over: boolean;
  failed: boolean;
  stars: number;
  dayBonus: number;
  levelsGained: number;
}

export type Screen = 'title' | 'cafe';
export type PanelId =
  | 'menu'
  | 'shop'
  | 'customize'
  | 'recipes'
  | 'daily'
  | 'leaderboard'
  | 'brew'
  | 'dayEnd'
  | null;

export interface ClientState {
  meta: SaveData;
  screen: Screen;
  panel: PanelId;
  run: RunState | null;
  brewingTableId: number | null;
  toast: string | null;
  toastId: number;
}
