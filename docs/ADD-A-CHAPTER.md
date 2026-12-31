# Write a chapter

A chapter is one entry in a game's `chapters.ts`. This is a complete, very small one for the Git game:

```ts
6: {
  name: 'The spare key',
  line: 'One sentence for the dashboard.',
  look: 'noir',                       // a theme from styles/themes.css
  teach: ['git status'],              // shown at the end. Must be in the glossary
  know: ['ls', 'cat'],                // quick buttons at the start
  files: { 'key.txt': 'A small brass key.' },
  intro() {
    say('There is a key on the floor.');
    tip('Wake the Recorder with <code>git init</code>.');
  },
  steps: [
    {
      goal: 'Wake the Recorder',      // what the player sees
      hint: 'git init',               // the exact answer
      learn: 'git init',              // earns this glossary entry
      check: (a) => ran(a, 'init'),   // true means they did it
      onPass: () => say('It hums.'),  // what happens next
    },
    { choice: 'key' },
  ],
  choices: {
    key: {
      options: [
        ['Take it', () => finish('taken')],
        ['Leave it', () => finish('left')],
      ],
    },
  },
  endings: {
    taken: ['Finders keepers', 'It is still warm.'],
    left: ['Not yours', 'In the morning it is gone.'],
  },
},
```

The dashboard shows every chapter in the file, so a sixth one appears by itself.

## Linux part 3 and 4, and Git part 2 and 3, are a little different

They have a real small bash under them, so a chapter has `computer()` and not `files`: it gives back every file
on the computer, and its programs, services and disks. Look at `src/games/linux3/computer.ts`.
A task is written with `task(goal, hint, learn, check, onPass)`. Let `check` look at **what happened** on the
computer, and not at what was typed. Then every way that works in real life works here too.

The Git parts build their histories with `past()` from `src/engine/git/past.ts`: a list of who, the message, and what changed.
See `src/games/git2/story.ts`. After every task you can ask `repo()` and `theHub()` what is in them now.

## Rules that keep it working

- **Every path must end in `finish('...')`.**
- **No random numbers and no clocks.** Saved games are replayed, so they must always turn out the same.
- **Every hint must work if you type it exactly.** The browser tests play using only the hints.
- **Escape anything the player typed** with `escapeHtml()` before you print it.
- To remember something for a later chapter, set `state.carry.something`, and add it to `forget` in the
  game's `index.ts` so that replaying the chapter starts clean.

## Writing that people finish

- Start in the middle of something.
- Keep each block of text under about 60 words.
- Teach one new thing per task, just before the player needs it.
- Make every choice change something, even something small.
- When the player is wrong, say something kind and useful.

## A part 2

A part 2 is a game of its own with five chapters, so nothing about part 1 has to change. See
`src/games/cyber2`. Follow the steps for a whole new game below, and add these lines:

```ts
partOf: 'cyber',   // in card.ts: opens from part 1's dashboard, and stays off the front page
song: 'cyber',     // in index.ts: plays part 1's music. Leave it out if you write a new song
```

If it is not finished yet, add `draft: true` to its `card.ts`. Then nothing links to it, but you can open it by adding `?try=` and its id to
the address: `typethestory.com/?try=cyber3`.

Once the first chapter is good enough for players, take that out, and put `growing: true` in its `index.ts`. Now the site links to it, and says that more
chapters are coming. Take the line out when the last chapter is done.

## A whole new game

1. Copy a folder in `src/games/` that works like yours: `git` for a terminal, `sql` for a code editor.
2. Give it a new `id` in `card.ts`, and add that id to `GAME_IDS` in `src/engine/state.ts`.
3. Add it to `src/games/index.ts`. A part 1 also needs a `poster` in its `card.ts`, because the front page shows it.
4. Add a song with the same id in `src/engine/music/songs.ts`.
5. Add colours for it to `src/styles/themes.css`.
6. Add the id to `GAMES` in `tests/play/games.spec.ts`, `moves.spec.ts` and `show.spec.ts`, and let the robot play it.

## Say what it is good for

Open `why.ts` in your game's folder. It has the "What is this?" text, and one "In real life" line for each chapter.
If your chapter teaches something new, change that line, so that players know when they would use it.

Then open `examples.ts` next to it. Everything in your game's `glossary` needs a line there: something to type, what it does,
and when you would use it. Players see it when they tap that line in the cheat sheet. `npm test` tells you if one is missing.

## The Python course

It has four parts, in this order: `python` (the basics), `python2` (real programs), `python4` (thinking in steps) and `python3`
(objects). `python4` came last, and saved games already used the name `python3`.

- **Words.** `src/games/python/words.ts` explains every programming word once: what it means, and why it matters. Show one with
  `() => word('variable')`, as a step right after the player has done it. The dashboard lists all of them.
- **Chance.** `random` depends on how many moves the player has made, so a saved game replays with the same numbers.
- **Tasks** can have `set` (variables that exist already), `input` (what somebody types) and `files`.
- **Checks** are in `src/games/python/checks.ts`. Try the player's code with other values too, so that nobody passes by typing the
  answer.
- **Our Python** is `src/engine/python.ts`. If you need something new in it, add a small program to
  `tests/unit/real/python-answers.json` with `tests/unit/real/python.py`. It writes down what real Python does, and `npm test` compares.

## The SQL stories

All three run real SQLite. `src/engine/sql/game.ts` has everything that they share, and the story brings its own tables
(`hotel.ts`, `railway.ts`, `office.ts`). A task has a `want`: a query with the right answer. Any SQL that finds the same rows is right.

- `needs` says what the query must contain, if the right rows could be found by luck.
- `slips` are typical mistakes, and what to say about them.
- `check` looks at the result itself. Part 3 uses it for rules: `probe()` tries to break one, and leaves no trace.
- `fails` is for a task where the error is the right answer, and `never` stops something before it runs.
- Only a game with `builds: true` lets the player use `CREATE`, `ALTER` and `BEGIN`. Nobody may use `DROP`.
- Write every column that you show into `GROUP BY`. SQLite does not mind if you forget one, and most other databases do.

`tests/unit/sql2.test.ts` and `sql3.test.ts` type every hint, and also every wrong answer that we could think of.

## Words and drawings

Every game explains its words, and shows what each command does.

- **Words** are in `src/games/<game>/words.ts`. Each one says what it means, why it matters, and has a short example.
  `wordsAt` says when it appears: right after that goal.
- **Drawings** are in `src/games/<game>/drawings.ts`. `$ping` is the drawing for the command `ping`. It gives back a
  sentence and a picture. The pieces to build the picture from are in `src/engine/draw.ts`.

`npm test` checks that every word belongs to a real goal, and `tests/play/show.spec.ts` plays every chapter and checks
that every command has a drawing.
