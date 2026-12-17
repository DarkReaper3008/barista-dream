import type {
  CustomerType,
  Recipe,
  SaveData,
} from './types';

export const DAY_DURATION = 90; // seconds
export const DAY_START_MINUTES = 8 * 60 + 30; // 08:30
export const RUSH_REMAINING = 30;

/** Table anchor centres (% of stage). x = centre, y = bottom of table. */
export const TABLE_POS = [
  { x: 15, y: 64 },
  { x: 33, y: 73 },
  { x: 50, y: 62 },
  { x: 64, y: 73 },
  { x: 24, y: 44 },
];
export const BARISTA_HOME = { x: 75.5, y: 64 };

export const RECIPES: Recipe[] = [
  { id: 'espresso', name: 'Espresso', kind: 'drink', price: 12, unlockLevel: 1, icon: 'drink-espresso', steps: ['grind', 'extract'], blurb: 'Short, bold, classic. The house foundation.' },
  { id: 'latte', name: 'Latte', kind: 'drink', price: 18, unlockLevel: 2, icon: 'drink-latte', steps: ['grind', 'extract', 'pour'], blurb: 'Silky steamed milk over a double shot.' },
  { id: 'iced-coffee', name: 'Iced Coffee', kind: 'drink', price: 16, unlockLevel: 3, icon: 'drink-iced-coffee', steps: ['extract', 'pour'], blurb: 'Cold, crisp and poured over ice.' },
  { id: 'matcha', name: 'Matcha Latte', kind: 'drink', price: 20, unlockLevel: 4, icon: 'drink-matcha', steps: ['extract', 'pour'], blurb: 'Ceremonial green tea, whisked smooth.' },
  { id: 'iced-latte', name: 'Iced Latte', kind: 'drink', price: 19, unlockLevel: 5, icon: 'drink-iced-latte', steps: ['grind', 'extract', 'pour'], blurb: 'Chilled milk, espresso float, tall glass.' },
  { id: 'croissant', name: 'Croissant', kind: 'pastry', price: 7, unlockLevel: 1, icon: 'pastry-croissant', steps: ['grab'], blurb: 'Flaky, golden, baked at dawn.' },
  { id: 'muffin', name: 'Muffin', kind: 'pastry', price: 8, unlockLevel: 2, icon: 'pastry-muffin', steps: ['grab'], blurb: 'Chocolate-chip, still warm from the oven.' },
  { id: 'cinnamon', name: 'Cinnamon Roll', kind: 'pastry', price: 9, unlockLevel: 3, icon: 'pastry-cinnamon', steps: ['grab'], blurb: 'Iced and spiral-rolled with cinnamon.' },
  { id: 'loaf', name: 'Lemon Loaf', kind: 'pastry', price: 10, unlockLevel: 4, icon: 'pastry-loaf', steps: ['grab'], blurb: 'Bright lemon slice, café favourite.' },
];

export const RECIPE_BY_ID: Record<string, Recipe> = Object.fromEntries(
  RECIPES.map((r) => [r.id, r]),
);

export const EARLY_UNLOCK_BEANS: Record<string, number> = {
  latte: 10,
  muffin: 8,
  'iced-coffee': 15,
  cinnamon: 15,
  matcha: 25,
  loaf: 20,
  'iced-latte': 30,
};

export const CUSTOMERS: CustomerType[] = [
  { id: 'student', name: 'Student', sprite: 'cust-student', patienceMin: 42, patienceMax: 55, weight: 3, trait: 'Long stay, laptop steady' },
  { id: 'reader', name: 'Reader', sprite: 'cust-reader', patienceMin: 35, patienceMax: 48, weight: 3, trait: 'Long stay, steady coffee' },
  { id: 'business', name: 'Office Worker', sprite: 'cust-business', patienceMin: 22, patienceMax: 32, weight: 3, trait: 'Fast timer, tip in a hurry' },
  { id: 'hipster', name: 'Hipster', sprite: 'cust-hipster', patienceMin: 28, patienceMax: 38, weight: 2, trait: 'Chases the perfect pour' },
  { id: 'elder', name: 'Gran', sprite: 'cust-elder', patienceMin: 38, patienceMax: 50, weight: 2, trait: 'Patient, loves pastries' },
];

