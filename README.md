# Barista Dream — Coffee Table Tycoon

A cozy 2D café time-management game for Android (landscape), built with
**Vite + TypeScript + React + Capacitor 7**. Tap customers to brew, play the
timing mini-games, serve perfect drinks, keep patience and combos alive
through rush hour, and grow your café over 90-second days.

## Gameplay

* **Seat → Brew → Serve → Clean** loop: tap a customer (or the espresso
  machine) to brew their order, tap the glowing table to serve, then bus and
  wipe the table for the next guest.
* **Brewing mini-games**: Grind & Tamp timing bar, Espresso Extraction gauge,
  Latte Art pour (hold & release in the green zone), and Pastry Station
  quick-grab. Perfect brews earn bigger tips, combos (×2–×4), beans and XP.
* **90-second days** starting at 08:30 with a Rush Hour surge in the final
  30 seconds, patience hearts, day-completion stars, levels and unlocks
  (Latte → Iced Coffee → Matcha → Iced Latte, plus pastries).
* **Progression**: coins + beans economy, XP/levels, and a full shop —
  table tiers, extra tables, armchairs, grinder/machine upgrades, pitcher
  kit, syrups station, and a helper who auto-serves and auto-cleans.
* **Local-only extras** (v1 debug build): barista customization (Mia/Leo,
  hair, face, outfit, aprons, accessories), recipe book, 7-day login
  rewards, daily spin wheel, mock watch-ad rewards and a mock currency
  store (no real ads or payments), and a local-mock leaderboard.

## Controls

Touch/mouse only: tap tables, the counter, and mini-game buttons.
Keyboard works for buttons via normal focus navigation. The game is
landscape-locked and scales a fixed 1280×720 stage to any screen.

## Assets

* 51 sprites extracted from the author's AI-generated Barista Dream art
  sheets (furniture, equipment, drinks, pastries, customers, icons) with
  `scripts/extract_assets.py` (Pillow slicing + background keying) —
  outputs in `public/assets/extracted/` with a `manifest.json`.
* Café background, barista character (with layered customization), HUD and
  all panels are hand-built SVG/CSS in the same warm wood-and-cream style.
* All sound is synthesized live with the Web Audio API — no audio files.

## Build (local / CI)

```bash
npm ci            # --no-bin-links is set in .npmrc for sdcard/noexec filesystems
npm run build     # tsc + Vite production build -> dist/
npm run cap:sync  # copy web build into android/
```

On this Android/Termux device, run Vite from a `$HOME` checkout and set
`ESBUILD_BINARY_PATH="$HOME/.local/bin/esbuild"` (sdcard is `noexec` for
native binaries). Scripts invoke binaries via `node ./node_modules/...`
so `.bin` symlinks are never required.

## Android APK (GitHub Actions)

Every push to `main` builds a **debug APK** in
`.github/workflows/build-apk.yml` (Node 22 + Java 21 → web build →
`cap sync` → `assembleDebug`). Download `barista-dream-debug-apk` from the
workflow run's artifacts and sideload it. Debug builds are for testing —
release signing (keystore in GitHub secrets) is a later step.

## Debug hook (browser self-play)

Open the game in a browser and use `window.__barista`:
`startDay()`, `spawn()`, `brewPerfect()`, `serve(i)`, `clean(i)`,
`endDay()`, `addCoins(n)`, `setPanel(name)`, `getState()`.

## Project layout

```
src/
  game/        types, data (recipes/customers/shop), save, synth audio engine
  components/  CafeScene, CafeBackground (SVG), BaristaFigure (SVG),
               HUD, BrewModal (mini-games), TitleScreen,
               ShopPanel, CustomizePanel, DailyPanel, InfoPanels
  App.tsx      day simulation engine (spawn/patience/combo/economy/barista AI)
  styles.css   cozy wood/cream UI system (1280×720 logical stage)
scripts/       extract_assets.py — reference-sheet slicing pipeline
android/       Capacitor Android project (landscape-locked)
```
