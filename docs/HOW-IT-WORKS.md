# How it works

## The map

```
index.html            the empty page: a front page, a dashboard and a playing screen
src/
  main.ts             starts everything
  types.ts            the shape of a Game, a Chapter, a Task and a Choice
  engine/             what every game shares
    state.ts            what is happening now, and what we save
    story.ts            chapters, steps, choices and endings
    print.ts            writes text into the story window
    show.ts, draw.ts    the small drawing of what a command does
    save-code.ts        turns progress into a code, and back
    command-check.ts    checks typed commands in the review quizzes
    shell.ts            the simple terminal of most part 1 games
    python.ts           our Python
    sql/                runs real SQLite, checks answers, and draws what a query does
    bash/               our bash: Linux part 3 and 4, and under Git part 2 and 3
    git/                our Git
    network/            our network: Networking part 3 and 4
    music/              the songs, and the instruments that play them
  ui/                 what you can see and click
    dashboard.ts        the front page and each game's dashboard
    open.ts             loads a story and opens it
    screen.ts           draws the playing screen
    input.ts            the command line, the code editor and the quick buttons
    editor.ts           nano and vim
    review.ts           runs the review quiz
    transfer.ts         the window for save codes
  games/              one folder for each game. The name of the folder is its id
    index.ts            all games, in order
    shared/             moving.ts (people, fish, steam)
    git/
      card.ts             what the front page needs: title, picture, number of chapters
      index.ts            the settings of the game
      chapters.ts         the story
      art.ts              the pictures
      words.ts            the words that it explains
      review.ts           the quiz
      why.ts              what it is good for
      examples.ts         the cheat sheet
  styles/             one file for each part of the screen. themes.css has the colours
tests/
  unit/               quick tests
    real/               what the real bash, Git, Python and routers answered, and the scripts that asked them
    helpers/            things that several tests use
  play/               a robot that plays in a real browser
```

Some games have more files, if there is more to say. A computer that a chapter begins with is in `computer.ts` or `story.ts`,
and evidence for a crime is in `evidence.ts`. Each one says what it is for in its first line.

## How a story gets to the player

The front page only loads the **cards** in `games/<name>/card.ts`. The story itself is a separate file, and
`loadGame()` in `games/index.ts` brings it when somebody opens it. This is called lazy loading. It made the first
visit about five times smaller. `ui/open.ts` does the rest: it starts loading when a finger or the mouse arrives, says so when there
is no connection, and gets the new version if the site was updated while the page was open.

So `card.ts` must stay small. If it imports `chapters.ts`, the whole story is on the front page again.

## What happens when you press Enter

1. `ui/input.ts` takes your text and calls **`act()`** in `engine/story.ts`.
2. `act()` writes it in the **log** and gives it to the game's own **`run()`**.
3. `run()` carries it out. A terminal game uses `shell.ts` or `bash/`, and Python uses `python.ts`.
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

## Real Git, and ours

`src/engine/git/index.ts` says what each file does. The history of a project is an object on its `.git` folder, so `cp`, `cd`,
`nano` and `git` all see the same files. `tests/unit/real/git-lines.json` has the lines that we compare. To add some:

1. Add your lines to a group in `git-lines.json`.
2. Run `sudo python3 tests/unit/real/git.py` on Linux. It types them into the real Git, and writes down the answers.
3. Run `npm test`. It shows every line where ours says something else.

The codes of commits are different from the real ones, but always the same for the same story. A saved game needs that.

## A real network, and ours

`src/engine/network/lab.ts` has the model: computers, switches and routers, their ports, and the cables between them. Nothing in it
knows the story. A ping really looks for a way there and a way back. `routing.ts` has OSPF and BGP, `console.ts` the language of the
switches and routers, and `host.ts` the Linux commands.

`tests/unit/real/network-labs.json` describes 17 small networks, and the lines that somebody types there.
`sudo python3 tests/unit/real/network.py` builds them for real, with FRR routers and Open vSwitch, and writes down the answers.
`npm test` compares 934 lines. 925 are the same, and `network-real.test.ts` says why the other 9 are not.

Three things have no real copy next to them: the words of the switch (from the manuals of Cisco), IPv6 routing, and WireGuard.
The short way to write IPv6 addresses is compared with Python.

## The Linux game is a bit different

It was built first. Its chapters react to events (`on: { read() {...} }`) instead of using a list of
steps. Moving it to `steps` would be a very good advanced project.

## What is real and what is not

|                                                   |                                                                                                                                                                                                                                                                                                                              |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SQL                                               | Real SQLite. We ran the answers of part 2 in PostgreSQL 16 as well: 45 of 47 are the same there, and the other two use `strftime`, which only SQLite has. Of part 3, 40 of 49 give the same. The others need what SQLite does by itself (counting up the id), or are written differently there (`EXPLAIN`, and `$1` for `?`) |
| Python                                            | Our own small version. The tests compare it with real Python 3                                                                                                                                                                                                                                                               |
| Git, part 1                                       | Our own simple version. The tests run the same commands in real Git                                                                                                                                                                                                                                                          |
| Git, part 2 and 3                                 | Our own Git, in `src/engine/git`. 474 lines give the same answer as real Git 2.43. The hub is pretend, and so are the pull requests: `gh` is a copy of the real one from its manual                                                                                                                                          |
| Hashes                                            | Real SHA-256                                                                                                                                                                                                                                                                                                                 |
| `cut`, `sort` and `uniq` in Cybersecurity 2       | Our own. The tests compare them with real Linux                                                                                                                                                                                                                                                                              |
| Permissions, loops and scripts in Linux 2         | Our own. The tests compare them with real `chmod` and `bash`                                                                                                                                                                                                                                                                 |
| The whole terminal in Linux part 3 and 4          | Our own small bash, in `src/engine/bash`. `tests/unit/real/bash.py` runs hundreds of lines in the real bash, and the tests compare every answer                                                                                                                                                                              |
| Networking part 3 and 4                           | Our own network, in `src/engine/network`. See above                                                                                                                                                                                                                                                                          |
| Regex                                             | Real. The browser's own regex engine, on one line of text at a time                                                                                                                                                                                                                                                          |
| Docker                                            | Pretend, but it keeps real images, containers, volumes and a build cache, and really reads the Dockerfile                                                                                                                                                                                                                    |
| Cloud                                             | Pretend. The commands, options and most errors are the real AWS ones, but nothing is connected                                                                                                                                                                                                                               |
| Linux 1 and 2, networking 1 and 2, security tools | Pretend. They print what the real ones would, shortened. Nothing leaves the browser                                                                                                                                                                                                                                          |
