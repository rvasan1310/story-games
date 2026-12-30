# Type the Story

Story games that teach real tech skills. Play them at [typethestory.com](https://typethestory.com).

Nine browser games, and a part 2 for three of them. Each one has five chapters, choices that matter, several endings and its own music.

| Learn                 | Story                                                                                                        |
| --------------------- | ------------------------------------------------------------------------------------------------------------ |
| Linux                 | **Wake up, Pod 7**: escape a dying spaceship from its last working terminal                                  |
| Python                | **Pip and the Storm**: relight a lighthouse with a robot that only understands Python                        |
| Networking            | **The City Goes Dark**: get a hospital back online at 2 a.m.                                                 |
| Git                   | **One Night, Twice**: save, split and rewind a night that keeps changing                                     |
| SQL                   | **The Guest in 313**: find out who is staying in a room that does not exist                                  |
| Cybersecurity         | **Something Is Loose**: stop an attack on a zoo before the gates open                                        |
| Cybersecurity, part 2 | **The Night Shift**: sort real alarms from false ones and follow a thief through the logs                    |
| Networking, part 2    | **Ten Thousand Phones**: keep a festival online with DHCP, subnets and NAT                                   |
| Linux, part 2         | **First Winter**: permissions, `sudo`, services, scripts and schedules on a frozen planet                    |
| Linux, part 3         | **The Station Under the Ice**: files, manuals, `nano`, `vim`, `grep`, `sed`, `awk`, variables and errors     |
| Linux, part 4         | **The Line to the Valley**: slow computers, full disks, `apt`, `tar`, `ssh`, `rsync` and scripts that decide |
| Cloud                 | **The Lemon Cake Incident**: move a famous bakery to AWS before the laptop burns down                        |
| Docker                | **The Elephant in the Box**: pack a small circus into boxes that run on any computer                         |
| Regex                 | **The Room of Lost Letters**: search four million letters for one person, with patterns that really run      |

Every game also has a **Review** quiz on everything you have learned so far.

No accounts, no server and no tracking. Progress is saved in the player's own browser.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer. Then, in this folder:

```bash
npm install      # once, to download the tools
npm run dev      # starts the site and shows you a link
```

Leave `npm run dev` running. When you save a file, the page updates by itself. Press Ctrl+C to stop.

## The other commands

| Command             | What it does                                                            |
| ------------------- | ----------------------------------------------------------------------- |
| `npm run check`     | TypeScript looks for mistakes without running anything                  |
| `npm test`          | Quick tests: is our Python like real Python, and our Git like real Git? |
| `npm run test:play` | Plays every game to every ending in a real browser. Takes a few minutes |
| `npm run build`     | Makes the finished site in the `dist` folder                            |
| `npm run preview`   | Shows you that finished site                                            |
| `npm run format`    | Tidies up the code                                                      |

Before your first `npm run test:play`, run `npx playwright install chromium`.

## Put it online (free, on Cloudflare Pages)

1. Push this folder to a GitHub repository.
2. In Cloudflare: **Workers & Pages > Create application > Pages > Connect to Git**, and choose the repository.
3. Use these settings:
   - Framework preset: **None**
   - Build command: `npm run build`
   - Output directory: `dist`
4. Click deploy. From now on, every push to `main` updates the site.

## Where to go next

- [docs/FIRST-CHANGES.md](docs/FIRST-CHANGES.md): ten small jobs, from easy to hard. **Start here.**
- [docs/HOW-IT-WORKS.md](docs/HOW-IT-WORKS.md): what each file does and how they fit together.
- [docs/ADD-A-CHAPTER.md](docs/ADD-A-CHAPTER.md): write your own chapter or game.

## Built with

TypeScript, Vite, SVG and the Web Audio API. SQL runs on [sql.js](https://sql.js.org) (SQLite, MIT licence).
Tests use Vitest and Playwright. Fonts are JetBrains Mono and Saira Condensed (SIL Open Font License).

The cloud game teaches AWS commands, but it is not made by or connected to Amazon. The same goes for the Docker game and Docker, Inc.

Much of the code and story was written with Claude, an AI model made by Anthropic.
