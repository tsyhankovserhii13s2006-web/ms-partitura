// MS Partiturshchik — automatic marking: puts every bar of the score on the time line of the reference recording.
// Score side: which instrument groups play in each bar (from OMR). Audio side: loudness + what the
// YAMNet sound model hears every 0.48 s (singing, brass, strings, winds, keys, drums).
// A duration-aware dynamic-programming alignment (each bar lasts 1..n frames, tempo may drift) finds the best fit.
const Align = (() => {
  const P = { WC: 6, PEN: 1.6, VPOW: 0.5, LMAX: 3.2, WV: 2.5, SKIP: 0.8 };
  const HOP = 0.48;
  const GROUPS = {
    voice: ["choir", "sop", "alt", "ten", "bas", "solo"],
    brass: ["tp", "hn", "tbn", "tuba"],
    str: ["vn1", "vn2", "vla", "vc", "cb", "harp"],
    wind: ["fl", "ob", "ww", "bsn", "sax"],
    keys: ["pno", "org", "syn", "acc"],
    drum: ["timp", "perc", "xyl"],
  };
  // AudioSet class indices used by YAMNet
  const YCLS = {
    voice: [24, 25, 26, 27, 28, 29, 30, 31, 32, 250, 254], brass: [180, 181, 182, 183],
    str: [184, 185, 186, 187, 188, 189, 194, 195], wind: [190, 191, 192, 193],
    keys: [147, 148, 149, 150, 151, 152, 153, 155], drum: [156, 157, 158, 159, 160, 161, 162, 163, 164, 166],
    music: [132], speech: [0, 1, 2, 3], applause: [64, 65],
  };
  const DIMS = ["loud", "voice", "brass", "str", "wind", "keys", "drum"];

  function resample(sig, sr, to) { const r = sr / to, n = Math.floor(sig.length / r), o = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i * r, k = x | 0, f = x - k; o[i] = sig[k] * (1 - f) + (sig[k + 1] || 0) * f; } return o; }

  // audio -> one feature row per 0.48 s
  async function audioFeatures(sig, sr, model, onProgress) {
    const s16 = resample(sig, sr, 16000), frames = Math.floor(s16.length / (16000 * HOP));
    const rows = Array.from({ length: frames }, () => ({}));
    for (let f = 0; f < frames; f++) { let e = 0; const a = Math.floor(f * HOP * 16000), b = Math.min(s16.length, a + 16000 * HOP); for (let i = a; i < b; i++) e += s16[i] * s16[i]; rows[f].loud = 10 * Math.log10(e / (b - a) + 1e-9); }
    if (model && window.tf) {
      const chunk = 16000 * 60; // one minute at a time keeps memory small
      for (let a = 0; a < s16.length; a += chunk) {
        onProgress && onProgress(a / s16.length);
        const seg = s16.subarray(a, Math.min(s16.length, a + chunk + 16000)); if (seg.length < 16000) break;
        const sc = tf.tidy(() => model.predict(tf.tensor1d(seg))[0]); const v = await sc.array(); sc.dispose();
        const f0 = Math.round(a / 16000 / HOP);
        v.forEach((row, k) => { const f = f0 + k; if (f >= frames) return; for (const [g, ids] of Object.entries(YCLS)) { const p = Math.max(...ids.map(i => row[i])); rows[f][g] = Math.max(rows[f][g] || 0, p); } });
        await new Promise(r => setTimeout(r, 0));
      }
    }
    return rows;
  }

  // reference chroma (tracker features, ~21 fps) averaged into the 0.48 s grid
  function attachChroma(rows, feat, DIM, FPS) {
    const per = HOP * FPS, M = Math.floor(feat.length / DIM);
    rows.forEach((r, f) => {
      const a = Math.floor(f * per), b = Math.min(M, Math.floor((f + 1) * per)), c = new Array(12).fill(0); let sil = 0;
      for (let j = a; j < b; j++) { if (feat[j * DIM + 12] > 0.5) { sil++; continue; } for (let k = 0; k < 12; k++) c[k] += feat[j * DIM + k]; }
      r.chroma = (b - a) && sil < (b - a) * 0.7 ? norm(c) : null;
    });
  }
  function norm(c) { const m = c.reduce((a, b) => a + b, 0) / 12; const o = c.map(x => x - m); const n = Math.hypot(...o) || 1; return o.map(x => x / n); }
  function zcol(rows, key) { const v = rows.map(r => r[key] || 0), m = v.reduce((a, b) => a + b, 0) / v.length, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length) || 1; return v.map(x => (x - m) / sd); }

  // bars: [{act:[ids], n}] ; rows: audio features. Returns start time (s) of every bar + the music span.
  function align(bars, rows) {
    const N = bars.length, M = rows.length; if (!N || M < N) return null;
    // where is the music (skip talk/applause/silence at the ends of a concert recording)
    const loudZ = zcol(rows, "loud"), hasY = rows.some(r => r.music != null);
    const musical = rows.map((r, i) => loudZ[i] > -1.2 && (!hasY || (r.music || 0) > 0.15 || (r.voice || 0) > 0.3));
    let s0 = musical.indexOf(true), s1 = musical.lastIndexOf(true); if (s0 < 0) { s0 = 0; s1 = M - 1; }
    // score features per bar
    const sb = bars.map(b => { const o = { loud: Math.min(14, b.act.length + (b.unk || 0)) + Math.min(3, b.n / 12), unk: (b.unk || 0) > 0 }; for (const [g, ids] of Object.entries(GROUPS)) o[g] = b.act.some(a => ids.includes(a)) ? 1 : 0; return o; });
    // only trust what the sound model really hears in a full mix: a class must reach a clear level somewhere
    const smooth = (v, r) => v.map((_, i) => { let s = 0, n = 0; for (let k = Math.max(0, i - r); k <= Math.min(v.length - 1, i + r); k++) { s += v[k]; n++; } return s / n; });
    const dims = DIMS.filter(d => d === "loud" || (hasY && sb.some(b => b[d]) && sb.some(b => !b[d]) && Math.max(...rows.map(r => r[d] || 0)) > 0.35));
    const W = { loud: 1, voice: P.WV, brass: 0.8, str: 0.6, wind: 0.4, keys: 0.6, drum: 0.5 };
    const SZ = {}, AZ = {};
    for (const d of dims) {
      if (d === "loud") { SZ[d] = zcol(sb, d); AZ[d] = smooth(loudZ, 1); continue; }
      const a = smooth(rows.map(r => r[d] || 0), 2), hi = [...a].sort((x, y) => x - y)[Math.floor(a.length * 0.9)] || 1;
      AZ[d] = a.map(x => Math.pow(Math.min(1, x / (hi * 0.7)), d === "voice" ? P.VPOW : 1) * 2 - 1); SZ[d] = sb.map(b => b[d] * 2 - 1); // both on -1..1
    }
    // harmony: what the notes of the bar should sound like vs. what the recording plays
    const useChroma = rows.some(r => r.chroma) && bars.filter(b => b.pc && b.pc.some(x => x > 0)).length > N * 0.5;
    const bc = bars.map(b => b.pc && b.pc.some(x => x > 0) ? norm(b.pc.map(x => Math.sqrt(x))) : null), WC = P.WC;
    const cost = (i, t) => {
      let c = 0; for (const d of dims) { if (d !== "loud" && sb[i].unk && SZ[d][i] < 0) { c += W[d] * 0.5; continue; } const x = SZ[d][i] - AZ[d][t]; c += W[d] * Math.min(9, x * x); }
      if (useChroma) { const a = rows[t].chroma, b = bc[i]; if (a && b) { let dot = 0; for (let k = 0; k < 12; k++) dot += a[k] * b[k]; c += WC * (1 - dot); } else c += WC * (a || b ? 1.1 : 0.6); }
      return c;
    };
    // prefix sums of cost along t for every bar (fast segment cost)
    const span = s1 - s0 + 1, e = span / N;
    // the score's tempo marks + time signatures say which bars are long and which are short
    const durs = bars.map(b => b.dur || 0), known = durs.every(d => d > 0), md = known ? durs.reduce((x, y) => x + y, 0) / N : 1;
    const eI = bars.map((b, i) => known ? e * durs[i] / md : e);
    const LminI = eI.map(x => Math.max(1, Math.floor(x * 0.3))), LmaxI = eI.map((x, i) => Math.max(LminI[i] + 1, Math.ceil(x * P.LMAX)));
    const PEN = P.PEN * (dims.length + (useChroma ? 2 : 0)); // tempo-change penalty
    const INF = 1e18, D = new Float64Array((N + 1) * (M + 1)).fill(INF), B = new Int32Array((N + 1) * (M + 1));
    const idx = (i, t) => i * (M + 1) + t;
    const startLo = Math.max(0, s0 - Math.round(e * 8)), startHi = Math.min(M, s0 + Math.round(e * 4));
    const SKIP = P.SKIP * (dims.length + (useChroma ? 2 : 0)); // skipping music that is clearly playing costs like a bad match
    for (let t = startLo; t <= startHi; t++) D[idx(0, t)] = SKIP * Math.max(0, t - s0);
    const pc = new Float64Array(M + 1);
    for (let i = 1; i <= N; i++) {
      pc[0] = 0; for (let t = 0; t < M; t++) pc[t + 1] = pc[t] + cost(i - 1, t);
      for (let t = 1; t <= M; t++) {
        let best = INF, bl = 0;
        const ei = eI[i - 1];
        for (let L = LminI[i - 1]; L <= LmaxI[i - 1] && L <= t; L++) {
          const p = D[idx(i - 1, t - L)]; if (p >= INF) continue;
          const lr = Math.log(L / ei), v = p + (pc[t] - pc[t - L]) + PEN * lr * lr; if (v < best) { best = v; bl = L; }
        }
        D[idx(i, t)] = best; B[idx(i, t)] = bl;
      }
    }
    let tEnd = -1, bestEnd = INF; const endLo = Math.max(N, s1 - Math.round(e * 4)), endHi = Math.min(M, s1 + Math.round(e * 2) + 1);
    for (let t = endLo; t <= endHi; t++) { const v = D[idx(N, t)] + SKIP * Math.max(0, s1 - t); if (v < bestEnd) { bestEnd = v; tEnd = t; } }
    if (tEnd < 0) return null;
    const start = new Array(N); let t = tEnd;
    for (let i = N; i >= 1; i--) { const L = B[idx(i, t)]; t -= L; start[i - 1] = t * HOP; }
    return { start, end: tEnd * HOP, musicFrom: s0 * HOP, musicTo: s1 * HOP, dims: useChroma ? dims.concat("harmony") : dims, hop: HOP };
  }

  // cues for the player: one per bar (page turns follow automatically)
  function cuesFrom(bars, res) {
    return bars.map((b, i) => ({ t: +res.start[i].toFixed(2), active: b.act.slice(), page: b.page, box: b.box, auto: true, bar: i + 1, n: b.n, bpm: b.bpm || 0 }));
  }
  return { audioFeatures, attachChroma, align, cuesFrom, GROUPS, HOP, P };
})();
