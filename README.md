# dua-senja-spot-difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/AndhyzVancukers/dua-senja-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/AndhyzVancukers/dua-senja-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**DUA SENJA** ("two twilights") is a complete spot-the-difference game in five hand-drawn pictures: a dawn harbour, a morning market, a rain garden, a mountain camp and city rooftops at night. Each picture is painted twice from the same code — the right-hand copy quietly changes 8 or 9 things (a lighthouse goes dark, a cat's collar changes colour, the fire burns blue) — and the player hunts them down against a par time. Found differences are ringed with a check badge on both panels and named in a keepsake strip below; a big counter and progress dots track how many remain. Streaks raise the score, wrong clicks cost 25 and shake the frame, three pulsing-ring hints per picture cost 50 each, and beating par earns a time bonus. Pictures unlock in order and keep their best star rating. Mouse, touch and full keyboard play (arrows + Enter, H for a hint, P to pause, M to mute), with synthesized WebAudio chimes that rise with your streak. Everything is drawn and sounded in code; no assets, no network.

## Run it

```sh
python3 -m http.server 8080 --directory game
# open http://localhost:8080
```

Hand the entry in (copies `game/` + `screenshots/` to the output dir and writes the dossier):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How to play

Click anything that differs between the two pictures — either panel counts. The counter at top right says how many differences are left, and the dots under the picture's name fill in as you find them. A wrong click costs 25 points and breaks your streak; a hint rings one unfound difference for a few seconds and costs 50. Finish inside par for a time bonus, and earn up to three stars per picture for a clean, hint-free hunt. Arrow keys move a mirrored cursor, Enter marks, H hints, P pauses, M mutes.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
