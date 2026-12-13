# GLASSWATER LEDGER — 24 Species, 6 Spots, 5 Rods, 4 Tides

[![Make.fun Bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![Bounty Rank](https://make.fun/badge/best-fishing-game-20261213-1200/Nebulanime/fishing-game-20261213/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![Bounty Reward](https://make.fun/badge/best-fishing-game-20261213-1200/Nebulanime/fishing-game-20261213/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

Spend a golden alpine day as the harbour ledger-keeper at Glasswater Lake—reading shifting tides and wind gusts, hooking bites on the beat, battling leaping quarry on a dynamic tension line, and logging every catch for the Night Market.

## Quantified Features

- **24 Original Species** across 4 tiers (**10 Common**, **7 Rare**, **4 Epic**, **3 Legendary Leviathans**), each procedurally illustrated with distinct silhouettes, fin geometry, patterns, depth preferences, and weights.
- **6 Mountain-Lake Spots** (`Reed Shallows`, `Lantern Pier`, `Glacier Inlet`, `Sunken Chapel`, `Kelp Cathedral`, `Moonpool`) with custom sky/water palettes and underwater scenery.
- **4 Tides & Live Day Clock** (`Dawn · Low Slack`, `Noon · Rising Tide`, `Dusk · High Surge`, `Moonrise · Ebb Tide`) transforming lighting, sun/moon arc, and species activity.
- **12 Tackle Upgrades** in the Harbour Night Market: **5 Rods** (cast reach, green tension zone, reel pull), **4 Baits** (depth & rarity attraction), and **3 Lures** (hook window & rare/leviathan odds).
- **Harbour Progression**: **24-Slot Species Album**, **Day Catch Ledger**, **6 Harbour Quests**, **Perfect-Hook Combo Meter**, **End-of-Day Grade Summary (S/A/B/C)**, and **WebAudio Procedural SFX**.

## How to Play

1. **Aim & Cast**: Move your cursor across the lake to preview the wind-adjusted cast arc. Hold and release **SPACE** or **Left Click** to charge distance.
2. **Read Nibbles & Strike**: Watch underwater silhouettes investigate your bobber. When the bobber plunges with a **`!`** cue and shrinking ring, press **SPACE** or **Click** inside the green ring for a **Perfect Hook Combo**.
3. **Play the Tension Line**: Hold **SPACE** or **Click** to reel while the fish is **Tired** or **Diving**; release when it is **Surging** or **Leaping** so tension stays inside the rod's green zone.
4. **Log & Upgrade**: Collect Catch Cards, unlock all **6 Spots** (`1–6`), claim **Quests (`Q`)**, inspect your **Album & Ledger (`L`)**, and buy new tackle at the **Night Market (`B`)**.

### Controls

- **Mouse Move**: Aim cast trajectory
- **SPACE / Left Click**: Charge cast, strike bite, hold to reel
- **1 – 6**: Switch / unlock fishing spots
- **B**: Night Market Shop · **L**: Species Album & Day Ledger · **Q**: Harbour Quests
- **M**: Mute procedural audio · **P / Esc**: Pause · **H**: Field Guide

## Demo / Screenshot Modes

Append a URL query to `game/index.html` for deterministic live scenes:

- `?shot=cover` — Dusk mid-fight at Lantern Pier with a leaping Epic **Ember Koi** on a taut line
- `?shot=shop` — Harbour Night Market open over Moonrise water with rods, baits, lures, and ledger totals
- `?shot=album` — 24-slot Species Album & Day Ledger Log preview with filled species portraits and catch rows
- `?shot=moonpool` — Moonrise at Moonpool battling the Legendary **Moonwell Leviathan**

## Source Structure

- `main.ts` — Deterministic packager copying `game/` and `screenshots/` to output and writing `dossier.json` via `vendor/makefun-game.ts`
- `game/index.html` & `game/style.css` — Top/bottom HUD bars (kept outside the water) and harbour overlays
- `game/js/rng.js` — Seeded Mulberry32 PRNG and math helpers
- `game/js/species.js` — 24 species catalog and `drawFishSpecies` procedural canvas renderer
- `game/js/spots.js` — 6 spots, 4 tide palettes, and ecological bite weighting
- `game/js/gear.js` — 5 rods, 4 baits, 3 lures, and tackle bonus calculations
- `game/js/audio.js` — Zero-asset WebAudio procedural sound effects and water ambience
- `game/js/fight.js` — Shared lake layout geometry, cast physics, bite window, and tension fight state machine
- `game/js/render.js` — Layered Canvas 2D renderer (`drawSkyAndMountains`, `drawWaterLayers`, `drawFishShadows`, `drawAnglerAndRod`, `drawLineAndBobber`)
- `game/js/panels.js` — HUD, spot strip, Night Market shop, 24-slot album, ledger log, quests, catch card, and day summary
- `game/js/input.js` — Mouse, keyboard, and touch input bindings
- `game/js/main.js` — Main loop, day clock, persistence, and deterministic `?shot=` presets
