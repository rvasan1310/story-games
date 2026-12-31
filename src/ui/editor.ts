/**
 * nano and vim, over the story. The bash games open it with state.editor, see engine/bash.
 *
 * Saving sends "^O" and the text to the game, and closing sends "^X". That way both are in the
 * log, and a saved game can play them again.
 */
import { byId, escapeHtml } from '../engine/dom';
import { state } from '../engine/state';
import { act } from '../engine/story';
import { plainQuotes } from '../engine/text';
import type { Task } from '../types';

/** What a good file looks like. For Git it can depend on the codes of the commits. */
const goodFile = ({ fill }: Task) => (typeof fill === 'function' ? fill() : fill) || '';
let openFor: object | null = null;
let mode: 'normal' | 'insert' = 'insert';
let keys = '';
const box = (): HTMLTextAreaElement => byId('etext');
const changed = () => box().value !== state.editor.text;
const status = (text: string) => (byId('estate').textContent = text);

/** Called after every action. Opens or closes the editor if that is needed. */
export function drawEditor() {
  const editor = state.editor;
  byId('edit').hidden = !editor;
  if (!editor || openFor === editor) return void (openFor = editor || null);
  openFor = editor;
  const vim = editor.program === 'vim';
  byId('edit').className = editor.program;
  byId('ename').textContent = `${vim ? 'vim' : 'GNU nano'}   ${editor.name}`;
  byId('egoal').textContent = state.task?.goal || '';
  box().value = editor.text;
  byId('ehelp').hidden = true;
  setMode(vim ? 'normal' : 'insert');
  if (!vim) status(editor.isNew ? 'New File' : `Read ${editor.text.split('\n').length - 1} lines`);
  box().selectionStart = box().selectionEnd = 0;
  setTimeout(() => box().focus());
}

function setMode(next: typeof mode) {
  const vim = state.editor.program === 'vim';
  mode = next;
  keys = '';
  box().readOnly = vim && mode === 'normal';
  if (vim) status(mode === 'insert' ? '-- INSERT --' : `"${state.editor.name}"`);
  const buttons: [string, string][] = !vim
    ? [
        ['save', '^O Save'],
        ['close', '^X Exit'],
      ]
    : mode === 'insert'
      ? [['escape', 'Esc']]
      : [
          ['insert', 'i  insert'],
          [':wq', ':wq'],
          [':w', ':w'],
          [':q!', ':q!'],
        ];
  if (state.task?.fill) buttons.push(['help', 'Hint']);
  byId('ekeys').innerHTML = buttons
    .map(([does, label]) => `<button type="button" data-does="${does}">${label}</button>`)
    .join('');
}

const save = (then = '') => act(`^O${then}\n${plainQuotes(box().value)}`);

function close() {
  if (!changed()) return act('^X');
  status('Save modified buffer?');
  byId('ekeys').innerHTML =
    '<button type="button" data-does="yes">Y  Yes</button><button type="button" data-does="no">N  No</button><button type="button" data-does="cancel">^C Cancel</button>';
}
/** :w, :q, :wq, :q! and :x */
function colon(command: string) {
  if (command === ':wq' || command === ':x') return save('X');
  if (command === ':w') {
    save();
    return status(`"${state.editor.name}" written`);
  }
  if (command === ':q!' || (command === ':q' && !changed())) return act('^X');
  if (command === ':q') return status('E37: No write since last change (add ! to override)');
  status(`E492: Not an editor command: ${command.slice(1)}`);
}

function press(does: string) {
  if (does === 'save') {
    save();
    status(`Wrote ${box().value.replace(/\n$/, '').split('\n').length} lines`);
  } else if (does === 'close') close();
  else if (does === 'yes') save('X');
  else if (does === 'no') act('^X');
  else if (does === 'cancel') {
    setMode(mode);
    status('Cancelled');
  } else if (does === 'insert' || does === 'escape')
    setMode(does === 'insert' ? 'insert' : 'normal');
  else if (does === 'help') {
    byId('ehelp').innerHTML =
      `The file could look like this:<pre>${escapeHtml(goodFile(state.task))}</pre>`;
    byId('ehelp').hidden = false;
  } else if (does[0] === ':') colon(does);
  if (state.editor) box().focus();
}

/** The keys that people know from the real ones. */
function editorKey(event: KeyboardEvent) {
  const { key } = event;
  const stop = (does: () => void) => {
    event.preventDefault();
    does();
  };
  if (state.editor.program === 'nano') {
    const asking = byId('ekeys').querySelector('[data-does=yes]');
    if (asking && /^[ynYN]$/.test(key)) return stop(() => press(/y/i.test(key) ? 'yes' : 'no'));
    if (!event.ctrlKey) {
      if (key === 'Tab' && !event.shiftKey)
        stop(() => box().setRangeText('    ', box().selectionStart, box().selectionEnd, 'end'));
      return;
    }
    if (key === 'o' || key === 's') stop(() => press('save'));
    if (key === 'x') stop(() => press('close'));
    if (key === 'c' && asking) stop(() => press('cancel'));
    return;
  }
  if (mode === 'insert') {
    if (key === 'Escape') stop(() => setMode('normal'));
    return;
  }
  if (event.ctrlKey || event.metaKey) return;
  // In normal mode every letter is a command.
  if (keys[0] === ':') {
    if (key === 'Enter') return stop(() => (colon(keys), (keys = '')));
    if (key === 'Escape') return stop(() => setMode('normal'));
    keys = key === 'Backspace' ? keys.slice(0, -1) : key.length === 1 ? keys + key : keys;
    return stop(() => status(keys || `"${state.editor.name}"`));
  }
  if (key === ':') return stop(() => status((keys = ':')));
  if (key === 'i' || key === 'a' || key === 'o') return stop(() => setMode('insert'));
  if (key === 'd') {
    if (keys !== 'd') return stop(() => (keys = 'd'));
    return stop(() => {
      const { value, selectionStart } = box();
      const from = value.lastIndexOf('\n', selectionStart - 1) + 1;
      const end = value.indexOf('\n', from);
      box().value = value.slice(0, from) + (end < 0 ? '' : value.slice(end + 1));
      box().selectionStart = box().selectionEnd = from;
      keys = '';
    });
  }
  if (key.length === 1)
    stop(() => status('Every letter is a command now. Press i to type, or :q! to get out.'));
}

export function setUpEditor() {
  byId('etext').onkeydown = editorKey;
  byId('ekeys').onclick = (event: Event) => {
    const does = (event.target as HTMLElement).closest('button')?.dataset.does;
    if (does) press(does);
  };
}
