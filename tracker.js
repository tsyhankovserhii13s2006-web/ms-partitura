// Партитурщик — audio features + online score following (reference-recording alignment)
// Works in browser and in Node (for tests).
(function (root) {
  const SR = 22050;      // analysis sample rate
  const N = 4096;        // FFT size
  const HOP = 1024;      // ~46 ms per frame
  const FPS = SR / HOP;

  // ---------- FFT (radix-2, in place) ----------
  const cosT = new Float32Array(N / 2), sinT = new Float32Array(N / 2);
  for (let i = 0; i < N / 2; i++) { cosT[i] = Math.cos(2 * Math.PI * i / N); sinT[i] = -Math.sin(2 * Math.PI * i / N); }
  const rev = new Uint32Array(N);
  for (let i = 0, bits = Math.log2(N); i < N; i++) { let r = 0; for (let b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b); rev[i] = r; }
  const win = new Float32Array(N);
  for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1));
  const re = new Float32Array(N), im = new Float32Array(N);
  function fftMag(frame, out) {
    for (let i = 0; i < N; i++) { re[rev[i]] = frame[i] * win[i]; im[rev[i]] = 0; }
    for (let size = 2; size <= N; size <<= 1) {
      const half = size >> 1, step = N / size;
      for (let s = 0; s < N; s += size) for (let k = 0; k < half; k++) {
        const a = s + k, b = a + half, c = cosT[k * step], d = sinT[k * step];
        const tr = re[b] * c - im[b] * d, ti = re[b] * d + im[b] * c;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
      }
    }
    for (let i = 0; i < N / 2; i++) out[i] = Math.sqrt(re[i] * re[i] + im[i] * im[i]);
    return out;
  }

  // bin -> pitch class map (65 Hz .. 4.2 kHz)
  const binPC = new Int8Array(N / 2).fill(-1);
  for (let i = 1; i < N / 2; i++) {
    const f = i * SR / N;
    if (f < 65 || f > 4200) continue;
    const midi = 69 + 12 * Math.log2(f / 440);
    binPC[i] = ((Math.round(midi) % 12) + 12) % 12;
  }
  const DIM = 13; // 12 chroma + silence
  const mag = new Float32Array(N / 2);
  const SILENCE_RMS = 0.004;

  // feature of one frame (N samples) -> Float32Array(13), L2-normalised
  function feature(frame, out) {
    out = out || new Float32Array(DIM);
    let e = 0; for (let i = 0; i < N; i++) e += frame[i] * frame[i];
    const rms = Math.sqrt(e / N);
    out.fill(0);
    if (rms < SILENCE_RMS) { out[12] = 1; return { f: out, rms }; }
    fftMag(frame, mag);
    for (let i = 1; i < N / 2; i++) if (binPC[i] >= 0) out[binPC[i]] += mag[i] * mag[i];
    let mx = 0; for (let k = 0; k < 12; k++) if (out[k] > mx) mx = out[k];
    mx = mx || 1; let mean = 0;
    for (let k = 0; k < 12; k++) { out[k] = Math.log1p(20 * out[k] / mx); mean += out[k] / 12; }
    let n = 0; for (let k = 0; k < 12; k++) { out[k] -= mean; n += out[k] * out[k]; }
    n = Math.sqrt(n) || 1; for (let k = 0; k < 12; k++) out[k] /= n;
    return { f: out, rms };
  }

  // whole signal -> Float32Array(frames*DIM). async with progress, yields to UI
  async function features(signal, onProgress) {
    const frames = Math.max(1, Math.floor((signal.length - N) / HOP) + 1);
    const res = new Float32Array(frames * DIM);
    const buf = new Float32Array(N), f = new Float32Array(DIM);
    for (let j = 0; j < frames; j++) {
      const off = j * HOP;
      for (let i = 0; i < N; i++) buf[i] = signal[off + i] || 0;
      feature(buf, f);
      res.set(f, j * DIM);
      if (j % 400 === 0) { onProgress && onProgress(j / frames); await new Promise(r => setTimeout(r, 0)); }
    }
    onProgress && onProgress(1);
    return res;
  }

  // ---------- online DTW follower ----------
  // ref: Float32Array(M*DIM). Each push(f) consumes one live frame, returns ref position (frames).
  class Follower {
    constructor(ref) {
      this.ref = ref; this.M = ref.length / DIM;
      this.D = new Float64Array(this.M); this.L = new Float64Array(this.M);
      this.Dn = new Float64Array(this.M); this.Ln = new Float64Array(this.M);
      this.back = 6 * FPS | 0;     // search window behind
      this.ahead = 25 * FPS | 0;   // search window ahead
      this.pen = 0.15;             // penalty for tempo-changing steps
      this.reset(0);
    }
    reset(posFrames) {
      this.pos = Math.max(0, Math.min(this.M - 1, posFrames | 0));
      this.D.fill(Infinity); this.L.fill(0);
      // start: any point near pos may begin a path at zero cost
      for (let i = Math.max(0, this.pos - 3); i <= Math.min(this.M - 1, this.pos + 3); i++) { this.D[i] = 0; this.L[i] = 0.0001; }
      this.history = [];
      this.started = false;
    }
    dist(f, i) {
      let s = 0; const o = i * DIM;
      for (let k = 0; k < DIM; k++) s += f[k] * this.ref[o + k];
      return 1 - s; // cosine distance (both normalised)
    }
    push(f) {
      const lo = Math.max(0, this.pos - this.back), hi = Math.min(this.M - 1, this.pos + this.ahead);
      const D = this.D, L = this.L, Dn = this.Dn, Ln = this.Ln;
      let best = Infinity, bestI = this.pos;
      for (let i = lo; i <= hi; i++) {
        const d = this.dist(f, i);
        let cd = Infinity, cl = 1;
        // vertical: live advances, ref stays
        const dp = d + this.pen; // non-diagonal steps cost a bit more
        if (D[i] < Infinity) { const v = (D[i] + dp) / (L[i] + 1); if (v < cd) { cd = v; Dn[i] = D[i] + dp; Ln[i] = L[i] + 1; } }
        // diagonal
        if (i > 0 && D[i - 1] < Infinity) { const v = (D[i - 1] + 2 * d) / (L[i - 1] + 2); if (v < cd) { cd = v; Dn[i] = D[i - 1] + 2 * d; Ln[i] = L[i - 1] + 2; } }
        // horizontal: ref advances within same live frame
        if (i > lo && Dn[i - 1] < Infinity && Ln[i - 1] > 0) { const v = (Dn[i - 1] + dp) / (Ln[i - 1] + 1); if (v < cd) { cd = v; Dn[i] = Dn[i - 1] + dp; Ln[i] = Ln[i - 1] + 1; } }
        if (cd === Infinity) { Dn[i] = Infinity; Ln[i] = 0; }
        else if (cd < best) { best = cd; bestI = i; }
      }
      // swap columns, clear outside window
      for (let i = Math.max(0, lo - 2); i < lo; i++) { Dn[i] = Infinity; Ln[i] = 0; }
      for (let i = hi + 1; i < Math.min(this.M, hi + 3); i++) { Dn[i] = Infinity; Ln[i] = 0; }
      this.D = Dn; this.L = Ln; this.Dn = D; this.Ln = L;
      // smoothing: do not jump back more than a little
      const target = bestI;
      if (target < this.pos - 2 * FPS) this.pos -= 1; else this.pos = target;
      this.cost = best;
      this.history.push(this.pos); if (this.history.length > 8 * FPS) this.history.shift();
      return this.pos;
    }
    // playback speed relative to reference (1 = same tempo)
    speed() {
      const h = this.history; if (h.length < 2 * FPS) return 1;
      const n = h.length, dx = h[n - 1] - h[0];
      const s = dx / (n - 1); return Math.max(0.5, Math.min(1.8, s || 1));
    }
  }

  // ---------- follower without a recording: bar-level HMM over the score's harmony ----------
  // ref = synthetic features (each bar = barSec seconds of its chord). Same interface as Follower.
  class ScoreFollower {
    constructor(ref, barSec) {
      this.fpb = Math.round(barSec * FPS); this.barSec = barSec; this.M = ref.length / DIM; this.nb = Math.round(this.M / this.fpb);
      this.B = []; for (let i = 0; i < this.nb; i++) { const v = ref.subarray(i * this.fpb * DIM, i * this.fpb * DIM + 12); let z = 0; for (const x of v) z += x * x; this.B.push(z > 0.01 ? Float32Array.from(v) : null); }
      this.K = 8; this.hop = 11; this.sk = 0.03; this.acc = new Float32Array(DIM); this.reset(0);
    }
    reset(posFrames) {
      this.cur = Math.max(0, Math.min(this.nb - 1, Math.floor(posFrames / this.fpb))); this.a = new Float64Array(this.nb).fill(0.5 / this.nb); this.a[this.cur] += 0.5; this.cand = -1; this.candN = 0;
      this.acc.fill(0); this.c = 0; this.t = 0; this.tIn = 0; this.dur = this.dur || this.barSec; this.cost = 0.2; this.pos = this.cur * this.fpb; this.history = [];
    }
    push(f) {
      for (let k = 0; k < DIM; k++) this.acc[k] += f[k];
      if (++this.c >= this.hop) this.step();
      const frac = Math.min(0.95, (this.t - this.tIn) / this.dur);
      this.pos = Math.min(this.M - 1, Math.round((this.cur + frac) * this.fpb)); return this.pos;
    }
    step() {
      const v = this.acc, h = this.hop / FPS, N = this.nb, a = this.a, sil = v[12] / this.c > 0.6; this.t += h;
      let n = 0; for (let k = 0; k < 12; k++) n += v[k] * v[k]; n = Math.sqrt(n) || 1;
      if (sil) { this.tIn += h; this.cost = 0.6; }  // silence: hold, do not count time
      else {
        const b = new Float64Array(N), pa = Math.min(0.9, h / this.dur);
        for (let i = 0; i < N; i++) { const x = a[i]; if (!x) continue; b[i] += x * (1 - pa - this.sk); if (i + 1 < N) b[i + 1] += x * pa; else b[i] += x * pa; if (i + 2 < N) b[i + 2] += x * this.sk; else b[i] += x * this.sk; }
        let s = 0, cs0 = 0;
        for (let i = 0; i < N; i++) { const bv = this.B[i]; let cs = 0; if (bv) { for (let k = 0; k < 12; k++) cs += bv[k] * v[k]; cs /= n; } if (i === this.cur) cs0 = cs; b[i] *= Math.exp(this.K * cs); s += b[i]; }
        const eps = 0.004 / N; for (let i = 0; i < N; i++) a[i] = b[i] / (s || 1) * (1 - 0.004) + eps;
        this.cost = Math.max(0.05, Math.min(1, 0.45 - 0.5 * cs0));
      }
      this.acc.fill(0); this.c = 0;
      let bi = 0; for (let i = 1; i < N; i++) if (a[i] > a[bi]) bi = i;
      if (bi === this.cur + 1) { const el = this.t - this.tIn; if (el > 0.8 && el < 8) this.dur = 0.8 * this.dur + 0.2 * el; this.tIn = this.t; this.cur = bi; this.candN = 0; }
      else if (bi !== this.cur) { // a jump: accept it only when the same bar wins twice in a row (~1 s)
        if (bi === this.cand || Math.abs(bi - this.cand) <= 1) this.candN++; else { this.cand = bi; this.candN = 1; }
        if (this.candN >= 2 && (bi > this.cur || bi < this.cur - 1)) { this.cur = bi; this.tIn = this.t; this.candN = 0; }
      } else this.candN = 0;
    }
    speed() { return Math.max(0.4, Math.min(2.5, this.barSec / this.dur)); }
  }

  const API = { SR, N, HOP, FPS, DIM, feature, features, Follower, ScoreFollower };
  if (typeof module !== 'undefined') module.exports = API; else root.Tracker = API;
})(typeof self !== 'undefined' ? self : this);
