/** Plays the soundtrack and the small beeps. The songs themselves are in songs.ts. */
import { byId } from '../dom';
import { mixer } from './sound-kit';
import { songs } from './songs';
import { allSaves, game, replaying, state, writeSave } from '../state';

let audio: AudioContext | null = null;
let playing: any = null;
let playingId: string | null = null;
let loop: ReturnType<typeof setInterval> | undefined;

const wanted = () => allSaves.music !== false;

/** What the songs get to know about the game. Dashboards get a calm, full version. */
function mood() {
  const chapter = game.chapters[state.chapter];
  if (byId('app').hidden || !chapter)
    return { home: true, chapter: 3, meter: 60, lit: true, tense: false, ok: 6, layer: 3 };
  return {
    home: false,
    chapter: state.chapter,
    meter: state.meter,
    lit: state.lit,
    tense: !!chapter.tense,
    ok: Object.values(state.nodes || {}).filter((x) => x === 'ok').length,
    layer: Math.min(5, 1 + (state.step >> 1)),
  };
}

function fadeOut(song: any) {
  if (!song) return;
  const now = song.x.currentTime;
  song.out.gain.cancelScheduledValues(now);
  song.out.gain.setTargetAtTime(0, now, 0.3);
  setTimeout(() => {
    song.live.forEach((source: any) => {
      try {
        source.stop();
      } catch {
        /* already stopped */
      }
    });
    song.out.disconnect();
  }, 1600);
}

function stopMusic() {
  clearInterval(loop);
  fadeOut(playing);
  playing = null;
  playingId = null;
}

function startMusic(id: string, context: AudioContext) {
  playingId = id;
  const song = songs[id];
  const mix = (playing = mixer(context, 0.0001));
  mix.out.gain.setTargetAtTime(song.volume, context.currentTime, 0.8);
  song.start(mix);
  let step = 0;
  let time = context.currentTime + 0.15;
  // Notes are planned a little ahead of time, so the music stays steady while the page is busy.
  loop = setInterval(() => {
    if (context.state !== 'running') return;
    if (time < context.currentTime) time = context.currentTime + 0.05;
    while (time < context.currentTime + 0.6) {
      const now = mood();
      const length = song.stepLength(now);
      song.play(mix, step++, time, now, length);
      time += length;
    }
  }, 120);
}

const ICON_ON = 'M16 8.5q3.5 3.5 0 7M18.5 5.5q6.5 6.5 0 13';
const ICON_OFF = 'M16 9l6 6M22 9l-6 6';
function drawButtons() {
  document.querySelectorAll<HTMLElement>('.snd').forEach((button) => {
    button.setAttribute('aria-pressed', String(wanted()));
    button.setAttribute('aria-label', wanted() ? 'Turn music off' : 'Turn music on');
    button.title = wanted() ? 'Music is on' : 'Music is off';
    button.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3 9h4l6-5v16l-6-5H3z" fill="currentColor"/><path d="${wanted() ? ICON_ON : ICON_OFF}" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>`;
    // Nothing plays on the front page, so there the button has to say what it does.
    if (button.closest('#hub')) button.append(wanted() ? 'Music on' : 'Music off');
  });
}

/** Call after every screen change: plays the right song, or none. */
export function sync() {
  drawButtons();
  const id = wanted() && byId('hub').hidden ? game.song || game.id : null;
  if (id === playingId && (!id || audio?.state === 'running')) return;
  if (!id) return stopMusic();
  // Browsers only allow sound after the player has clicked or typed something.
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
  try {
    audio ??= new AudioContext();
  } catch {
    return;
  }
  if (audio.state !== 'running') audio.resume().catch(() => {});
  if (id === playingId) return;
  stopMusic();
  startMusic(id, audio);
}

/** Phones only allow sound during a tap. Call this in the tap, if the music itself starts a little later. */
export function wakeAudio() {
  if (!wanted()) return;
  try {
    audio ??= new AudioContext();
    if (audio.state !== 'running') audio.resume().catch(() => {});
  } catch {
    /* this browser has no sound */
  }
}

/** A tiny sound effect. Silent when music is off or a saved chapter is loading. */
export function beep(
  frequency: number,
  length = 0.08,
  type: OscillatorType = 'square',
  volume = 0.03,
) {
  if (!audio || !wanted() || audio.state !== 'running' || replaying) return;
  const source = audio.createOscillator();
  const gain = audio.createGain();
  source.type = type;
  source.frequency.value = frequency;
  gain.gain.setValueAtTime(volume * 0.5, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + length);
  source.connect(gain).connect(audio.destination);
  source.start();
  source.stop(audio.currentTime + length);
}

/** Connects the music buttons once, when the page opens. */
export function setUpMusic() {
  document.addEventListener('visibilitychange', () => {
    if (!audio) return;
    if (document.hidden) audio.suspend();
    else if (wanted() && playingId) audio.resume();
  });
  for (const event of ['pointerup', 'keydown'])
    addEventListener(event, () => {
      if (wanted() && audio?.state !== 'running') setTimeout(sync);
    });
  document.addEventListener('click', (event) => {
    if (!(event.target as HTMLElement).closest('.snd')) return;
    allSaves.music = !wanted();
    writeSave();
    sync();
  });
}
