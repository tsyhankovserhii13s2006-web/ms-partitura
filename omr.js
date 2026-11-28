// MS Partiturshchik — reading the score itself: staves, systems, bars and which instrument plays in every bar.
// Geometry comes from the rendered page (works for any PDF), notes come from the music font glyphs in the PDF
// (Sibelius / Finale / Dorico / MuseScore exports use Opus/Helsinki/Maestro/Bravura-compatible fonts).
// For scanned pages without text the amount of ink inside the bar is used instead.
const OMR = (() => {
  const HEADS = new Set(["œ", "˙", "w", "W", "Ï", "ú", "Ó", "", "", "", ""].filter(c => c !== "Ó")); // noteheads (Opus + SMuFL)
  const RESTS = new Set(["∑", "Ó", "Œ", "‰", "≈", "®", "Ÿ", "î", "", "", "", "", ""]);
  const WEIGHT = { "w": 4, "W": 8, "˙": 2, "ú": 2, "\uE0A3": 2, "\uE0A2": 4 };
  const BASE = { g: 30, f: 18, c3: 24, c4: 22 }; // diatonic number of the bottom staff line (C4 = 28)
  const STEP_PC = [0, 2, 4, 5, 7, 9, 11], SHARPS = [3, 0, 4, 1, 5, 2, 6], FLATS = [6, 2, 5, 1, 4, 0, 3];
  const keyAlter = (key, L) => key > 0 ? (SHARPS.slice(0, key).includes(L) ? 1 : 0) : key < 0 ? (FLATS.slice(0, -key).includes(L) ? -1 : 0) : 0;
  const MUSIC = new Set([...HEADS, ...RESTS, " ", "b", "n", "#", ".", "j", "J", "k", "K", "&", "?", "B", "≥", ">", "^", "U", "u", "™", "æ", "~", "-", "_", "√", "·"]);

  function grayOf(canvas) {
    const g = canvas.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, canvas.width, canvas.height).data, W = canvas.width, H = canvas.height;
    const out = new Uint8Array(W * H); for (let i = 0, j = 0; j < out.length; i += 4, j++) out[j] = (g[i] * 3 + g[i + 1] * 6 + g[i + 2]) / 10;
    return { px: out, W, H };
  }

  function geometry({ px, W, H }) {
    const DK = 200, dk = (x, y) => px[y * W + x] < DK;
    // ---- staff lines: rows with a long dark run
    const run = new Float32Array(H);
    for (let y = 0; y < H; y++) { let best = 0, cur = 0, gap = 0; for (let x = 0; x < W; x++) { if (px[y * W + x] < DK) { cur += 1 + gap; gap = 0; if (cur > best) best = cur; } else if (cur && gap < 2) gap++; else { cur = 0; gap = 0; } } run[y] = best; }
    const minRun = W * 0.25, lines = [];
    for (let y = 0; y < H; y++) if (run[y] >= minRun) { let y0 = y; while (y + 1 < H && run[y + 1] >= minRun) y++; lines.push((y0 + y) / 2); }
    const staves = [];
    for (let i = 0; i + 4 < lines.length;) {
      const L = lines.slice(i, i + 5), d = L.slice(1).map((v, k) => v - L[k]), mn = Math.min(...d), mx = Math.max(...d), mean = (L[4] - L[0]) / 4;
      if (mx - mn <= Math.max(1.6, mean * 0.22) && mean > 2.5 && mean < 60) { staves.push({ top: L[0], bot: L[4], sp: mean, lines: L }); i += 5; } else i++;
    }
    if (!staves.length) return null;
    const sp = staves.map(s => s.sp).sort((a, b) => a - b)[staves.length >> 1];
    { const used = new Set(staves.flatMap(s => s.lines));
      // chained: a group of one-line staves (B.D., Cym., Tri., T.-t.) hangs between two normal staves
      for (let grew = true; grew;) { grew = false;
        for (const y of lines) if (!used.has(y) && staves.some(s => Math.abs(s.top - y) < sp * 12 || Math.abs(s.bot - y) < sp * 12) && !staves.some(s => y > s.top - sp * 1.2 && y < s.bot + sp * 1.2)) {
          staves.push({ top: y - sp, bot: y + sp, sp, lines: [y, y, y, y, y], single: true }); used.add(y); grew = true; } }
      staves.sort((a, b) => a.top - b.top); }
    for (const s of staves) { // extent = longest dark run on the line rows (labels next to the staff are not part of it)
      let bx0 = 0, bx1 = 0;
      for (const ly of [s.lines[0], s.lines[4]]) { const y = Math.round(ly); let st = -1, gap = 0; for (let x = 0; x <= W; x++) { const d = x < W && (dk(x, y) || dk(x, Math.max(0, y - 1)) || dk(x, Math.min(H - 1, y + 1))); if (d) { if (st < 0) st = x; gap = 0; } else if (st >= 0 && gap < 3 && x < W) gap++; else if (st >= 0) { const e = x - gap - 1; if (e - st > bx1 - bx0) { bx0 = st; bx1 = e; } st = -1; gap = 0; } } }
      s.x0 = bx0; s.x1 = bx1;
    }
    // ---- barline candidates: thin columns dark over the whole staff height
    for (const s of staves) {
      const t = Math.round(s.top), b = Math.round(s.bot), h = b - t + 1, cols = [];
      for (let x = s.x0; x <= s.x1; x++) { let n = 0; for (let y = t; y <= b; y++) if (px[y * W + x] < DK || (x > 0 && px[y * W + x - 1] < 160) || (x + 1 < W && px[y * W + x + 1] < 160)) n++; if (n >= h * 0.94) cols.push(x); }
      const groups = []; for (const x of cols) { const g = groups[groups.length - 1]; if (g && x - g[g.length - 1] <= 2) g.push(x); else groups.push([x]); }
      s.bars = groups.filter(g => g.length <= sp * 0.9).map(g => (g[0] + g[g.length - 1]) / 2);
    }
    // ---- systems: neighbouring staves joined by the left system line or sharing most barlines
    const systems = [];
    for (const s of staves) {
      const prev = systems.length && systems[systems.length - 1][systems[systems.length - 1].length - 1];
      if (prev) {
        const x = Math.min(prev.x0, s.x0), t = Math.round(prev.bot) + 1, b = Math.round(s.top) - 1; let n = 0;
        for (let y = t; y <= b; y++) { let any = false; for (let dx = -4; dx <= 9; dx++) if (x + dx >= 0 && px[y * W + x + dx] < DK) any = true; if (any) n++; }
        const shared = prev.bars.filter(a => s.bars.some(c => Math.abs(a - c) < sp * 0.4)).length;
        if ((b > t && n >= (b - t + 1) * 0.9) || (shared >= 2 && shared >= 0.6 * Math.min(prev.bars.length, s.bars.length) && (s.top - prev.bot) < sp * 14)) { systems[systems.length - 1].push(s); continue; }
      }
      systems.push([s]);
    }
    return { sp, W, H, systems: systems.map(sy => {
      const all = sy.flatMap(s => s.bars).sort((a, b) => a - b), bars = [];
      for (const x of all) { const n = sy.filter(s => s.bars.some(y => Math.abs(x - y) < sp * 0.4)).length; if (n >= Math.max(1, 0.6 * sy.length) && !bars.some(b => Math.abs(x - b) < sp)) bars.push(x); }
      const x0 = Math.min(...sy.map(s => s.x0)), x1 = Math.max(...sy.map(s => s.x1));
      const edges = [x0, ...bars.filter(b => b > x0 + sp * 0.6)]; if (x1 - edges[edges.length - 1] > sp * 3) edges.push(x1);
      const measures = []; for (let k = 0; k + 1 < edges.length; k++) if (edges[k + 1] - edges[k] >= sp * 2) measures.push({ x0: edges[k], x1: edges[k + 1] });
      return { staves: sy.map(s => ({ top: s.top, bot: s.bot, x0: s.x0, lines: s.lines, single: !!s.single })), x0, x1, measures };
    }) };
  }

  // ink inside the bar for every staff (fallback for scans)
  function inkOf(img, sp, s, m) {
    const { px, W } = img, t = Math.max(0, Math.round(s.top - sp)), b = Math.round(s.bot + sp), a = Math.round(m.x0 + sp * 0.4), e = Math.round(m.x1 - sp * 0.4); let n = 0;
    const skip = new Set(); for (const ly of s.lines) for (let d = -1; d <= 1; d++) skip.add(Math.round(ly) + d);
    for (let y = t; y < b; y++) { if (skip.has(y)) continue; for (let x = a; x < e; x++) if (px[y * W + x] < 140) n++; }
    return n / (sp * sp);
  }

  async function analysePdf(lib, data, opt = {}) {
    const doc = await lib.getDocument({ data }).promise, pages = [], nameOf = opt.nameOf || (() => null);
    const lastMap = {}, transOf = {}, lastClef = {}; let refSys = null;
    for (let pn = 1; pn <= doc.numPages; pn++) {
      opt.info && opt.info(`Читаю ноты: страница ${pn}/${doc.numPages}…`);
      const pg = await doc.getPage(pn), vp = pg.getViewport({ scale: 2 });
      const c = document.createElement("canvas"); c.width = vp.width; c.height = vp.height;
      await pg.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
      const img = grayOf(c), geo = geometry(img);
      if (!geo) { pages.push({ W: c.width, H: c.height, systems: [] }); continue; }
      // text items -> glyph positions in pixels
      const tc = await pg.getTextContent(), heads = [], labels = [], words = [], clefs = [], accs = [], digits = [], tempos = [];
      const sizes = tc.items.filter(it => [...it.str].some(ch => HEADS.has(ch))).map(it => Math.hypot(it.transform[2], it.transform[3])).sort((a, b) => a - b);
      const musicSize = sizes.length ? sizes[sizes.length >> 1] : 0;
      for (const it of tc.items) {
        if (!it.str || !it.str.trim()) continue;
        const [x, y] = vp.convertToViewportPoint(it.transform[4], it.transform[5]), size = Math.hypot(it.transform[2], it.transform[3]);
        if (/^\d{1,2}$/.test(it.str.trim())) digits.push({ x, y, v: +it.str.trim(), size: size * 2 });
        const chars = [...it.str], isMusic = chars.every(ch => MUSIC.has(ch)) && (!musicSize || size > musicSize * 0.75);
        if (isMusic) { const w = (it.width || 0) * 2, n = chars.length; chars.forEach((ch, k) => { const gx = x + (n > 1 ? w * k / n : 0); if (HEADS.has(ch)) heads.push({ x: gx, y, w: WEIGHT[ch] || 1 }); else if (ch === "&" || ch === "?" || ch === "B") clefs.push({ x: gx, y, c: ch }); else if (ch === "#" || ch === "b" || ch === "n") accs.push({ x: gx, y, a: ch === "#" ? 1 : ch === "b" ? -1 : 0 }); }); }
        else words.push({ x, y, s: it.str.trim(), w: (it.width || 0) * 2 });
      }
      { const its = tc.items.filter(it => it.str && it.str.trim()).map(it => { const [x, y] = vp.convertToViewportPoint(it.transform[4], it.transform[5]); return { x, y, s: it.str }; });
        its.forEach((it, k) => {
          const nx = its[k + 1], joined = it.s + (nx && Math.abs(nx.y - it.y) < 4 && nx.x - it.x < 80 ? nx.s : "");
          const m = joined.match(/(^|[\s(])([qhe])(\.?)\s*=\s*(\d{2,3})/);
          if (m) tempos.push({ x: it.x, y: it.y, bpm: +m[4] * ({ q: 1, h: 2, e: 0.5 }[m[2]]) * (m[3] ? 1.5 : 1) });
          else { const w = it.s.toLowerCase().match(/\b(grave|largo|larghetto|lento|adagio|adagietto|andante|andantino|moderato|allegretto|allegro|vivace|presto)\b/);
            if (w && !its.slice(k, k + 3).some(o => /[qhe]\.?\s*=|=\s*\d/.test(o.s))) tempos.push({ x: it.x, y: it.y, bpm: { grave: 40, largo: 50, larghetto: 62, lento: 55, adagio: 66, adagietto: 70, andante: 80, andantino: 88, moderato: 100, allegretto: 108, allegro: 128, vivace: 150, presto: 170 }[w[1]], guess: true }); }
        }); }
      for (const sy of geo.systems) {
        const S = geo.sp, st = sy.staves;
        // staff names at the left of the system
        const lab = st.map(() => ""), labD = st.map(() => 1e9), lines = [];
        for (const w of words.filter(w => w.x + w.w < sy.x0 + S && w.y > st[0].top - 3 * S && w.y < st[st.length - 1].bot + 3 * S && !/^\d+$/.test(w.s)).sort((a, b) => a.y - b.y || a.x - b.x)) {
          const ln = lines.find(l => Math.abs(l.y - w.y) < S * 0.8); if (ln) ln.ws.push(w); else lines.push({ y: w.y, ws: [w] });
        }
        for (const ln of lines) { // one printed name line -> the nearest staff (only if it is close enough)
          const txt = ln.ws.sort((a, b) => a.x - b.x).map(w => w.s).join(" "), y = ln.y - S; let bi = -1, bd = 1e9;
          st.forEach((s, i) => { const d = Math.abs(y - (s.top + s.bot) / 2); if (d < bd) { bd = d; bi = i; } });
          if (bi >= 0 && bd < (st[bi].bot - st[bi].top) / 2 + 3 * S && bd < labD[bi]) { lab[bi] = txt; labD[bi] = bd; }
          ln.txt = txt; ln.yc = y;
        }
        // a name printed between two staves (piano, organ, harp, choir) belongs to both
        for (const ln of lines) for (let i = 0; i + 1 < st.length; i++) if (ln.yc > st[i].bot - S && ln.yc < st[i + 1].top + S && st[i + 1].top - st[i].bot < 30 * S)
          for (const k of [i, i + 1]) if (!lab[k]) lab[k] = ln.txt;
        let ids = lab.map(l => l.trim() ? nameOf(l) : null);
        const prevMap = lastMap[st.length]; if (prevMap) ids = ids.map((x, i) => x || prevMap[i]);
        for (let i = 0; i < st.length; i++) if (!ids[i]) { let bd = 1e9; for (let j = 0; j < st.length; j++) if (ids[j] && lab[j].trim() && Math.abs(i - j) < bd) { bd = Math.abs(i - j); ids[i] = ids[j]; } }
        if (ids.some(Boolean)) lastMap[st.length] = ids.slice();
        st.forEach((s, i) => {
          s.id = ids[i] || null; s.label = lab[i].trim();
          // transposing instruments: "in Bb", "in F", "in A", "in Es"...
          const tm = s.label.toLowerCase().match(/\bin\s*([a-h])\s*(b|♭|es|s)?\b/);
          if (tm) { let pc = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 10, h: 11 }[tm[1]]; if (tm[2] && tm[1] !== "b") pc -= 1; transOf[s.id || "?" + i] = (pc + 12) % 12; }
          s.trans = transOf[s.id || "?" + i] || 0;
          // clef + key signature at the start of the staff
          const cl = clefs.filter(c => c.x < sy.x0 + 6 * S && c.y > s.top - 2 * S && c.y < s.bot + 2 * S).sort((a, b) => a.x - b.x)[0];
          if (cl) s.clef = cl.c === "&" ? "g" : cl.c === "?" ? "f" : (Math.abs(cl.y - s.lines[2]) < S * 0.6 ? "c3" : "c4"); else s.clef = (lastClef[s.id] || "g");
          lastClef[s.id] = s.clef;
          const kx0 = cl ? cl.x + S : sy.x0, firstNote = Math.min(...heads.filter(h => h.y > s.top - 4 * S && h.y < s.bot + 4 * S && h.x > kx0).map(h => h.x), kx0 + 9 * S);
          const ks = accs.filter(a => a.x > kx0 && a.x < Math.min(firstNote - S, kx0 + 8 * S) && a.y > s.top - 2 * S && a.y < s.bot + 2 * S);
          s.key = ks.length ? (ks[0].a > 0 ? 1 : -1) * Math.min(7, ks.filter(a => a.a === ks[0].a).length) : 0;
          s.keyEnd = ks.length ? Math.max(...ks.map(a => a.x)) : kx0;
        });
        // staves without names (optimized scores hide empty staves): align with a labeled reference system by clef + key
        if (st.some(s => !s.id) && refSys) {
          const R = refSys, n = st.length, m = R.length, sim = (a, b) => (a.clef === b.clef ? 2 : 0) + (a.key === b.key ? 1.5 : 0) - (a.id && a.id !== b.id ? 9 : 0);
          const Dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(-1e9)); for (let j = 0; j <= m; j++) Dp[0][j] = 0;
          for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) Dp[i][j] = Math.max(Dp[i][j - 1], Dp[i - 1][j - 1] + sim(st[i - 1], R[j - 1]));
          let i = n, j = m; while (i > 0 && j > 0) { if (Dp[i][j] === Dp[i][j - 1]) j--; else { const s2 = st[i - 1]; if (!s2.id && sim(s2, R[j - 1]) >= 2) { s2.id = R[j - 1].id; s2.guess = true; s2.trans = transOf[s2.id] || 0; } i--; j--; } }
        }
        if (st.filter(s => s.id && !s.guess).length >= Math.max(3, (refSys || []).length)) refSys = st.map(s => ({ id: s.id, clef: s.clef, key: s.key }));
        // printed bar number above the first staff, at the left (Sibelius / Finale / Dorico print it there)
        { const nw = words.filter(w => /^\d{1,4}$/.test(w.s) && w.x > sy.x0 - 2 * S && w.x < sy.x0 + 4 * S && w.y < st[0].top + S * 0.5 && w.y > st[0].top - 5 * S).sort((a, b) => a.x - b.x)[0];
          if (nw) sy.num = +nw.s; }
        // time signature (big digits stacked on the staff) and tempo (above the first staff) per bar
        for (const m of sy.measures) {
          const ts = digits.filter(d => d.size >= 3 * S && d.x > m.x0 - S && d.x < Math.min(m.x1, m.x0 + 12 * S) && d.y > st[0].top - S && d.y < st[0].bot + 2 * S).sort((a, b) => a.y - b.y);
          if (ts.length >= 2 && [1, 2, 4, 8, 16].includes(ts[ts.length - 1].v)) m.ts = [ts[0].v, ts[ts.length - 1].v];
          const tp = tempos.filter(t => t.y < st[0].top + S && t.y > st[0].top - 12 * S && t.x > m.x0 - 2 * S && t.x < m.x1).sort((a, b) => (a.guess ? 1 : 0) - (b.guess ? 1 : 0))[0];
          if (tp) m.bpm = tp.bpm;
        }
        // notes per staff per bar (+ which pitch classes sound)
        for (const m of sy.measures) {
          m.n = st.map(() => 0); m.pc = new Array(12).fill(0); const local = {};
          for (const h of heads) {
            if (h.x < m.x0 || h.x > m.x1) continue;
            let bi = -1, bd = 1e9; st.forEach((s, i) => { const c = (s.top + s.bot) / 2, d = Math.abs(h.y - c), r = s.single ? 2.5 : 5; if (h.y > s.top - r * S && h.y < s.bot + r * S && d < bd) { bd = d; bi = i; } });
            if (bi < 0) continue; m.n[bi]++;
            const s = st[bi]; if (s.single || h.x < s.keyEnd + 0.3 * S) continue;
            const step = Math.round((s.bot - h.y) / (S / 2)), d = BASE[s.clef] + step, L = ((d % 7) + 7) % 7;
            let alt = keyAlter(s.key, L); const acc = accs.find(a => a.x < h.x - 0.2 * S && a.x > h.x - 3 * S && Math.abs(a.y - h.y) < S * 0.4);
            const lk = bi + ":" + d; if (acc) { alt = acc.a === 0 ? 0 : acc.a; local[lk] = alt; } else if (lk in local) alt = local[lk];
            m.pc[((STEP_PC[L] + alt + s.trans) % 12 + 12) % 12] += h.w;
          }
          if (!heads.length) m.n = st.map(s => { const ink = inkOf(img, S, s, m); return ink > 3 ? Math.round(ink / 2) : 0; });
          m.act = [...new Set(st.map((s, i) => m.n[i] > 0 ? s.id : null).filter(Boolean))];
          m.unk = st.filter((s, i) => m.n[i] > 0 && !s.id).length;
          m.lyr = words.filter(w => w.x >= m.x0 && w.x < m.x1 && w.y > st[0].top && w.y < st[st.length - 1].bot + 4 * S && /[а-яёіїєa-z]/i.test(w.s) && w.s.length < 18 && !/^[A-ZА-ЯЁІЇЄ№\s\d.:-]{3,}$/.test(w.s)).map(w => w.s).join(" ");
        }
      }
      // one system that was split in two (a gap between winds and strings): same bars at the same x -> merge
      for (let k = 0; k + 1 < geo.systems.length; k++) {
        const A = geo.systems[k], B = geo.systems[k + 1], S = geo.sp;
        if (A.measures.length !== B.measures.length || !A.measures.length || A.measures.some((m, q) => Math.abs(m.x1 - B.measures[q].x1) > S * 1.2)) continue;
        A.staves = A.staves.concat(B.staves); A.num = A.num || B.num; A.x0 = Math.min(A.x0, B.x0); A.x1 = Math.max(A.x1, B.x1);
        A.measures.forEach((m, q) => { const o = B.measures[q]; m.ts = m.ts || o.ts; m.bpm = m.bpm || o.bpm; m.n = m.n.concat(o.n); if (m.pc && o.pc) m.pc = m.pc.map((v, r) => v + o.pc[r]); m.act = [...new Set([...m.act, ...o.act])]; m.unk = (m.unk || 0) + (o.unk || 0); m.lyr = [m.lyr, o.lyr].filter(Boolean).join(" "); });
        geo.systems.splice(k + 1, 1); k--;
      }
      const maxSt = Math.max(0, ...geo.systems.map(sy => sy.staves.length));
      if (pages.some(p => p.maxSt >= 3) && maxSt <= 1) { opt.info && opt.info("Дальше идут отдельные партии — пропускаю"); break; }
      pages.push({ W: c.width, H: c.height, sp: geo.sp, systems: geo.systems, heads: heads.length, maxSt });
    }
    fixBarCounts(pages);
    return pages;
  }
  // printed numbers say how many bars a system really has: merge false barlines / split missed ones
  function fixBarCounts(pages) {
    const sys = pages.flatMap(p => p.systems.map(sy => ({ sy, sp: p.sp })));
    if (sys.length && !sys[0].sy.num && sys[1] && sys[1].sy.num) sys[0].sy.num = 1;
    for (let i = 0; i + 1 < sys.length; i++) {
      const a = sys[i].sy, b = sys[i + 1].sy; if (!a.num || !b.num) continue;
      const want = b.num - a.num, ms = a.measures; if (want < 1 || want > 40 || ms.length === want) continue;
      a.fixed = ms.length + "→" + want;
      while (ms.length > want) { // merge the narrowest bar into its narrower neighbour
        let k = 0; for (let j = 1; j < ms.length; j++) if (ms[j].x1 - ms[j].x0 < ms[k].x1 - ms[k].x0) k = j;
        const L = ms[k - 1], R = ms[k + 1], into = !R || (L && L.x1 - L.x0 < R.x1 - R.x0) ? k - 1 : k + 1, lo = Math.min(k, into), hi = Math.max(k, into), A = ms[lo], B = ms[hi];
        const n = A.n.map((v, q) => v + B.n[q]), pc = A.pc.map((v, q) => v + B.pc[q]);
        ms.splice(lo, 2, { ts: A.ts || B.ts, bpm: A.bpm || B.bpm, x0: A.x0, x1: B.x1, n, pc, act: [...new Set([...A.act, ...B.act])], unk: A.unk + B.unk, lyr: [A.lyr, B.lyr].filter(Boolean).join(" ") });
      }
      while (ms.length < want) { // split the widest bar in two halves
        let k = 0; for (let j = 1; j < ms.length; j++) if (ms[j].x1 - ms[j].x0 > ms[k].x1 - ms[k].x0) k = j;
        const M = ms[k], mid = (M.x0 + M.x1) / 2;
        ms.splice(k, 1, { ...M, x1: mid }, { ...M, x0: mid, ts: null, bpm: null });
      }
    }
  }

  // photos / scans: geometry + ink (instrument names unknown)
  async function analyseImages(blobs, opt = {}) {
    const pages = [];
    for (let i = 0; i < blobs.length; i++) {
      opt.info && opt.info(`Читаю ноты: страница ${i + 1}/${blobs.length}…`);
      const bm = await createImageBitmap(blobs[i]), sc = Math.min(1, 2400 / Math.max(bm.width, bm.height));
      const c = document.createElement("canvas"); c.width = Math.round(bm.width * sc); c.height = Math.round(bm.height * sc); c.getContext("2d").drawImage(bm, 0, 0, c.width, c.height);
      const img = grayOf(c), geo = geometry(img); if (!geo) { pages.push({ W: c.width, H: c.height, systems: [] }); continue; }
      for (const sy of geo.systems) { sy.staves.forEach(s => { s.id = null; s.label = ""; }); for (const m of sy.measures) { m.n = sy.staves.map(s => { const ink = inkOf(img, geo.sp, s, m); return ink > 3 ? Math.round(ink / 2) : 0; }); m.act = []; m.lyr = ""; } }
      pages.push({ W: c.width, H: c.height, sp: geo.sp, systems: geo.systems });
    }
    return pages;
  }
  // flat list of bars in reading order with normalised boxes
  function barsOf(pages) {
    const out = []; let ts = [4, 4], bpm = 0;
    pages.forEach((p, pi) => p.systems.forEach(sy => {
      const top = sy.staves[0].top - p.sp * 2, bot = sy.staves[sy.staves.length - 1].bot + p.sp * 2;
      sy.measures.forEach(m => { if (m.ts) ts = m.ts; if (m.bpm) bpm = m.bpm; const q = ts[0] * 4 / ts[1]; out.push({ q, bpm, dur: q * 60 / (bpm || 90), pc: m.pc || null, unk: m.unk || 0, page: pi, box: { x: +(m.x0 / p.W).toFixed(4), y: +(top / p.H).toFixed(4), w: +((m.x1 - m.x0) / p.W).toFixed(4), h: +((bot - top) / p.H).toFixed(4) }, act: m.act, n: m.n.reduce((a, b) => a + b, 0), lyr: m.lyr || "" }); });
    }));
    const fb = (out.find(b => b.bpm) || {}).bpm; if (fb) for (const b of out) { if (b.bpm) break; b.bpm = fb; b.dur = b.q * 60 / fb; }
    return out;
  }
  return { analysePdf, analyseImages, barsOf, geometry, grayOf };
})();
