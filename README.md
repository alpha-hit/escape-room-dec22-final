# escape-room-dec22-final

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/alpha-hit/escape-room-dec22-final/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/alpha-hit/escape-room-dec22-final/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**DON'T WAKE HER — Escape the Dragon's Vault.** You are a tiny thief locked in
a dragon's hoard, and she is asleep on the gold — for exactly 3:00. Her
eyelid creeps up as the clock runs down, and every mistake makes her stir and
steals seconds. One frame holds the whole escape: a rune scroll, a treasure
chest, a giant golden vault door, the dragon herself, a gear dial and a gold
key frozen in ice. Four *different* puzzles, not four clicks: tap the runes
in scroll order (observation) → stop the sweeping needle in the green
(timing) → pick the potion that melts ice (deduction, wrong picks cost time)
→ unlock the vault and run. Numbered step pips up top always show where you
are, the next target pulses, inventory fills as you loot, and the win card
grades your escape S/A/B by mistakes and hints. Bold saturated colours and
thick outlines, built to read at thumbnail size. Original art, names and
code; no network, no build step.

## Run it

```sh
# play: open game/index.html in a desktop browser, or serve it
python3 -m http.server 8080 --directory game
# hand in (grader style): copies game/ + screenshots/, writes dossier.json
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Keyboard: `M`/`S`/`F` runes · `G` gear/dial · `P` fire potion · `K` key/door ·
`H` hint · `R` restart. Everything is also clickable/tappable.

## How the chain works

1. **① Runes** — the scroll reads 🌙 MOON → ⭐ STAR → 🔥 FLAME; tap the stones
   in that order (they sit shuffled). Wrong stone: sequence resets, she stirs (−5s).
2. **Chest** — springs open; take the **brass gear**.
3. **② Gear dial** — tap to fit the gear, the needle sweeps; tap again to stop
   it in the green zone at the top. Miss: she snorts smoke (−5s), it keeps sweeping.
4. **③ Melt the ice** — the gold key is frozen solid. 🔥 fire melts it;
   ❄️ frost and ☠️ poison just make her roll over (−10s each).
5. **④ Vault door** — take the **gold key**, unlock the great door, daylight —
   before the 3:00 wake clock runs out and that eyelid opens.

## Concept candidates considered (final round)

- **Deeper submarine** (more locks on the R3 sinking room) — rejected: the
  theme already had its three rounds; a fourth visit reads as a reskin, and
  its code-in-plain-sight puzzle had no deduction left to deepen.
- **Two-room zoom escape** (click to enter side chambers) — rejected: depth
  is nice, but the thumbnail splits into small rooms and the chain stops
  reading in one glance — fatal in a screenshot-judged field of thousands.
- **Dragon's vault, don't wake her (chosen)** — a sleeping dragon is a hook
  and a timer in one shape: the eyelid *is* the clock, mistakes have a face,
  and the four locks can each be a different kind of puzzle (order, timing,
  deduction, key) while staying huge and labelled in a single frame.

---

<sub>Entered on [make.fun](https://make.fun/?ref=&utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
