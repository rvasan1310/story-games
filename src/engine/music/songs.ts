/**
 * One soundtrack per game.
 *
 * - `volume`  how loud the whole song is
 * - `stepLength(s)`  seconds per step, so songs can speed up
 * - `start(m)`  sounds that never stop, like rain
 * - `play(m, n, t, s, d)`  called for every step: n is the step number, t the time, d the step length
 *
 * `s` describes the game: chapter, meter, and so on. That is how the music reacts.
 */
import { bed, dice, drone, hiss, hz, swell, tone } from './sound-kit';
export const songs: Record<string, any> = {
  /* Wake up, Pod 7: engine hum and a heartbeat that quickens as the air runs out. Warmer once the reactor is on */
  linux: {
    volume: 0.8,
    stepLength: (s) => 60 / (60 + (s.meter < 40 ? (40 - s.meter) * 1.2 : 0)) / 4,
    start(m) {
      drone(m, hz(38), 0.05);
      bed(m, 'lowpass', 190, 1, 0.1, 0.35, 0.07);
    },
    play(m, n, t, s, d) {
      const b = n % 16,
        k = (n >> 5) % 4,
        dark = [
          [38, 57, 62, 65],
          [34, 58, 62, 65],
          [31, 58, 62, 67],
          [33, 57, 61, 64],
        ],
        warm = [
          [41, 57, 60, 65],
          [36, 55, 60, 64],
          [38, 57, 62, 65],
          [34, 58, 62, 65],
        ],
        C = (s.lit && !s.tense ? warm : dark)[k];
      if (n % 32 === 0)
        C.forEach((x, i) =>
          swell(m, t, hz(x), d * 32, i ? 0.04 : 0.045, s.lit && !s.tense ? 1500 : 900),
        );
      const h = 0.13 + (s.meter < 40 ? 0.08 : 0),
        beat = (v, f) => {
          tone(m, t, f, 0.34, v, { to: f * 0.5, wet: 0.15 });
          tone(m, t, f * 2.1, 0.1, v * 0.45, { type: 'triangle', to: f, wet: 0.1 });
        };
      if (b === 0) beat(h, 96);
      if (b === 3) beat(h * 0.65, 84);
      if ([10, 22, 27].includes(n % 32) && dice(n) > 0.35) {
        const P = [C[1] + 24, C[2] + 12, C[3] + 12, C[2] + 24];
        tone(m, t, hz(P[(dice(n + 5) * 4) | 0]), 3.4, 0.075, { a: 0.004, wet: 0.9, echo: 0.5 });
      }
      if (s.lit && !s.tense && n % 2 === 0)
        tone(m, t, hz(C[1 + ((n / 2) % 3)] + 12), 0.8, 0.05, {
          type: 'triangle',
          wet: 0.6,
          echo: 0.3,
        });
      if (s.tense && n % 2 === 0)
        tone(m, t, hz(C[0]), 0.22, b % 8 ? 0.07 : 0.11, { type: 'sawtooth', cut: 340, wet: 0.1 });
    },
  },
  /* Pip and the Storm: rain, and a music box that begins with two notes and learns the rest of its tune chapter by chapter */
  python: {
    volume: 1.35,
    stepLength: (s) => (s.meter < 25 ? 0.36 : 0.29),
    start(m) {
      bed(m, 'highpass', 2600, 0.4, 0.011, 0.3, 0.11);
      bed(m, 'bandpass', 420, 1.2, 0.05, 0.7, 0.06);
    },
    play(m, n, t, s, d) {
      const T = [
          [86, 0, 0, 83, 0, 0],
          [86, 0, 0, 83, 0, 0],
          [79, 0, 83, 86, 0, 0],
          [84, 0, 0, 81, 0, 0],
          [88, 0, 86, 83, 0, 0],
          [86, 0, 84, 81, 0, 0],
          [83, 0, 81, 79, 0, 0],
          [0, 0, 0, 0, 0, 0],
        ],
        H = [
          [43, 59, 62],
          [40, 59, 64],
          [43, 59, 62],
          [45, 60, 64],
          [48, 60, 64],
          [50, 60, 66],
          [43, 59, 62],
          [43, 59, 62],
        ];
      const len = s.chapter === 1 ? 2 : s.chapter === 2 ? 4 : 8,
        bar = (n / 6) | 0,
        q = bar % 8,
        i = n % 6,
        mel = q < len ? T[q][i] : 0,
        box = (x, v) => {
          tone(m, t, hz(x), 2.8, v, { a: 0.003, wet: 0.7, echo: 0.25 });
          tone(m, t, hz(x) * 3.98, 0.35, v * 0.22, { a: 0.002, wet: 0.5 });
        };
      if (mel && !(s.chapter === 1 && bar % 4 > 1)) box(mel, 0.085);
      const h = H[q];
      if (s.chapter > 1 || bar % 2 === 0) {
        if (i === 0) tone(m, t, hz(h[0]), 2.6, 0.12, { type: 'triangle', cut: 500, wet: 0.3 });
      }
      if (s.chapter > 2 && (i === 2 || i === 4))
        tone(m, t, hz(h[i / 2]), 1.4, 0.04, { type: 'triangle', wet: 0.5 });
      if (s.chapter > 1 && n % 12 === 0)
        h.slice(1).forEach((x) =>
          swell(m, t, hz(x), d * 12, s.chapter > 3 ? 0.017 : 0.01, 900, 'triangle'),
        );
      if (s.chapter === 5 && mel && q > 3) box(mel - 12, 0.045);
    },
  },
  /* The City Goes Dark: a slow late-night beat. Another layer joins each time part of the city comes back */
  net: {
    volume: 1.35,
    stepLength: () => 60 / 74 / 4,
    start(m) {
      bed(m, 'lowpass', 240, 0.7, 0.035, 0.4, 0.05);
    },
    play(m, n, t, s, d) {
      const b = n % 16,
        k = (n >> 4) % 4,
        e = s.ok,
        sw = b % 2 ? d * 0.28 : 0,
        C = [
          [51, 55, 58, 62],
          [48, 51, 55, 60],
          [51, 56, 60, 67],
          [53, 59, 62, 65],
        ][k],
        R = [36, 32, 29, 31][k];
      t += sw;
      const keys = (x, l, v) => {
        tone(m, t, hz(x), l, v, { a: 0.008, wet: 0.45 });
        tone(m, t, hz(x) * 2, l * 0.45, v * 0.3, { a: 0.004, wet: 0.3 });
      };
      if (b === 0) C.forEach((x, i) => keys(x, 5.5, 0.06));
      if (b === 10 && e > 1) C.slice(1).forEach((x) => keys(x, 3, 0.035));
      if (dice(n * 3) > 0.86) hiss(m, t, 0.012, 0.02, 3500);
      if (e > 2 && b % 2 === 0)
        hiss(m, t, b % 8 === 4 ? 0.09 : 0.035, 0.022 + dice(n) * 0.01, 7500);
      if (e > 3) {
        if (b === 0 || b === 10 || (b === 7 && k === 3))
          tone(m, t, 120, 0.26, 0.22, { to: 50, wet: 0.05 });
        if (b === 4 || b === 12) {
          hiss(m, t, 0.16, 0.075, 1700, 'bandpass');
          tone(m, t, 185, 0.09, 0.06, { to: 120, wet: 0.2 });
        }
      }
      if (e > 4 && (b === 0 || b === 7 || b === 10))
        tone(m, t, hz(R + (b === 10 ? 7 : 0)), 0.8, 0.14, {
          type: 'triangle',
          cut: 700,
          wet: 0.05,
        });
      if (e > 5 || s.home) {
        const M = {
          0: [4, 75],
          1: [0, 72],
          2: [6, 70],
          3: [2, 74],
          4: [4, 79],
          5: [8, 75],
          6: [0, 72],
          7: [6, 67],
        }[(n >> 4) % 8];
        if (M && b === (M[0] * 2) % 16)
          tone(m, t, hz(M[1]), 1.4, 0.05, { type: 'triangle', a: 0.02, wet: 0.8, echo: 0.45 });
      }
      if (e < 3 && b === 8 && k % 2) tone(m, t, hz(86), 1.8, 0.022, { wet: 1, echo: 0.6 });
    },
  },

  /* One Night, Twice: a ticking clock, a walking bass and a vibraphone, in five beats instead of four */
  git: {
    volume: 1.7,
    stepLength: () => 0.26,
    start(m) {
      bed(m, 'bandpass', 900, 0.6, 0.012, 0.4, 0.09);
    },
    play(m, n, t, s) {
      const beat = n % 10,
        bar = Math.floor(n / 10) % 4;
      const bass = [
        [38, 41, 45, 44, 43],
        [36, 40, 43, 42, 41],
        [34, 38, 41, 40, 39],
        [33, 37, 40, 43, 37],
      ][bar];
      const chord = [
        [53, 57, 60],
        [52, 55, 58],
        [50, 53, 57],
        [49, 55, 58],
      ][bar];
      hiss(m, t, 0.02, beat % 2 ? 0.02 : 0.05, beat % 2 ? 5200 : 3600);
      if (beat % 2 === 0)
        tone(m, t, hz(bass[beat / 2]), 0.5, 0.15, { type: 'triangle', cut: 620, wet: 0.12 });
      if (beat === 0 || beat === 5)
        chord.forEach((x) =>
          tone(m, t + (beat ? 0.13 : 0), hz(x), 2.2, 0.026, { a: 0.01, wet: 0.6 }),
        );
      if (s.layer > 1 && [1, 4, 6, 9].includes(beat) && dice(n * 7) > 0.45) {
        const note = chord[Math.floor(dice(n) * 3)] + 12 + (dice(n + 3) > 0.7 ? 12 : 0);
        tone(m, t, hz(note), 2.4, 0.055, { a: 0.003, wet: 0.8, echo: 0.3 });
        tone(m, t, hz(note) * 4, 0.3, 0.01, { wet: 0.5 });
      }
      if (s.layer > 3 && beat === 8) hiss(m, t, 0.22, 0.03, 2600, 'bandpass');
    },
  },

  /* The Guest in 313: a waltz on a celesta, with a voice that slides between notes like something in the pipes */
  sql: {
    volume: 1.8,
    stepLength: (s) => (s.chapter === 5 ? 0.27 : 0.3),
    start(m) {
      bed(m, 'lowpass', 210, 0.8, 0.05, 0.5, 0.07);
    },
    play(m, n, t, s, d) {
      const beat = n % 6,
        bar = Math.floor(n / 6) % 8;
      const chords = [
        [45, 60, 64],
        [45, 60, 64],
        [41, 57, 60],
        [41, 57, 60],
        [38, 57, 62],
        [38, 57, 62],
        [40, 56, 62],
        [40, 56, 59],
      ][bar];
      const tune = [
        [76, 0, 0, 0, 72, 0],
        [74, 0, 72, 0, 71, 0],
        [72, 0, 0, 0, 69, 0],
        [0, 0, 0, 0, 0, 0],
        [77, 0, 0, 0, 74, 0],
        [76, 0, 74, 0, 72, 0],
        [71, 0, 0, 0, 68, 0],
        [0, 0, 71, 0, 0, 0],
      ][bar];
      if (beat === 0)
        tone(m, t, hz(chords[0]), 1.6, 0.13, { type: 'triangle', cut: 480, wet: 0.3 });
      if (beat === 2 || beat === 4)
        chords
          .slice(1)
          .forEach((x) => tone(m, t, hz(x), 0.7, 0.03, { type: 'triangle', wet: 0.4 }));
      if (tune[beat] && (s.layer > 1 || bar < 2)) {
        tone(m, t, hz(tune[beat]), 2.6, 0.075, { a: 0.003, wet: 0.8, echo: 0.25 });
        tone(m, t, hz(tune[beat]) * 3.01, 0.5, 0.014, { a: 0.002, wet: 0.6 });
      }
      if (s.layer > 2 && n % 24 === 12)
        tone(m, t, hz(chords[1] + 24), d * 11, 0.028, {
          a: 0.6,
          to: hz(chords[2] + 24),
          wet: 1,
          echo: 0.5,
        });
      if (s.chapter > 3 && beat === 0 && bar % 2 === 0)
        chords.slice(1).forEach((x) => swell(m, t, hz(x), d * 12, 0.014, 900, 'triangle'));
    },
  },

  /* Something Is Loose: marimba, shakers and a bouncy bass. It gets busier as the chapter goes on */
  cyber: {
    volume: 1.6,
    stepLength: (s) => (s.chapter === 5 ? 0.135 : 0.155),
    start(m) {
      bed(m, 'bandpass', 3400, 3, 0.008, 0.8, 0.21);
    },
    play(m, n, t, s) {
      const beat = n % 16,
        bar = Math.floor(n / 16) % 4;
      const root = [45, 41, 48, 43][bar];
      const scale = [0, 3, 5, 7, 10, 12];
      const pattern = [0, -1, 3, -1, 2, 3, -1, 4, -1, 3, 2, -1, 3, -1, 1, -1][beat];
      if (pattern >= 0) {
        const note = root + 12 + scale[pattern];
        tone(m, t, hz(note), 0.42, 0.085, { a: 0.002, wet: 0.35 });
        tone(m, t, hz(note) * 3.9, 0.07, 0.028, { a: 0.001, wet: 0.2 });
      }
      if (beat % 4 === 0 || beat === 6 || beat === 14)
        tone(m, t, hz(root - 12 + (beat === 6 ? 7 : 0)), 0.34, 0.15, {
          type: 'triangle',
          cut: 560,
          wet: 0.08,
        });
      if (s.layer > 1)
        hiss(m, t, beat % 4 === 2 ? 0.07 : 0.03, beat % 4 === 2 ? 0.03 : 0.013, 6200);
      if (s.layer > 2 && (beat === 4 || beat === 12)) {
        tone(m, t, 320, 0.11, 0.06, { to: 190, wet: 0.35 });
        hiss(m, t, 0.06, 0.03, 1500, 'bandpass');
      }
      if (s.layer > 3 && bar % 2 && [3, 6, 10].includes(beat))
        tone(m, t, hz(root + 24 + scale[Math.floor(dice(n) * 5)]), 0.9, 0.045, {
          a: 0.004,
          wet: 0.7,
          echo: 0.4,
        });
    },
  },

  /* The Lemon Cake Incident: a small street band. Plucked strings, an accordion, and a triangle when it gets busy */
  cloud: {
    volume: 1.7,
    stepLength: (s) => (s.chapter === 5 ? 0.15 : 0.172),
    start(m) {
      bed(m, 'lowpass', 520, 0.6, 0.012, 0.5, 0.11);
    },
    play(m, n, t, s, d) {
      const beat = n % 12,
        bar = Math.floor(n / 12) % 8;
      const night = s.chapter === 4;
      const [bass, ...chord] = (
        night
          ? [
              [38, 57, 60, 65],
              [38, 57, 60, 65],
              [43, 58, 62, 67],
              [43, 58, 62, 67],
              [36, 58, 60, 64],
              [36, 58, 60, 64],
              [33, 57, 61, 64],
              [33, 57, 61, 64],
            ]
          : [
              [41, 57, 60, 65],
              [41, 57, 60, 65],
              [46, 58, 62, 65],
              [46, 58, 62, 65],
              [43, 58, 62, 67],
              [36, 58, 60, 64],
              [41, 57, 60, 65],
              [36, 58, 60, 64],
            ]
      )[bar];
      const tune = [
        [77, 0, 0, 76, 0, 77, 81, 0, 0, 0, 0, 0],
        [0, 0, 0, 79, 0, 77, 76, 0, 0, 72, 0, 0],
        [74, 0, 0, 0, 0, 77, 82, 0, 0, 0, 0, 0],
        [81, 0, 0, 79, 0, 0, 77, 0, 0, 0, 0, 0],
        [79, 0, 0, 77, 0, 74, 70, 0, 0, 0, 0, 0],
        [72, 0, 0, 76, 0, 0, 79, 0, 0, 0, 0, 0],
        [77, 0, 0, 0, 0, 0, 72, 0, 0, 69, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      ][bar];
      if (beat === 0 || beat === 6)
        tone(m, t, hz(beat ? bass + 7 : bass), 0.5, 0.15, {
          type: 'triangle',
          cut: 620,
          wet: 0.12,
        });
      if ([2, 5, 8, 11].includes(beat))
        chord.forEach((x, i) =>
          tone(m, t + i * 0.008, hz(x), 0.22, 0.03, { type: 'triangle', a: 0.003, wet: 0.25 }),
        );
      if (tune[beat] && (s.layer > 1 || bar < 4)) {
        const note = tune[beat] - (night ? 12 : 0);
        for (const det of [-6, 7])
          tone(m, t, hz(note), d * 3.4, 0.024, {
            type: 'sawtooth',
            a: 0.03,
            cut: 1900,
            wet: 0.45,
            det,
          });
      }
      if (s.layer > 2 && beat % 3 === 2) hiss(m, t, 0.05, 0.02, 7000);
      if (s.layer > 3 && beat === 0 && bar % 2)
        tone(m, t, 4186, 1.2, 0.012, { a: 0.002, wet: 0.8 });
    },
  },

  /* The Elephant in the Box: a waltz on a small, slightly broken fairground organ */
  docker: {
    volume: 1.7,
    stepLength: (s) => (s.chapter === 5 ? 0.19 : 0.215),
    start(m) {
      bed(m, 'lowpass', 420, 0.5, 0.012, 0.4, 0.09);
    },
    play(m, n, t, s, d) {
      const beat = n % 6,
        bar = Math.floor(n / 6) % 16;
      const [bass, ...chord] = [
        [45, 60, 64, 69],
        [40, 60, 64, 69],
        [38, 62, 65, 69],
        [45, 62, 65, 69],
        [40, 59, 64, 68],
        [47, 59, 62, 68],
        [45, 60, 64, 69],
        [45, 60, 64, 69],
        [41, 60, 65, 69],
        [48, 60, 65, 69],
        [43, 59, 62, 67],
        [38, 59, 62, 67],
        [48, 60, 64, 67],
        [45, 60, 64, 69],
        [40, 59, 62, 68],
        [40, 59, 62, 68],
      ][bar];
      const tune = [
        [76, 0, 0, 0, 77, 76],
        [72, 0, 0, 0, 0, 0],
        [77, 0, 0, 0, 79, 77],
        [74, 0, 0, 0, 0, 0],
        [80, 0, 0, 0, 81, 80],
        [77, 0, 76, 0, 74, 0],
        [76, 0, 0, 0, 0, 0],
        [0, 0, 69, 0, 72, 0],
        [81, 0, 0, 0, 79, 77],
        [81, 0, 0, 0, 0, 0],
        [79, 0, 0, 0, 77, 76],
        [79, 0, 0, 0, 0, 0],
        [76, 0, 77, 0, 79, 0],
        [81, 0, 76, 0, 72, 0],
        [71, 0, 0, 0, 74, 0],
        [68, 0, 0, 0, 0, 0],
      ][bar];
      if (beat === 0) tone(m, t, hz(bass), 0.7, 0.15, { type: 'triangle', cut: 560, wet: 0.15 });
      if (beat === 2 || beat === 4)
        for (const x of chord)
          tone(m, t, hz(x), 0.2, 0.017, { type: 'square', a: 0.008, cut: 1300, wet: 0.3 });
      if (tune[beat] && (s.layer > 1 || bar < 8))
        // The two pipes are not quite in tune, like every fairground organ.
        for (const det of [-9, 8])
          tone(m, t, hz(tune[beat]), d * (beat ? 1.7 : 3.4), 0.021, {
            type: 'square',
            a: 0.02,
            cut: 2100,
            wet: 0.5,
            det,
          });
      if (s.layer > 2 && beat === 0 && bar % 4 === 3) hiss(m, t, 0.5, 0.012, 5200);
      if (s.layer > 3 && beat === 4)
        tone(m, t, hz(chord[2] + 24), 0.7, 0.012, { a: 0.002, wet: 0.7 });
    },
  },

  /* The Room of Lost Letters: a piano behind a door, a slow clock, and rain */
  regex: {
    volume: 1.8,
    stepLength: () => 0.24,
    start(m) {
      bed(m, 'bandpass', 2400, 0.5, 0.01, 0.3, 0.07);
    },
    play(m, n, t, s) {
      const beat = n % 16,
        bar = Math.floor(n / 16) % 8;
      const [bass, a, b, c] = [
        [43, 59, 62, 66],
        [40, 59, 64, 67],
        [48, 60, 64, 71],
        [50, 60, 66, 69],
        [47, 59, 62, 66],
        [40, 59, 62, 67],
        [45, 60, 64, 67],
        [50, 60, 66, 72],
      ][bar];
      const key = (note: number, volume: number, long = 1.6) =>
        tone(m, t, hz(note), long, volume, { type: 'triangle', a: 0.004, cut: 1700, wet: 0.55 });
      if (beat === 0) key(bass, 0.1, 2.6);
      const broken: Record<number, number> = { 2: a, 4: b, 6: c, 8: b, 10: a, 12: b };
      if (broken[beat]) key(broken[beat], 0.034);
      const tune: Record<number, number>[] = [
        { 0: 74, 6: 71, 12: 69 },
        { 0: 67 },
        { 0: 72, 6: 71, 12: 67 },
        { 0: 69 },
        { 0: 74, 6: 78, 12: 79 },
        { 0: 76, 10: 74 },
        { 0: 72, 6: 71, 12: 69 },
        { 0: 66, 8: 69 },
      ];
      if (tune[bar][beat] && (s.layer > 1 || bar < 4)) key(tune[bar][beat], 0.06, 2.4);
      if (s.layer > 2 && tune[bar][beat] && beat === 0) key(tune[bar][beat] + 12, 0.014, 2.4);
      // The clock on the wall.
      if (beat % 4 === 0) hiss(m, t, 0.02, beat % 8 ? 0.012 : 0.02, beat % 8 ? 3200 : 2400);
    },
  },
};
