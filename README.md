# Type the Story

Story games that teach real tech skills. Play them at [typethestory.com](https://typethestory.com).

Nine subjects, 24 stories and 120 chapters. Players type real commands and real code. Every chapter has choices that matter and several endings, and every story has a quiz, a cheat sheet and music.

| Learn             | Stories, in order                                                                                                                                                                                                                                                                                                                                 |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Linux**         | **Wake up, Pod 7**: escape a dying spaceship from its last terminal<br>**First Winter**: permissions, services and scripts on a frozen planet<br>**The Station Under the Ice**: `nano`, `vim`, `grep`, `sed`, `awk`, pipes and variables<br>**The Line to the Valley**: slow computers, full disks, `apt`, `ssh`, `rsync` and scripts that decide |
| **Python**        | **Pip and the Storm**: relight a lighthouse with a robot that only understands Python<br>**The Keeper's Logbook**: files, errors and real programs<br>**The Long Week**: thinking in steps<br>**Thirty Lighthouses**: classes and objects                                                                                                         |
| **Git**           | **One Night, Twice**: save, split and rewind a night that keeps changing<br>**A New Boat Every Morning**: `clone`, `push`, `pull`, conflicts, pull requests and secrets<br>**The Missing Hour**: `reset`, `reflog`, `rebase`, `bisect` and `cherry-pick`                                                                                          |
| **Networking**    | **The City Goes Dark**: get a hospital back online at 2 a.m.<br>**Ten Thousand Phones**: keep a festival online with DHCP, subnets and NAT<br>**The Thirteenth Floor**: layers, TCP, switches, vlans and Wi-Fi, in a tower with one floor too many<br>**Off the Map**: OSPF, BGP, IPv6, certificates, VPN and load balancing, on three islands    |
| **Cybersecurity** | **Something Is Loose**: stop an attack on a zoo before the gates open<br>**The Night Shift**: sort real alarms from false ones, and follow a thief through the logs<br>**The Inspector**: signatures, weak spots, firewalls and proof                                                                                                             |
| **SQL**           | **The Guest in 313**: find out who is staying in a room that does not exist<br>**Eleven Minutes**: subqueries, `WITH`, `UNION`, `CASE` and three tables at once, to find out why a night train is always late<br>**Nine Hundred Umbrellas**: your own tables, rules, transactions, indexes, and how SQL injection works and is stopped            |
| **Cloud**         | **The Lemon Cake Incident**: move a famous bakery to AWS before the laptop burns down                                                                                                                                                                                                                                                             |
| **Docker**        | **The Elephant in the Box**: pack a small circus into boxes that run on any computer                                                                                                                                                                                                                                                              |
| **Regex**         | **The Room of Lost Letters**: search four million letters for one person                                                                                                                                                                                                                                                                          |

There are no accounts. Progress is saved in the player's own browser, and can move to another device with a code. Cloudflare counts visits to the site, without cookies.

## What is interesting about the code

- **Our own Git, bash, Python and network**, small enough to run in a browser. They are compared with the real programs: 474 lines for Git, 376 for bash, 925 for the network (against real FRR routers and Open vSwitch), and a set of small programs for Python. See `tests/unit/real`.
- **A saved game is a list of what you typed.** Coming back replays it, so there is no big state to save. See `src/engine/story.ts`.
- **A robot plays every chapter to every ending**, using only the hints that a stuck player would get. See `tests/play/games.spec.ts`.
- **No framework.** Every picture is an SVG that the code draws from the state of the game.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer. Then, in this folder:

```bash
npm install      # once, to download the tools
npm run dev      # starts the site and shows you a link
```

Leave `npm run dev` running. When you save a file, the page updates by itself. Press Ctrl+C to stop.

## The other commands

| Command             | What it does                                                                              |
| ------------------- | ----------------------------------------------------------------------------------------- |
| `npm run check`     | TypeScript looks for mistakes without running anything                                    |
| `npm test`          | Quick tests: is our Python like real Python, and our Git like real Git? Takes ten seconds |
| `npm run test:play` | Plays every game to every ending in a real browser. Takes about 20 minutes                |
| `npm run build`     | Makes the finished site in the `dist` folder                                              |
| `npm run preview`   | Shows you that finished site                                                              |
| `npm run format`    | Tidies up the code                                                                        |

Before your first `npm run test:play`, run `npx playwright install chromium`.

## How it goes online

The site runs on Cloudflare Workers. Every push to `main` builds it (`npm run build`) and puts the `dist` folder online, in about a minute. GitHub Actions runs all tests at the same time.

Work on a branch, and only merge into `main` what you want people to see.

## Where to go next

- [docs/FIRST-CHANGES.md](docs/FIRST-CHANGES.md): ten small jobs, from easy to hard. **Start here.**
- [docs/HOW-IT-WORKS.md](docs/HOW-IT-WORKS.md): what each file does and how they fit together.
- [docs/ADD-A-CHAPTER.md](docs/ADD-A-CHAPTER.md): write your own chapter or game.

## Built with

TypeScript, Vite, SVG and the Web Audio API. SQL runs on [sql.js](https://sql.js.org) (SQLite, MIT licence).
Tests use Vitest and Playwright. Fonts are Saira Condensed, Atkinson Hyperlegible Next and JetBrains Mono (SIL Open Font License).

The cloud game teaches AWS commands, but it is not made by or connected to Amazon. The same goes for the Docker game and Docker, Inc.

Much of the code and story was written with Claude, an AI model made by Anthropic.

© 2026 Ram Vasani. All rights reserved.