export const APRONS: { id: string; name: string; hex: string; dark: string; note: string }[] = [
  { id: 'canvas', name: 'Classic Canvas', hex: '#d9c7a7', dark: '#b8a582', note: 'The everyday apron' },
  { id: 'leather', name: 'Leather Artisan', hex: '#9a6335', dark: '#7a4c26', note: '+10% brewing speed' },
  { id: 'striped', name: 'Striped Linen', hex: '#cbb896', dark: '#a8936f', note: 'Breezy café classic' },
  { id: 'denim', name: 'Denim Patch', hex: '#6488ad', dark: '#4c6c8f', note: 'Cool under pressure' },
  { id: 'floral', name: 'Vintage Floral', hex: '#d39a94', dark: '#b57a72', note: 'Sweet and welcoming' },
  { id: 'champion', name: 'Latte Champion', hex: '#6b4423', dark: '#51331a', note: '+3 drink quality' },
];

export const HAIR_COLORS = ['#4a2f1d', '#c9a35f', '#a83a2e', '#232323', '#7fae5a', '#9a5a33'];
export const SHIRT_COLORS = ['#fff6e6', '#f3e9d2', '#dfe9f5', '#f5dfe0', '#e2eed8', '#f7deb8'];

export interface ShopItemDef {
  id: string;
  tab: 'tables' | 'gear' | 'menu' | 'staff';
  name: string;
  icon: string;
  desc: string;
  effect: string;
  maxTier: number;
  costs: number[]; // coins per tier (index = current tier)
}

export const SHOP_ITEMS: ShopItemDef[] = [
  { id: 'coffee-table', tab: 'tables', name: 'Coffee Table', icon: 'table-rect', desc: 'Upgrade every table in the café.', effect: 'T2 +15% patience, +10% tips · T3 +30% patience, +25% tips', maxTier: 3, costs: [450, 1100] },
  { id: 'extra-table', tab: 'tables', name: 'Add a Table', icon: 'table-round', desc: 'Another seat for another customer.', effect: '+1 café table (max 5)', maxTier: 3, costs: [300, 450, 650] },
  { id: 'armchairs', tab: 'tables', name: 'Comfortable Armchairs', icon: 'armchair-brown', desc: 'Sink-in seats by the window.', effect: '+20% customer patience', maxTier: 1, costs: [350] },
  { id: 'grinder', tab: 'gear', name: 'Burr Grinder', icon: 'grinder', desc: 'From hand-crank to high-speed burr.', effect: 'T2: wider grind sweet-spot, +3 quality', maxTier: 2, costs: [400] },
  { id: 'espresso-machine', tab: 'gear', name: 'Espresso Machine', icon: 'espresso-machine', desc: 'Faster extraction, better pressure.', effect: 'T2 +35% brew speed · T3 dual-group, quality floor 60', maxTier: 3, costs: [600, 1100] },
  { id: 'pitcher-kit', tab: 'gear', name: 'Latte Art Pitcher Kit', icon: 'pitcher-pour', desc: 'Precision pitchers for silky pours.', effect: '+15% latte quality, +10% tips on milk drinks', maxTier: 1, costs: [280] },
  { id: 'syrups', tab: 'gear', name: 'Flavor Syrups Station', icon: 'syrups', desc: 'Caramel, hazelnut and vanilla pumps.', effect: 'Unlocks premium syrup drinks (+$5)', maxTier: 1, costs: [500] },
  { id: 'helper', tab: 'staff', name: 'Hire a Helper', icon: 'cust-barista', desc: 'A second pair of hands lengths the rush.', effect: 'Auto-serves ready drinks and auto-cleans tables', maxTier: 1, costs: [1000] },
];

export const DAILY_REWARDS: { label: string; coins?: number; beans?: number; boostMin?: number }[] = [
  { label: '100 Coins', coins: 100 },
  { label: '2 Beans', beans: 2 },
  { label: '250 Coins', coins: 250 },
  { label: '5 Beans', beans: 5 },
  { label: 'Speed Burst · +25% tips next day', boostMin: 24 * 60 },
  { label: '500 Coins', coins: 500 },
  { label: 'Grand Chest · 1000 Coins + 20 Beans', coins: 1000, beans: 20 },
];

