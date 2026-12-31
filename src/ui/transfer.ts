/** The "Use another device" window, where players copy or paste a save code. */
import { byId } from '../engine/dom';
import { addProgress, makeCode, readCode } from '../engine/save-code';
import { allSaves, writeSave } from '../engine/state';
import { loadGame, NoConnection } from '../games';

const message = (text: string) => (byId('tmsg').textContent = text);

async function openWindow() {
  byId('tpaste').value = '';
  message('');
  byId('tcode').value = '';
  byId('transfer').showModal();
  const started = Object.values(allSaves.games).some(({ done, cmds }) => done[1] || cmds.length);
  byId('tcopy').disabled = !started;
  if (!started) {
    byId('tcode').placeholder = 'Nothing to copy yet. Play a little first.';
    return;
  }
  try {
    byId('tcode').value = await makeCode(allSaves.games);
  } catch {
    byId('tcopy').disabled = true;
    message('This browser is too old to make a save code.');
  }
}

async function copy() {
  try {
    await navigator.clipboard.writeText(byId('tcode').value);
    message('Copied. Send it to yourself, then paste it on your other device.');
  } catch {
    byId('tcode').select();
    message('Press and hold the selected code to copy it.');
  }
}

/** `redraw` shows the front page or dashboard again, with the new progress. */
async function load(redraw: () => void) {
  const code = byId('tpaste').value.trim();
  if (!code) return message('Paste a code first.');
  try {
    const found = await readCode(code, loadGame);
    for (const [id, progress] of Object.entries(found)) addProgress(allSaves.games[id], progress);
    writeSave();
    redraw();
    byId('tpaste').value = '';
    message('Your progress is here. Anything you had on this device is still here too.');
  } catch (problem) {
    if (problem instanceof NoConnection)
      return message('No connection. Your code is fine: try again in a moment.');
    message('That code does not work. Copy all of it, from STORY1 to the very end.');
  }
}

/** Connects the buttons once, when the page opens. */
export function setUpTransfer(redraw: () => void) {
  for (const button of document.querySelectorAll<HTMLElement>('.move')) button.onclick = openWindow;
  byId('tcopy').onclick = copy;
  byId('tload').onclick = () => load(redraw);
  byId('tclose').onclick = () => byId('transfer').close();
}
