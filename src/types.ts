/**
 * The shapes everything else is built from.
 * If you want to add a chapter or a whole game, read this file first.
 */

/** One thing the player has to do, such as "Ping your gateway". */
export interface Task {
  /** Short instruction shown above the input box. */
  goal: string;
  /** Terminal games: the exact command. Python and SQL: [a nudge, the full answer]. */
  hint: string | [string, string];
  /** Return true to pass, a message to explain what is wrong, or false to stay quiet. */
  check?: (...args: any[]) => boolean | string | undefined;
  /** Glossary entries the player earns by passing. They must exist in the game's glossary. */
  learn?: string | string[];
  /** Runs when the task appears. */
  onStart?: () => void;
  /** Runs when the task is passed. This is where the story moves on. */
  onPass?: (result?: any) => void;
  /** Extra help when the attempt was close but wrong. */
  miss?: () => string;
  /** Use this instead of `hint` when the hint depends on what the player already did. */
  hintText?: () => string;
  /** Code editor games: what the editor starts with. */
  code?: string;
  /** Python: variables that already exist before the player's code runs. */
  set?: Record<string, any>;
  /** Python: what the person at the keyboard answers to input(). */
  input?: string[];
  /** Python: the files that the code can open. */
  files?: Record<string, string>;
  /** SQL: a query with the right answer. */
  want?: string;
  /** SQL: the rows must also be in the right order. */
  ordered?: boolean;
  /** SQL: the player's query has to contain this. */
  needs?: RegExp;
  /** SQL: run this afterwards and compare it with `want`, for tasks that change the data. */
  after?: string;
  /** SQL: a special message when the wrong number of rows changed. */
  wrong?: (rows: number) => string;
  /** SQL: here the task is to see this error. */
  fails?: RegExp;
  /** SQL: the texts for the ? in the query. */
  bind?: string[];
  /** SQL: does not run this, and says why. */
  never?: [RegExp, string];
  /** SQL: the player writes the ending. */
  final?: boolean;
  /** Terminal games: what a good file looks like, for a task that opens an editor. */
  fill?: string | (() => string);
  /** Regex: the lines to search. The parts that should be found are marked: '«14» Lantern Street' */
  tray?: string[];
  /** Regex: a second tray, shown only if the first one is right. It catches lucky patterns. */
  more?: string[];
  /** Regex: what to say about common mistakes: [what was typed, what to say]. */
  slips?: [RegExp, string][];
  /** Regex: the pattern works, but it has to be written like this. */
  must?: [RegExp, string];
  /** Regex: how many ( ) groups the pattern needs. */
  groups?: number;
  /** Regex: this pattern was already found. The player types what to replace it with, to get `result`. */
  swap?: string;
  result?: string[];
  /** Regex: trying does not cost anything here. */
  free?: boolean;
}

/** A story step is a task, a choice, or a function that just tells some story. */
export type Step = Task | { choice: string } | (() => void);

/** A question with buttons. Each option is [button text, what happens]. */
export interface Choice {
  options: [string, () => void][];
  /** Runs after any option. */
  after?: () => void;
  /** Seconds on the clock, if the player has to hurry. */
  time?: number;
  late?: () => void;
}

export interface Chapter {
  name: string;
  /** One sentence for the dashboard. */
  line: string;
  /** Colour theme from styles/themes.css. */
  look: string;
  /** Glossary entries shown on the ending screen. */
  teach: string[];
  intro: () => void;
  steps?: Step[];
  choices: Record<string, Choice>;
  /** Every ending: [title, text]. Call finish('key') to reach one. */
  endings: Record<string, [string, string | (() => string)]>;
  /** Said after the ending text, usually a cliffhanger. */
  outro?: (ending: string) => void;
  [extra: string]: any;
}

/** One question in a review quiz. */
export interface Question {
  /** A short name that never changes. We use it to remember what the player missed. */
  id: string;
  /** The chapter that teaches this. */
  chapter: number;
  /** The glossary entry it practises. */
  idea: string;
  ask: string;
  /** Code that is in the editor already. */
  start?: string;
  /** One good answer. For a question with `options`, it must be one of them. */
  answer: string;
  /** Makes it a multiple choice question. */
  options?: string[];
  /** Shown after a multiple choice question. */
  why?: string;
  /** Extra information shown under the question. May contain HTML. */
  note?: string;
  [extra: string]: any;
}

/** What a game says about something typed in the review. */
export interface Verdict {
  /** 'free' means it does not use up a try, for example a spelling mistake. */
  result: 'right' | 'wrong' | 'free';
  /** What the player's code printed. */
  output?: string;
  /** What to tell the player. May contain HTML. */
  message?: string;
}

/** A game's review quiz. Leave it out and the game simply has no Review button. */
export interface Review {
  /** Sets the scene. */
  intro: string;
  /** Always visible while answering, for example which tables exist. */
  reference: string;
  /** Asked in this order, so put the most important question of each chapter first. */
  questions: Question[];
  check: (question: Question, typed: string) => Verdict;
}