export const SPIN_SEGMENTS: { label: string; coins?: number; beans?: number; boostMin?: number }[] = [
  { label: '+500 Coins', coins: 500 },
  { label: '+10 Beans', beans: 10 },
  { label: 'Double Tips', boostMin: 10 },
  { label: '+20 Beans', beans: 20 },
  { label: '+500 Coins', coins: 500 },
  { label: 'Express Brew', boostMin: 5 },
  { label: '+100 Coins', coins: 100 },
  { label: '+5 Beans', beans: 5 },
];

export const STORE_PACKS = [
  { id: 'coins500', tab: 'coins', name: 'Pocket of Coins', icon: 'icon-coins', amount: '500 Coins', price: '₹89', coins: 500 },
  { id: 'coins2700', tab: 'coins', name: "Barista's Coffee Can", icon: 'icon-coin-dollar', amount: '2,500 Coins + Bonus', price: '₹449', coins: 2700 },
  { id: 'beans50', tab: 'beans', name: 'Cup of Beans', icon: 'icon-beans3', amount: '50 Beans', price: '₹179', beans: 50 },
  { id: 'starter', tab: 'bundles', name: 'Barista Starter Pack', icon: 'icon-medal', amount: '1,000 Coins + 100 Beans', price: '₹549', coins: 1000, beans: 100 },
] as const;

export const RIVALS = [
  { name: 'Barista Emma', score: 142800, level: 26 },
  { name: 'CafeMaster Ray', score: 128450, level: 23 },
  { name: 'CoffeeQueen', score: 119200, level: 22 },
  { name: 'EspressoGuru', score: 98600, level: 24 },
  { name: 'Barista Sam', score: 89400, level: 21 },
  { name: 'MochaMagic', score: 84200, level: 19 },
  { name: 'Latte_Art_99', score: 78900, level: 18 },
  { name: 'BeanThereDoneThat', score: 61200, level: 12 },
  { name: 'MorningMia', score: 55300, level: 9 },
];

export function xpForLevel(level: number): number {
  return Math.round(90 * Math.pow(level, 1.35));
}

export function playerScore(meta: SaveData): number {
  return meta.lifetimeServed * 120 + meta.lifetimeEarned;
}

export function totalTables(meta: SaveData): number {
  return Math.min(2 + meta.upgrades.extraTables, TABLE_POS.length);
}

export function patienceMult(meta: SaveData): number {
  let m = 1;
  if (meta.upgrades.tableTier === 2) m *= 1.15;
  if (meta.upgrades.tableTier === 3) m *= 1.3;
  if (meta.upgrades.armchairs) m *= 1.2;
  return m;
}

export function tipMult(meta: SaveData): number {
  let m = 1;
  if (meta.upgrades.tableTier === 2) m *= 1.1;
  if (meta.upgrades.tableTier === 3) m *= 1.25;
  if (meta.upgrades.pitcher) m *= 1.1;
  return m;
}

/** <1 means slower needle = easier/faster brewing feel. */
export function brewSpeedFactor(meta: SaveData): number {
  let f = 1;
  if (meta.upgrades.machineTier === 2) f *= 0.72;
  if (meta.upgrades.machineTier === 3) f *= 0.58;
  if (meta.customize.apron === 'leather') f *= 0.9;
  return f;
}

export function qualityBonus(meta: SaveData, hasPour: boolean): number {
  let b = 0;
  if (meta.upgrades.grinderTier >= 2) b += 3;
  if (meta.upgrades.pitcher && hasPour) b += 5;
  if (meta.customize.apron === 'champion') b += 3;
  return b;
}

export function isRecipeUnlocked(meta: SaveData, recipe: Recipe): boolean {
  return meta.level >= recipe.unlockLevel || meta.unlockedEarly.includes(recipe.id);
}

export function unlockedRecipes(meta: SaveData): Recipe[] {
  return RECIPES.filter((r) => isRecipeUnlocked(meta, r));
}

export function asset(name: string): string {
  return `assets/extracted/${name}.png`;
}

export function fmtCoins(n: number): string {
  return '$' + Math.round(n).toLocaleString('en-US');
}

export function fmtClock(minutesFrom8_30: number): string {
  const total = DAY_START_MINUTES + minutesFrom8_30;
  const h24 = Math.floor(total / 60) % 24;
  const m = Math.floor(total % 60);
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h}:${String(m).padStart(2, '0')} ${suffix}`;
}
