/** The command line, the code editor and the quick buttons. */
import { byId, calmMotion } from '../engine/dom';
import { game, history, state } from '../engine/state';
import { act, genericHint } from '../engine/story';
import { plainQuotes } from '../engine/text';
import { setUpEditor } from './editor';
import { showMore } from './screen';

let historyAt = 0;

/* ---------- code editor ---------- */
const editor = (): HTMLTextAreaElement => byId('code');
/** Makes the box as tall as its text, counting long lines that wrap. */
export function grow(box: HTMLTextAreaElement) {
  box.rows = 3;
  while (box.rows < 9 && box.scrollHeight > box.clientHeight + 4) box.rows++;
}
export function fillEditor(code: string) {
  editor().value = code;
  editor().scrollLeft = 0;
  grow(editor());
}
/** Types text at the cursor, then moves the cursor back by `back` letters. */
export function typeInto(box: HTMLTextAreaElement, text: string, back = 0) {
  const start = box.selectionStart;
  box.setRangeText(text, start, box.selectionEnd, 'end');
  box.selectionStart = box.selectionEnd = start + text.length - back;
  box.focus();
  grow(box);
}
const lineBeforeCursor = (box: HTMLTextAreaElement) =>
  box.value.slice(0, box.selectionStart).split('\n').pop()!;

/** The keys that make a text box feel like a code editor. */
export function editorKeys(event: KeyboardEvent, submit: () => void) {
  const box = event.target as HTMLTextAreaElement;
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
    event.preventDefault();
    submit();
  } else if (event.key === 'Enter') {
    event.preventDefault();
    const line = lineBeforeCursor(box);
    const deeper = /^python/.test(game.id) && /:\s*(#.*)?$/.test(line) ? '    ' : '';
    typeInto(box, '\n' + line.match(/^ */)![0] + deeper);
  } else if (event.key === 'Tab' && !event.shiftKey) {
    event.preventDefault();
    typeInto(box, '    ');
  } else if (event.key === 'Backspace' && box.selectionStart === box.selectionEnd) {
    if (/^( {4})+$/.test(lineBeforeCursor(box))) {
      event.preventDefault();
      box.setRangeText('', box.selectionStart - 4, box.selectionStart, 'end');
    }
  } else if (event.key === 'Escape') box.blur();
}

/** Buttons that type something different from their label: [text, cursor steps back]. */
const PAIRS: Record<string, [string, number]> = {
  'print()': ['print()', 1],
  '" "': ['""', 1],
  "' '": ["''", 1],
  '( )': ['()', 1],
  '[ ]': ['[]', 1],
  indent: ['    ', 0],
  'f""': ['f""', 1],
};

/** What a quick button types in the code editor: [text, cursor steps back]. */
export const chipText = (name: string): [string, number] =>
  PAIRS[name] || [game.id === 'sql' && /^\w+$/.test(name) ? name + ' ' : name, 0];

/** Commands that are complete by themselves, so no space is added after them. */
const COMPLETE =
  /^(ls.*|who|last|ps aux|cd .*|cat (plan|\/etc).*|chmod \+x .*|\.\/.*|find .*|ip addr|ip route|ss -tln|ufw (status|enable)|echo ".*|git (init|status|log|diff|add \.|branch)|.*\| wc -l)$/;

/* ---------- command line ---------- */
function commandKeys(event: KeyboardEvent) {
  const box: HTMLInputElement = byId('in');
  // Ctrl+C copies if something is selected. In a real terminal it stops the program, so here too.
  const nothing = box.selectionStart === box.selectionEnd;
  if (game.bash && event.ctrlKey && /^[czl]$/.test(event.key) && nothing) {
    event.preventDefault();
    box.value = '';
    if (event.key === 'l') act('clear');
    else if (state.running) act(event.key === 'c' ? '^C' : '^Z');
    return;
  }
  if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
    event.preventDefault();
    const move = event.key === 'ArrowUp' ? -1 : 1;
    historyAt = Math.max(0, Math.min(history.length, historyAt + move));
    box.value = history[historyAt] || '';
  }
  if (event.key === 'Tab' && !event.shiftKey && box.value.trim() && game.complete) {
    const completed = game.complete(box.value);
    if (completed == null) return;
    event.preventDefault();
    box.value = completed;
  }
}

/** Connects everything once, when the page opens. */
export function setUpInput() {
  setUpEditor();
  editor().oninput = () => grow(editor());
  editor().onkeydown = (event) => editorKeys(event, () => byId('cf').requestSubmit());
  byId('out').onscroll = showMore;
  byId('more').onclick = () => {
    const out = byId('out');
    out.scrollBy({ top: out.clientHeight * 0.8, behavior: calmMotion.matches ? 'auto' : 'smooth' });
  };
  byId('cf').onsubmit = (event: Event) => {
    event.preventDefault();
    // A line that starts with # means "a choice" in the log, so nudge comments over by one space.
    if (editor().value.trim()) act(editor().value.replace(/^#/, ' #'));
  };
  byId('in').onkeydown = commandKeys;
  byId('f').onsubmit = (event: Event) => {
    event.preventDefault();
    const text = plainQuotes(byId('in').value);
    byId('in').value = '';
    if (!text.trim() || text[0] === '#') return;
    history.push(text);
    historyAt = history.length;
    act(text);
  };
  byId('hint').onclick = () => {
    // The newest hint takes the place of the last one, so that they do not pile up.
    const out = byId('out');
    out.querySelectorAll('.hint').forEach((old: Element) => old.remove());
    const before = out.children.length;
    if (state.choice) genericHint();
    else game.showHint();
    [...out.children].slice(before).forEach((line: Element) => line.classList.add('hint'));
    out.scrollTop = out.scrollHeight;
  };
  byId('chips').onclick = (event: Event) => {
    const name = (event.target as HTMLElement).closest('button')?.textContent;
    if (!name) return;
    if (game.mode === 'code') {
      typeInto(editor(), ...chipText(name));
      return;
    }
    if (state.running) {
      act(name);
      return;
    }
    const box = byId('in');
    if (game.tightChips) {
      // Signs go where the cursor is, without spaces. Inside a pair of brackets, the cursor stays inside.
      const at = box.selectionStart ?? box.value.length;
      box.setRangeText(name, at, box.selectionEnd ?? at, 'end');
      const inside = at + name.length - (/^(\(\)|\[\])$/.test(name) ? 1 : 0);
      box.focus();
      box.setSelectionRange(inside, inside);
      return;
    }
    const before = box.value && !/[\s/]$/.test(box.value) ? box.value + ' ' : box.value;
    box.value = before + name + (COMPLETE.test(name) || /[" ]$/.test(name) ? '' : ' ');
    box.focus();
  };
}
