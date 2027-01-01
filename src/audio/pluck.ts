import { makeRng } from '../sim/rng';

/** A plucked string. Noise goes round and round a loop as long as the note, and gets a little duller every time. */
export function pluck(rate: number, hz: number, kind: 'lute' | 'harp'): Float32Array {
  const harp = kind === 'harp';
  const n = Math.max(1, Math.round(rate * (harp ? 3.2 : 2.2)));
  const out = new Float32Array(n);
  // The averaging is worth half a sample, and the rest of the tuning is done by an all-pass.
  const period = rate / hz - 0.5;
  let size = Math.floor(period);
  let part = period - size;
  if (part < 0.2) { size--; part++; }
  size = Math.max(2, size);
  const tune = (1 - part) / (1 + part);
  const rng = makeRng(Math.round(hz * 10));
  const loop = new Float32Array(size);
  // Fingers are soft, and a harp is played nearer to the middle.
  let soft = 0;
  const touch = harp ? 0.34 : 0.62;
  for (let i = 0; i < size; i++) { soft += (rng() * 2 - 1 - soft) * touch; loop[i] = soft; }
  const near = Math.max(1, Math.round(size * (harp ? 0.42 : 0.17)));
  const struck = loop.map((x, i) => x - loop[(i + size - near) % size]);
  const mean = struck.reduce((a, x) => a + x, 0) / size;
  struck.forEach((x, i) => { loop[i] = x - mean; });
  // Low strings ring for longer.
  const fade = 0.001 ** (1 / (hz * (harp ? 4.2 : 2.6) * Math.min(1.5, Math.max(0.55, (220 / hz) ** 0.4))));
  let last = 0;
  let inWas = 0;
  let outWas = 0;
  let top = 0;
  for (let i = 0, p = 0; i < n; i++, p = (p + 1) % size) {
    const x = loop[p];
    out[i] = x;
    top = Math.max(top, Math.abs(x));
    const mixed = (x + last) * 0.5 * fade;
    last = x;
    const y = tune * mixed + inWas - tune * outWas;
    inWas = mixed;
    outWas = y;
    loop[p] = y;
  }
  const snap = Math.round(rate * 0.0015);
  for (let i = 0; i < n; i++) out[i] *= Math.min(1, i / snap) * Math.min(1, (n - i) / (rate * 0.1)) / (top || 1);
  return out;
}