/** What a tool is good for, for people who have never heard of it. Keep it short. */
export interface Why {
  /** These four are on the game's page. */
  title: string;
  what: string;
  who: string;
  after: string;
  /** One line for the end of each chapter: where that skill turns up in real life. */
  chapters: string[];
}
/**
 * One example for everything in the glossary: [something to type, what it does, when you would use it].
 * Some names are ideas, and not commands. Those have '' first, and an example in words.
 */
export type Example = [code: string, does: string, when: string];
export type Examples = Record<string, Example>;

/** What the front page knows about a game. The rest is loaded when somebody opens it. */
export interface Card {
  id: string;
  title: string;
  topic: string;
  /** For a part 2: the id of part 1. It is then left off the front page. */
  partOf?: string;
  /** Still being written: nothing links to it, but ?try=its-id opens it. */
  draft?: boolean;
  pitch: string;
  /** Dashboard theme, depending on how many chapters are finished. */
  theme: (finished: number) => string;
  /** The big picture. `lit(3)` says whether chapter 3 is finished. Only a part 1 needs it here. */
  poster?: Game['poster'];
  /** The front page shows the top of the picture. Set this when the best part is in the middle. */
  showMiddle?: boolean;
  /** Which part of the picture is on the card. */
  crop: string;
  /** How many chapters there are. */
  length: number;
}

export interface Game extends Card {
  /** 'line' is a terminal. 'code' is a multi-line editor. */
  mode: 'line' | 'code';
  /** Players can see it, but more chapters are coming. */
  growing?: boolean;
  /** Which song to play, if it is not the one with the same id. */
  song?: string;
  blurb: string;
  /** What runs out: Air, Battery, Backup... */
  meter: string;
  sheetTitle: string;
  counted: string;
  /** Said on the ending screen, about how real the commands are. */
  realNote: string;
  outOfMeter: [string, string];
  shareQuestion: string;
  /** The cheat sheet: { command: what it does }. */
  glossary: Record<string, string>;
  /** Glossary entries that are ideas, not something you type. */
  concepts?: string[];
  chapters: Record<number, Chapter>;
  /** What is this good for? */
  why: Why;
  /** The cheat sheet has one for every line of the glossary. */
  examples: Examples;
  /** The big picture. `lit(3)` says whether chapter 3 is finished. */
  poster: (lit: (chapter: number) => boolean, viewBox?: string) => string;
  /** Draws what each command does, over the picture. See engine/show.ts. */
  showsCommands?: boolean;
  /** On a phone, the drawing leaves after a while, because the picture behind it is needed. */
  briefDrawings?: boolean;
  /** Drawings for the game's own commands, next to the ones in engine/show.ts. */
  drawings?: Record<string, Draw>;
  wideCrop: string;
  /** The picture beside the terminal, redrawn after every action. */
  scene: () => string;
  prompt: () => string;
  currentGoal: () => [string, string];
  showHint: () => void;
  /** Handles what the player typed. */
  run: (input: string) => void;
  /** Facts carried between chapters that must be forgotten when a chapter restarts. */
  /** The words that the story explains: [what it means, why it matters]. See word() in print.ts. */
  words?: Words;
  /** Shows words right after a goal or a command. A story can also call word() itself. */
  wordsAt?: WordsAt;
  /** Called with what the player's code did, so that the picture can show it. */
  onRun?(result: any): void;
  forget?: Record<number, string[]>;
  /** Extra terminal commands for games that use the shared shell. */
  commands?: Record<string, (args: string[], stdin?: string) => string>;
  /** Terminal games: how many minutes every line takes in the story. */
  clock?: number;
  /** Terminal games: a friendly sentence about an error, if this game knows one. */
  explain?: (error: string) => string | undefined;
  /** What happens on sudo or rm. */
  onForbidden?: (command: string) => void;
  /** Loads anything big before the first chapter, such as the SQL engine. */
  prepare?: () => Promise<void>;
  /** The quiz about everything learned so far. */
  review?: Review;
  [extra: string]: any;
}

/** What we remember about one game between visits. */
export interface GameSave {
  done: Record<number, string[]>;
  cmds: string[];
  carry: Record<string, any>;
  run: { ch: number; log: string[]; carry: Record<string, any> } | null;
  open: boolean;
  /** The review quiz: how often each question was asked, what was missed, and the last score. */
  review: { asked: Record<string, number>; missed: string[]; last: [number, number] | null };
}

/** What happened: the command, where the player was, and the events that it sent to the story. */
export interface Shown {
  name: string;
  args: string[];
  from: string[];
  events: [string, any][];
  /** What the command printed. */
  text?: string;
}
/** Gives back [what it says, what it looks like], or nothing. `data` came with the event. */
export type Draw = (shown: Shown, data: any) => [says: string, picture: string] | undefined;

/** The word, what it means, why it matters, a tiny example, and what the example shows. */
export type Words = Record<string, [means: string, why: string, code: string, shows: string]>;
/** When a word appears: { chapter: { 'the goal, or the name of the command': ['word'] } } */
export type WordsAt = Record<number, Record<string, string[]>>;
