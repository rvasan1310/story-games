# How it works

## The map

```
index.html            the empty page: a front page, a dashboard and a playing screen
src/
  main.ts             starts everything
  types.ts            the shape of a Game, a Chapter, a Task and a Choice
  engine/             things every game shares
    state.ts            what is happening now, and what we save
    story.ts            chapters, steps, choices and endings
    print.ts            writes text into the story window
    shell.ts            the pretend Linux terminal
    python.ts           the small Python
    git.ts              the small Git
    sql.ts              runs real SQLite
    save-code.ts        turns progress into a code, and back
    command-check.ts    checks typed commands in the review quizzes
    sha256.ts           makes fingerprints of text
    music.ts            starts and stops the music
    songs.ts            the songs
    sound-kit.ts        the instruments
  ui/                 things you can see and click
    screen.ts           draws the playing screen
    input.ts            the command line, the code editor and the quick buttons
    dashboard.ts        the front page and each game's dashboard
    review.ts           runs the review quiz
    transfer.ts         the window for save codes
  games/              one folder per game
    git/
      index.ts            the game's settings, and what happens when you type
      chapters.ts         the story
      art.ts              the pictures
      review.ts           the review questions
  styles/             colours and layout
tests/
  unit/               quick tests of the engines
  play/               a robot that plays every game in a browser
```

## What happens when you press Enter

1. `ui/input.ts` takes your text and calls **`act()`** in `engine/story.ts`.
2. `act()` writes it in the **log** and gives it to the game's own **`run()`**.
3. `run()` carries it out. A terminal game uses `shell.ts`, and Python uses `python.ts`.
4. The current **task** has a `check`. If it says yes, **`passTask()`** moves the story on.
5. **`refresh()`** redraws the screen, and the log is saved.

## Four ideas worth knowing

**Saving a chapter is a list of what you typed.** We do not save the state of the game. We save the log and
replay it very fast when you come back. That is why chapters must never use random numbers: the
replay has to turn out the same every time.

**Save codes are never trusted.** A player can move progress to another device with a code. Anybody
could write a fake one, so `readCode()` in `engine/save-code.ts` keeps only endings, glossary entries and
questions that really exist. Checking everything that comes from outside is a basic rule of security.

**A chapter is data, not code.** A chapter is a list of steps, and the engine does the rest. You can
write a new chapter without touching anything in `engine/`.

**Players' text is dangerous until it is escaped.** If you put what someone typed straight into the
page, they could type HTML and the page would run it. `escapeHtml()` stops that. There is a test for it.

## The review quiz

`ui/review.ts` runs the quiz. Each game's own `review.ts` holds its questions and checks the answers:

- **SQL and Python** run the player's code and ours, and compare what happened. Any correct way counts.
- **The terminal games** compare the command with `answer`, or with the pattern in `accept`.
  They do not run it, so if a correct answer is refused, add it to `accept`.
- **Multiple choice** questions have `options`.

It asks about finished chapters only: three questions from each, or two from each after chapter 4.
Missed questions come back at the end of the round, and start the next one. A quiz is not saved
halfway, because it only takes a few minutes.

**To add a question**, copy one in that game's `review.ts`, give it a new `id`, and run `npm test`.

## The Linux game is a bit different

It was built first. Its chapters react to events (`on: { read() {...} }`) instead of using a list of
steps. Moving it to `steps` would be a very good advanced project.

## What is real and what is not

|                                                |                                                                                                                                                 |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| SQL                                            | Real SQLite                                                                                                                                     |
| Python                                         | Our own small version. The tests compare it with real Python 3                                                                                  |
| Git                                            | Our own small version. The tests run the same commands in real Git                                                                              |
| Hashes                                         | Real SHA-256                                                                                                                                    |
| `cut`, `sort` and `uniq` in The Night Shift    | Our own. The tests compare them with real Linux                                                                                                 |
| Permissions, loops and scripts in First Winter | Our own. The tests compare them with real `chmod` and `bash`                                                                                    |
| The whole terminal in Linux part 3 and 4       | Our own small bash, in `src/engine/bash`. `tests/unit/real-bash.py` runs hundreds of lines in the real bash, and the tests compare every answer |
| Regex                                          | Real. The browser's own regex engine, on one line of text at a time                                                                             |
| Docker                                         | Pretend, but it keeps real images, containers, volumes and a build cache, and really reads the Dockerfile                                       |
| Cloud                                          | Pretend. The commands, options and most errors are the real AWS ones, but nothing is connected                                                  |
| Linux, networking, security tools              | Pretend. They print what the real ones would, shortened. Nothing leaves the browser                                                             |
