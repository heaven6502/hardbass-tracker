/* voices.js - shouted words for the demo songs, calculated: a buzzing throat and breath through formant filters (the resonances of a mouth). No recordings, so no rights of others.
   say({ sec, pitch: [[time, Hz], ...], mouth: [[time, F1, F2, F3], ...], loud: [[time, 0-1], ...], breath: [[time, 0-1], ...], crowd: [pitch factors] }) -> samples for a sound of the type "sample" */
const C = require('./core.js'), FS = C.RATE * 8;
const at = (l, t, i = 1) => { let k = 0; while (k < l.length - 2 && t > l[k + 1][0]) k++; const a = l[k], b = l[k + 1] || a, u = b === a ? 0 : Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))); return a[i] + (b[i] - a[i]) * u; };
function say({ sec, pitch, mouth, loud, breath, crowd = [1] }) {
  const n = Math.round(sec * FS), o = new Float32Array(n); let seed = 1;
  const rnd = () => (seed = seed * 48271 % 2147483647) / 1073741824 - 1;
  crowd.forEach((c, v) => {
    const late = v * .006, z = [[0, 0], [0, 0], [0, 0]], BW = [90, 110, 170], G = [1, .8, .35]; let ph = v / crowd.length, last = 0;
    for (let i = 0; i < n; i++) {
      const t = i / FS - late; if (t < 0) continue;
      ph = (ph + at(pitch, t) * c * (1 + .008 * Math.sin(2 * Math.PI * 5.5 * t + v)) / FS) % 1;
      const g = ph < .6 ? Math.sin(Math.PI * ph / .6) ** 2 : 0, x = (g - last) * 6 * at(loud, t) + rnd() * .5 * at(breath, t); last = g;
      let y = 0; for (let k = 0; k < 3; k++) { const f = at(mouth, t, k + 1) * (1 + (c - 1) * .15), r = Math.exp(-Math.PI * BW[k] / FS), a = 2 * r * Math.cos(2 * Math.PI * f / FS), w = x * (1 - r) + a * z[k][0] - r * r * z[k][1]; z[k][1] = z[k][0]; z[k][0] = w; y += w * G[k]; }
      o[i] += y;
    }
  });
  return C.toSample(o, FS);
}
const CROWD = [1, 1.26, .8];
module.exports = {
  /* h, then e sliding to i: the first formant falls from 640 to 330 Hz */
  Hey: () => say({ sec: .3, crowd: CROWD, pitch: [[0, 165], [.07, 200], [.3, 140]], mouth: [[0, 560, 1700, 2500], [.09, 640, 1800, 2500], [.17, 520, 2000, 2600], [.28, 330, 2250, 2900]], loud: [[0, 0], [.03, .05], [.06, 1], [.17, .95], [.3, .25]], breath: [[0, .5], [.03, 1], [.065, .15], [.3, .05]] }),
  /* o sliding to u: both formants low, 520/900 -> 370/720 Hz */
  Oh: () => say({ sec: .42, crowd: CROWD, pitch: [[0, 150], [.06, 172], [.2, 160], [.42, 108]], mouth: [[0, 540, 920, 2400], [.12, 520, 880, 2400], [.4, 370, 720, 2300]], loud: [[0, 0], [.03, 1], [.25, .9], [.42, .2]], breath: [[0, .1], [.42, .05]] }),
  /* j, e, a: the first formant jumps from 280 up to 760 Hz */
  Yeah: () => say({ sec: .5, crowd: CROWD, pitch: [[0, 140], [.12, 195], [.28, 170], [.5, 105]], mouth: [[0, 280, 2200, 2900], [.06, 300, 2150, 2900], [.16, 620, 1800, 2500], [.26, 760, 1450, 2450], [.5, 690, 1250, 2400]], loud: [[0, 0], [.03, .7], [.12, 1], [.32, .9], [.5, .15]], breath: [[0, .05], [.5, .08]] })
};
