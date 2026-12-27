# Ten first changes

Do them in order. Keep `npm run dev` running and watch the page while you work.

For each one: **make the change, look at it, explain it out loud, then commit it.**

```bash
git add .
git commit -m "Say what you changed"
git push
```

### 1. Change a line of the story
Open `src/games/git/chapters.ts` and find "You climb two hundred steps". Write it the way you would say it.
*You learn: where the words live, and how fast the page updates.*

### 2. Change a colour
Open `src/styles/themes.css`. Change `--glow` in `.jungle`, then open the zoo game.
*You learn: CSS variables. One change shows up in the text, the buttons and the drawings.*

### 3. Remove the "Open every chapter" button
It is there for testing, and players should not have it. Delete the button in `index.html`, and the code
that uses it in `src/ui/dashboard.ts`. Search the project for `'all'` to find it all.
Then run `npm run test:play`. The tests break, because they press that button. That is supposed to happen.
Read the error, open `tests/play/helpers.ts`, and give the tests another way to unlock chapters
(hint: set `open: true` in `localStorage`).
*You learn: finding code, and what tests are for.*

### 4. Add a choice
In any `chapters.ts`, find an `options` list and add a fourth `['Button text', () => { say('What happens.'); }]`.
*You learn: arrays and arrow functions.*

### 5. Write a better hint
Watch a friend play. Where they get stuck, improve that `hint`.
*You learn: the most useful thing on this list.*

### 6. Break a test on purpose
In `src/engine/python.ts`, find the line for `case '-'` and change `x - y` to `x + y`. Run `npm test`. Read the
message. Put it back.
*You learn: how to read a failing test without panicking.*

### 7. Add a command
In `src/games/cyber/index.ts`, add a `date` command next to `diff` that returns the time of the attack.
*You learn: functions, and how the terminal finds a command.*

### 8. Change a song
In `src/engine/songs.ts`, change `stepLength` for one game. Then change some notes. 60 is middle C.
*You learn: that music is mostly numbers.*

### 9. Make another game's pictures react
In the SQL game, the bell shakes and the keys swing because of what the player did. Follow how it works:
search for `state.bell` in `src/games/sql`. One line in `chapters.ts` sets it, and `art.ts` reads it.
Then do the same in another game. For example, make a penguin turn up in `src/games/cyber/art.ts`.
*You learn: how the story, the state and the picture work together.*

### 10. Write your own chapter
Read [ADD-A-CHAPTER.md](ADD-A-CHAPTER.md) and go.

## When you are stuck

1. Read the **last** line of the error first.
2. Open the browser's console: F12, then Console.
3. Put `console.log(state)` where you think the problem is.
4. Try for 15 minutes. Then ask, and say what you tried.
5. `git diff` shows what you changed. `git restore FILE` undoes it.
