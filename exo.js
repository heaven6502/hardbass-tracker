/* exo.js - packs the exported programs. It writes the stream of Exomizer 3 (the program by Magnus Lind), as its command  exomizer mem -c -M255  does; the unpacker is exodecrunch3.inc.
   This is a packer of its own, not the original one. The stream is read backwards, and the memory is filled from the end to the start.
   Four tables of 16, 16, 16 and 4 ranges: lengths; distances for length 3 and more; for length 2; for length 1. Every range begins where the one before ends and has 2^bits values. */
function exoPack(data) {
  const N = data.length, d = new Uint8Array(N + 3), MOST = 255, CHAIN = 1500, NEVER = 1e8, GROUPS = [[16, MOST, 8], [16, 65535, 15], [16, 65535, 15], [4, 65535, 15]]; for (let i = 0; i < N; i++) d[i] = data[N - 1 - i];
  /* for every place the earlier places with the same bytes: the nearest one first, then only longer ones */
  const from = new Int32Array(N + 1), dist = [], long = [], last1 = new Int32Array(256).fill(-1), last2 = new Int32Array(65536).fill(-1), last3 = new Int32Array(65536).fill(-1), prev = new Int32Array(N);
  for (let i = 0; i < N; i++) {
    from[i] = dist.length; let best = 0; const room = Math.min(MOST, N - i), add = (p, m) => { dist.push(i - p); long.push(best = m); }, same = p => { let m = 0; while (m < room && d[p + m] === d[i + m]) m++; return m; };
    const h1 = d[i], h2 = h1 | d[i + 1] << 8, h3 = (h1 * 25 + d[i + 1]) * 517 + d[i + 2] * 131 & 65535; let p = last1[h1]; if (p >= 0) add(p, same(p));
    if (room > 1) { p = last2[h2]; if (p >= 0) { const m = same(p); if (m > best) add(p, m); } last2[h2] = i; }
    if (room > 2) { p = last3[h3]; for (let k = CHAIN; p >= 0 && k-- && best < room; p = prev[p]) if (d[p + best] === d[i + best]) { const m = same(p); if (m > best) add(p, m); } prev[i] = last3[h3]; last3[h3] = i; }
    last1[h1] = i;
  } from[N] = dist.length;
  const D = Int32Array.from(dist), M = Uint8Array.from(long), sel = (g, k) => g ? g === 3 ? 2 : 4 : k + 2;
  /* the cheapest way through the data if the numbers cost this much */
  const cost = new Float64Array(N + 1), takeL = new Uint8Array(N), takeD = new Int32Array(N);
  const parse = price => {
    const [pl, p3, p2, p1] = price; cost[N] = 0;
    for (let i = N - 1; i > 0; i--) {
      let c = cost[i + 1] + 9, L = 0, O = 0, l = 1;
      for (let q = from[i]; q < from[i + 1]; q++) { const o = D[q], m = M[q]; for (; l <= m; l++) { const v = cost[i + l] + pl[l] + (l > 2 ? p3 : l > 1 ? p2 : p1)[o]; if (v < c) { c = v; L = l; O = o; } } }
      cost[i] = c; takeL[i] = L; takeD[i] = O;
    }
    return cost[Math.min(1, N)];
  };
  /* the best 16 (or 4) ranges for these numbers: how often each one is used is in count */
  const ranges = (g, count, max) => {
    const [n, , wide] = GROUPS[g]; while (max && !count[max]) max--; const sum = new Float64Array(max + 2); for (let v = max; v; v--) sum[v] = sum[v + 1] + count[v];
    const best = [], bits = []; best[n] = new Float64Array(max + 1); for (let s = 0; s < max; s++) best[n][s] = sum[s + 1] * 40;
    for (let k = n - 1; k >= 0; k--) { const b = best[k] = new Float64Array(max + 1), t = bits[k] = new Uint8Array(max + 1), next = best[k + 1], e = sel(g, k); for (let s = 0; s < max; s++) { let c = Infinity, w = 0; for (let x = 0; x <= wide; x++) { const to = Math.min(max, s + (1 << x)), v = (sum[s + 1] - (to < max ? sum[to + 1] : 0)) * (e + x) + next[to]; if (v < c) { c = v; w = x; } if (to === max) break; } b[s] = c; t[s] = w; } }
    const o = []; for (let k = 0, s = 0; k < n; k++) { const x = s < max ? bits[k][s] : 0; o.push(x); s = Math.min(max, s + (1 << x)); } return o;
  };
  const prices = T => T.map((t, g) => { const p = new Float64Array(GROUPS[g][1] + 1).fill(NEVER); let s = 0; t.forEach((x, k) => { const e = Math.min(p.length - 1, s + (1 << x)); p.fill(sel(g, k) + x, s + 1, e + 1); s = e; }); return p; });
  let T = [[0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7], [2, 2, 3, 4, 5, 6, 7, 8, 8, 9, 10, 11, 12, 13, 14, 15], [1, 1, 2, 3, 4, 5, 5, 6, 7, 8, 9, 10, 10, 11, 12, 13], [1, 2, 3, 4]], best = Infinity, L, O, B;
  for (let pass = 0; pass < 20; pass++) {
    const c = parse(prices(T)); if (c < best - .5) { best = c; L = takeL.slice(); O = takeD.slice(); B = T; } else break;
    const count = GROUPS.map(q => new Uint32Array(q[1] + 1)), max = [0, 0, 0, 0], note = (g, v) => { count[g][v]++; if (v > max[g]) max[g] = v; };
    for (let i = 1; i < N;) { const l = takeL[i]; if (!l) { i++; continue; } note(0, l); note(l > 2 ? 1 : l > 1 ? 2 : 3, takeD[i]); i += l; } T = count.map((q, g) => ranges(g, q, max[g]));
  }
  /* write it: bits from the top of a byte; a byte for bits is taken from the stream when its first bit is needed */
  const out = [0, 0, 0x80]; let at = 0, left = 0, gap = -1e9; const bit = v => { if (!left) { at = out.length; out.push(0); left = 8; } if (v) out[at] |= 1 << left - 1; left--; };
  const num = (v, x) => { if (x > 7) { const h = v >> 8; for (let k = x - 9; k >= 0; k--) bit(h >> k & 1); out.push(v & 255); } else for (let k = x - 1; k >= 0; k--) bit(v >> k & 1); };
  const value = (g, v, first) => { let s = 1, k = 0; while (v >= s + (1 << B[g][k])) s += 1 << B[g][k++]; first(k); num(v - s, B[g][k]); };
  for (const t of B) for (const x of t) { const q = (x & 7) << 1 | x >> 3; for (let k = 3; k >= 0; k--) bit(q >> k & 1); } const done = []; const mark = i => done.push(out.length, i);
  if (N) out.push(d[0]); mark(Math.min(1, N));
  for (let i = 1; i < N;) { const l = L[i]; if (!l) { bit(1); out.push(d[i++]); } else { value(0, l, k => { while (k-- >= 0) bit(0); bit(1); }); const g = l > 2 ? 1 : l > 1 ? 2 : 3; value(g, O[i], k => { for (let q = (g === 3 ? 2 : 4) - 1; q >= 0; q--) bit(k >> q & 1); }); i += l; } mark(i); }
  for (let k = 0; k < 17; k++) bit(0); bit(1);
  /* gap: the packed data has to begin this many bytes below the unpacked data, then it is never overwritten too early */
  for (let q = 0; q < done.length; q += 2) gap = Math.max(gap, out.length - done[q] - (N - done[q + 1])); gap = Math.max(gap, 0) + 1;
  return { bytes: Uint8Array.from(out).reverse(), gap, setEnd(e) { this.bytes[this.bytes.length - 1] = e >> 8; this.bytes[this.bytes.length - 2] = e & 255; return this; } };
}
/* a program that unpacks itself. data: the memory from start on; U: the assembled start program (code from start on, labels), which moves the packed data down and unpacks it over itself */
function selfUnpacking(data, start, U) {
  const { bytes: p, gap } = exoPack(data).setEnd(start + data.length), code = Uint8Array.from(atob(U.code), c => c.charCodeAt(0)), to = start - gap, n = p.length, o = new Uint8Array(code.length + n);
  if (to < 0x800) return null; /* this data does not get smaller: there is no room to unpack it over itself */
  const put = (a, ...v) => code.set(v, a - U.labels.move_packed_data + U.labels.unpacker_in_file - start); put(U.labels.move_page_loop - 1, n + 255 >> 8); put(U.labels.move_to, to & 255, to >> 8); put(U.labels.input_pointer, to + n & 255, to + n >> 8);
  o.set(code); o.set(p, code.length); return o;
}
/* the same as the 6502 does it, for tests */
function exoUnpack(bytes, mem) {
  let r = bytes.length, buf, left = 0, cur = 0; const byte = () => bytes[--r], end = byte() << 8 | byte(); byte(); const bit = () => { if (!left) { cur = byte(); left = 8; } return cur >> --left & 1; }, bits = n => { let v = 0; while (n--) v = v << 1 | bit(); return v; }, num = x => x > 7 ? bits(x - 8) << 8 | byte() : bits(x);
  const B = [], S = []; for (let y = 0; y < 52; y++) { const q = bits(4), x = q >> 1 | (q & 1) << 3; S[y] = y % 16 ? S[y - 1] + (1 << B[y - 1]) : 0; B[y] = x; } const val = y => S[y] + num(B[y]) + 1; let w = end; mem[--w] = byte();
  for (;;) { let k = 0; while (!bit()) k++; if (!k) { mem[--w] = byte(); continue; } if (k > 16) return { start: w, end, unread: r }; let l = val(k - 1); const o = val(l > 2 ? 16 + bits(4) : l > 1 ? 32 + bits(4) : 48 + bits(2)); while (l--) { w--; mem[w] = mem[w + o]; } }
}
if (typeof module !== 'undefined') module.exports = { exoPack, exoUnpack, selfUnpacking };
