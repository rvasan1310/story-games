/** Shapes that move, for the pictures. The movements are in styles/moving.css. */
const later = (seconds: number) => `style="animation-delay:-${seconds}s"`;

/** Somebody who breathes and looks around. Not everybody at the same time. */
export function person(x: number, y: number, coat: string, tall = 1, hat = 'deep') {
  const off = (x % 17) / 3;
  return `<g transform="translate(${x} ${y}) scale(${tall})"><path d="M-26 8v-82q26-26 52 0V8z" class="breathe" ${later(off)} fill="var(--${coat})"/><g class="breathe" ${later(off)}><g class="nod" ${later(off * 2)}><circle cy="-98" r="20" fill="#f0cfb6"/><path d="M-22-104q2-22 22-22t22 22z" fill="var(--${hat})"/></g></g><path d="M-30 0h60v10h-60z" fill="none"/></g>`;
}

export const fish = (x: number, y: number, far = 20, slow = 9, colour = 'lit') =>
  `<path class="swim" style="--far:${far}px;--slow:${slow}s;animation-delay:-${(x % 7) + (y % 3)}s" d="M${x} ${y}q22-24 46 0q-24 24-46 0zM${x + 44} ${y}l16-12v24z" fill="var(--${colour})"/>`;

/** Bubbles, or steam: they go up one after the other. */
export const bubbles = (x: number, y: number, count = 4, colour = 'soft', size = 6) =>
  [...Array(count)]
    .map(
      (_, i) =>
        `<circle class="bubble" ${later(i * (4.5 / count))} cx="${x + ((i * 13) % 24) - 12}" cy="${y}" r="${size - (i % 3) * 1.5}" fill="var(--${colour})"/>`,
    )
    .join('');
