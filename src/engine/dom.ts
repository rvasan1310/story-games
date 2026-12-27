/** Small helpers for working with the page. */

/** Finds an element by id. Returns `any` so inputs and buttons are easy to use. */
export const byId = (id: string): any => document.getElementById(id);

export { escapeHtml } from './text';

export const wideScreen = matchMedia('(min-width:900px)');
export const calmMotion = matchMedia('(prefers-reduced-motion:reduce)');
