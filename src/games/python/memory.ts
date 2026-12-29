/**
 * The panel over the picture: what Python remembers after the player's code has run.
 * Every variable is a box with its name, its type and its value.
 */
import { byId } from '../../engine/dom';
import { openPanel } from '../../engine/show';
import { replaying } from '../../engine/state';
import { escapeHtml } from '../../engine/text';
import { showValue } from './values';

const TYPES: Record<string, string> = {
  str: 'string',
  int: 'integer',
  bool: 'boolean',
  dict: 'dictionary',
  NoneType: 'nothing',
};
const cut = (text: string, most: number) =>
  text.length > most ? text.slice(0, most - 1) + '…' : text;

/** Lists show every item with its index under it, and so do short words when `letters` is on. */
function cells(items: string[]): string {
  const shown = items.slice(0, 7);
  const more = items.length - shown.length;
  return `<span class="cells">${shown.map((item, i) => `<span>${escapeHtml(cut(item, 9))}<small>${i}</small></span>`).join('')}${more > 0 ? `<span>+${more}</span>` : ''}</span>`;
}

function box({ name, type, value, text }: any, letters: boolean) {
  const picture = Array.isArray(value)
    ? cells(value.map(showValue))
    : letters && type === 'str' && value.length > 1 && value.length <= 7
      ? cells([...value])
      : `<span class="value">${escapeHtml(cut(type === 'str' ? showValue(value) : text, 34))}</span>`;
  return `<span class="box"><small><b>${escapeHtml(cut(name, 16))}</b> ${TYPES[type] || type}</small>${picture}</span>`;
}

export function showMemory(result: any, letters = false) {
  const all: any[] = result.vars();
  if (replaying || !all.length) return;
  const boxes = all.slice(-4).map((variable) => box(variable, letters));
  openPanel('What Python remembers now:', `<div class="boxes">${boxes.join('')}</div>`);
  // On a small screen, the newest variables are the ones to keep.
  const panel = byId('show');
  while (
    panel.querySelectorAll('.box').length > 1 &&
    panel.offsetHeight + 14 > byId('scene').offsetHeight
  )
    panel.querySelector('.box').remove();
}
