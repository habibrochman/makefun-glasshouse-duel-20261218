# Glasshouse Duel — shatter the Gardener's blooms

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/habibrochman/makefun-glasshouse-duel-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/habibrochman/makefun-glasshouse-duel-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

A complete original card game for make.fun's "Make the best card game" bounty ($100 in USDC): duel **the Gardener** in a crystal greenhouse. Plant blooms in three beds, spend sap that grows each turn, and crack the Gardener's glass heart from 20 to 0 before yours is cut at the root.

## How to play

1. **Plant** — click a card in your hand, then a glowing empty bed. Cards cost sap (blue gem); sap refills and grows by one each turn, up to 6.
2. **Strike** — click a green-rimmed ready bloom, then an enemy bloom or the Gardener's portrait. Blooms trade damage (⚔ attack, ♥ health); **Guard** blooms must be struck first.
3. **Shatter** — **Swift** blooms strike the turn they are planted, **Thorn** hurts attackers, **Bloom** mends your heart. Twelve bloom kinds across four suits (Sun, Tide, Moon, Thorn), a 24-card seed deck each, and a Gardener AI that plants its priciest blooms and hunts lethal.

Keys: `1`–`5` pick a card, `Space` ends the turn. Title, table, win and loss screens are all in the game; screenshots are real renders (`?shot=table|title|win|loss` stages each scene).

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080 in a desktop browser
```

No install, no network, no build step — `game/index.html`, one stylesheet and one ES module. `main.ts` (Node 22) hands the game in: it copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library.

---

<sub>Entered on [make.fun](https://make.fun/?ref=makefun-ruby-velvet-costume&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
