# Game of Meow Cafe · 《喵呜咖啡馆》

▶️ **Play now:** https://cynbabe568.github.io/Game-of-Meow-Cafe/

A cozy cat café management web game — welcome guests, adopt cats, and decorate your shop. Free to play in your browser, no downloads or sign-ups, in 4 languages （简体中文 / English / 日本語 / Français). No accounts, ads or payments; your save stays in your browser.

## Start on a computer

Use Node.js 22.12+ (tested with Node 24) and npm. From a checkout of this repository, switch to the playtest branch if the PR hasn't merged yet.

```sh
git switch feature/meow-v01
npm ci
npm run dev
```

Open the local address printed by Vite, normally http://localhost:5173. Use the same address each time to keep the same save. Stop with Ctrl+C. After merge, run the npm commands on main.

## Test on a phone

On a trusted private Wi-Fi network, run the following on your computer.

```sh
npm run build
npm run preview -- --host 0.0.0.0
```

Open Vite's **Network** address on a phone connected to the same Wi-Fi. Keep the computer awake. Anyone who can reach that port can play while the server runs, so stop it with Ctrl+C when done. Anyone can also run their own copy from this repository.

## First shift

1. Choose 简体中文, English, 日本語 or Français. Simplified Chinese is highlighted on first launch. Read the welcome card and open the café. Use ⚙️ to change languages or revisit the instructions.
2. Start with 500 coins and one orange cat. Tap the guest, order bubble, menu board, counter button or coffee button. For the first Americano, select coffee beans and water, then serve. Tap ingredients again to undo. Mistakes cost nothing. Serve within 30 seconds for 11 extra coins including Marmalade’s bonus. Guests wait forever.
3. Check the star button for recipes and progress. Every two orders gives a level at first. After two orders, level 2 opens decorating. After four orders, level 3 unlocks desserts and all three additional adoptions. Your starter cat is available from the first day.
4. Tap the cat or open the cat menu. Pet, brush or choose food. At 30 affection a memory unlocks, and at 60 the cat brings a gift. Sesame can attract a guest who tips 500. Snowball extends the quick-service window to 36 seconds. Mochi increases arrival rate.
5. Buy a furnishing and drag it around the room. Each item can be purchased once. Leave space around characters to make dragging easier. Try a plant for extra tips or the piano for double experience.
6. A day lasts five minutes of visible play. Noon brings quicker arrivals, afternoons favor desserts and evenings favor special visitors. Cats nap at night. There are no deadlines or daily chores.

## Saves and checks

The browser automatically saves purchases, orders, coins, affection, room layout, clock and language in localStorage under `meow-cafe-v1`. Refresh to check persistence. Saves are separate per device, browser profile and origin (including port). Private browsing or clearing site data can erase progress. Use a fresh browser profile for another first-launch test. Avoid simultaneous tabs for the same save.

```sh
npm run build
npm run preview
# In another terminal with system Chromium installed
URL=http://localhost:4173 npm test
```

The Playwright smoke test defaults to http://localhost:5173 and /usr/bin/chromium. Set CHROME to override the executable path. It uses a disposable browser context, checks narrow layouts in four languages, serves eight orders, tests care, adopts a cat, buys and drags a plant, and checks saved state on reload. It checks the locked controls and purchase thresholds at levels 1, 2 and 3 in each language. It also runs a funded test save to exercise the other purchases and separate touch tests for every recipe.

## Development

Phaser 3 renders the moving characters and furniture. TypeScript in main.ts handles the simulation, browser controls and saves. Character art comes from the supplied WebP pack. art.ts draws the furniture. public/cafe.webp is an AI-generated room illustration. Keep in-game text in locales/{zh,en,ja,fr}.json and preserve matching array order and # placeholders.

This version serves one guest and one dish at a time. Level 3 is the last feature unlock. Later ideas include weather, more cat stories and events, outfits and photos, themes, staff, offline income and café expansions.

## Animation notes

See [the character guide](characters/README.md). Watch one 18-second cat cycle, then pet or feed a cat. Guests enter from the right, wait for an order, sit for 4.5 seconds of visible café time after service and leave to the right. Opening a menu pauses the meal. Check French labels and the counter in portrait at 320 and 390 pixels wide.

Run `npm run standalone` to build dist/Meow-Cafe.html with embedded art and game code. Open the downloaded file in a browser. File-based storage support varies, so use the local server above for consistent saves. Run `URL=http://localhost:4173 node motion.mjs` with the preview server running to check rendered walk, sleep, interaction and seated frames.

Only validated fields are loaded from local storage. Invalid numbers and malformed furniture positions fall back individually. Invalid JSON or an unknown language returns to language selection.
