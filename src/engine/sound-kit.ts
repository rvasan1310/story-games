/** The instruments: small functions that turn numbers into sound with the Web Audio API. */
/** MIDI note number to frequency: 69 is A at 440 Hz, and each step is one piano key. */
export const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);
/** Random-looking, but the same every time for the same number. */
export const dice = (n: number) => {
  const x = Math.sin(n * 127.1 + 31.7) * 43758.5453;
  return x - Math.floor(x);
};
/* one mixer per song: dry signal, echo and a soft room */
export const mixer = (x, vol) => {
  const out = x.createGain(),
    lim = x.createDynamicsCompressor(),
    dry = x.createGain(),
    wet = x.createGain(),
    room = x.createConvolver(),
    echo = x.createDelay(2),
    fb = x.createGain(),
    eg = x.createGain();
  const n = (x.sampleRate * 2.8) | 0,
    b = x.createBuffer(2, n, x.sampleRate);
  for (let k = 0; k < 2; k++) {
    const d = b.getChannelData(k);
    let y = 0;
    for (let i = 0; i < n; i++) {
      y += (Math.random() * 2 - 1 - y) * 0.35;
      d[i] = y * (1 - i / n) ** 2.6;
    }
  }
  room.buffer = b;
  echo.delayTime.value = 0.42;
  fb.gain.value = 0.34;
  eg.gain.value = 0.5;
  wet.gain.value = 0.55;
  out.gain.value = vol;
  dry.connect(out);
  wet.connect(room).connect(out);
  echo.connect(fb).connect(echo);
  echo.connect(eg).connect(wet);
  echo.connect(out);
  out.connect(lim).connect(x.destination);
  return { x, out, dry, wet, echo, live: [] };
};
const noiseBuf = (x) => {
  const b = x.createBuffer(1, x.sampleRate * 4, x.sampleRate),
    d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
};
export const tone = (
  m,
  t,
  f,
  d,
  v,
  { type = 'sine', a = 0.01, cut = 0, wet = 0.4, echo = 0, det = 0, to = 0 } = {},
) => {
  const o = m.x.createOscillator(),
    g = m.x.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + d * 0.5);
  o.detune.value = det;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(d, a + 0.05));
  let q = o;
  if (cut) {
    const l = m.x.createBiquadFilter();
    l.type = 'lowpass';
    l.frequency.value = cut;
    o.connect(l);
    q = l;
  }
  q.connect(g);
  g.connect(m.dry);
  if (wet) {
    const w = m.x.createGain();
    w.gain.value = wet;
    g.connect(w).connect(m.wet);
  }
  if (echo) {
    const e = m.x.createGain();
    e.gain.value = echo;
    g.connect(e).connect(m.echo);
  }
  o.start(t);
  o.stop(t + Math.max(d, a + 0.05) + 0.05);
};
export const swell = (m, t, f, d, v, cut, type = 'sawtooth') => {
  for (const det of [-7, 6]) {
    const o = m.x.createOscillator(),
      l = m.x.createBiquadFilter(),
      g = m.x.createGain();
    o.type = type;
    o.frequency.value = f;
    o.detune.value = det;
    l.type = 'lowpass';
    l.frequency.setValueAtTime(cut * 0.6, t);
    l.frequency.linearRampToValueAtTime(cut, t + d * 0.5);
    l.frequency.linearRampToValueAtTime(cut * 0.6, t + d);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + d * 0.35);
    g.gain.setValueAtTime(v, t + d * 0.7);
    g.gain.linearRampToValueAtTime(0, t + d * 1.15);
    o.connect(l).connect(g);
    g.connect(m.dry);
    g.connect(m.wet);
    o.start(t);
    o.stop(t + d * 1.2);
  }
};
export const hiss = (m, t, d, v, f, type = 'highpass') => {
  m.nb ??= noiseBuf(m.x);
  const s = m.x.createBufferSource(),
    l = m.x.createBiquadFilter(),
    g = m.x.createGain();
  s.buffer = m.nb;
  l.type = type;
  l.frequency.value = f;
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(l).connect(g).connect(m.dry);
  s.start(t, dice(t) * 3);
  s.stop(t + d + 0.02);
};
/* sounds that never stop: engine hum, rain, wind */
export const bed = (m, type, f, q, v, wob, rate) => {
  m.nb ??= noiseBuf(m.x);
  const s = m.x.createBufferSource(),
    l = m.x.createBiquadFilter(),
    g = m.x.createGain(),
    o = m.x.createOscillator(),
    k = m.x.createGain();
  s.buffer = m.nb;
  s.loop = true;
  l.type = type;
  l.frequency.value = f;
  l.Q.value = q;
  g.gain.value = v;
  o.frequency.value = rate;
  k.gain.value = v * wob;
  o.connect(k).connect(g.gain);
  s.connect(l).connect(g).connect(m.out);
  s.start();
  o.start();
  m.live.push(s, o);
};
export const drone = (m, f, v) => {
  const g = m.x.createGain(),
    l = m.x.createBiquadFilter();
  l.type = 'lowpass';
  l.frequency.value = 170;
  g.gain.value = v;
  for (const d of [-5, 4]) {
    const o = m.x.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = f;
    o.detune.value = d;
    o.connect(l);
    o.start();
    m.live.push(o);
  }
  l.connect(g).connect(m.out);
};
