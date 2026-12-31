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
_You learn: where the words live, and how fast the page updates._

### 2. Change a colour

Open `src/styles/themes.css`. Change `--glow` in `.jungle`, then open the zoo game.
_You learn: CSS variables. One change shows up in the text, the buttons and the drawings._

### 3. Change the tagline, and watch it go live

Open `index.html` and find "Learn real tech skills by playing". Write it your way. Run `npm test`, commit and push to `main`.
On GitHub, open the Actions tab and watch the tests run. About a minute later, look at typethestory.com.
_You learn: how a change on your computer gets to everybody else._

### 4. Add a choice

In any `chapters.ts`, find an `options` list and add a fourth `['Button text', () => { say('What happens.'); }]`.
_You learn: arrays and arrow functions._

### 5. Write a better hint

Watch a friend play. Where they get stuck, improve that `hint`.
_You learn: the most useful thing on this list._

### 6. Break a test on purpose

In `src/engine/python.ts`, find the line for `case '-'` and change `x - y` to `x + y`. Run `npm test`. Read the
message. Put it back.
_You learn: how to read a failing test without panicking._

### 7. Add a command

In `src/games/cyber/index.ts`, add a `date` command next to `diff` that returns the time of the attack.
_You learn: functions, and how the terminal finds a command._

### 8. Change a song

In `src/engine/music/songs.ts`, change `stepLength` for one game. Then change some notes. 60 is middle C.
_You learn: that music is mostly numbers._

### 9. Make another game's pictures react

In the SQL game, the bell shakes and the keys swing because of what the player did. Follow how it works:
search for `state.bell` in `src/games/sql`. One line in `chapters.ts` sets it, and `art.ts` reads it.
Then do the same in another game. For example, make a penguin turn up in `src/games/cyber/art.ts`.
_You learn: how the story, the state and the picture work together._

### 10. Write your own chapter

Read [ADD-A-CHAPTER.md](ADD-A-CHAPTER.md) and go.

## When you are stuck

1. Read the **last** line of the error first.
2. Open the browser's console: F12, then Console.
3. Put `console.log(state)` where you think the problem is.
4. Try for 15 minutes. Then ask, and say what you tried.
5. `git diff` shows what you changed. `git restore FILE` undoes it.

## Open every chapter while you are testing

Players have to finish a chapter to open the next one. To skip that on your own computer, open a game,
open the browser's console (F12), paste this with the id of your game, and reload the page:

```js
s = JSON.parse(localStorage.pod7 || '{}');
s.games = { ...s.games, linux: { ...s.games?.linux, open: true } };
localStorage.pod7 = JSON.stringify(s);
```

The ids are the folder names in `src/games`.
