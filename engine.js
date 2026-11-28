// MS Partiturshchik — event logic: programme parsing, piece detection, speech announcements, timing.
(function (root) {
  const T = (typeof module !== 'undefined') ? require('./tracker.js') : root.Tracker;

  // ---------- item types ----------
  const TYPES = {
    choir:  { e: '🎶', n: 'Хор', music: true, min: 5 },
    orch:   { e: '🎻', n: 'Оркестр', music: true, min: 5 },
    cong:   { e: '👥', n: 'Общее пение', music: true, min: 4 },
    solo:   { e: '🎤', n: 'Соло / ансамбль', music: true, min: 4 },
    song:   { e: '🎵', n: 'Песня', music: true, min: 4 },
    poem:   { e: '📜', n: 'Стихотворение', music: false, min: 3 },
    sermon: { e: '📖', n: 'Проповедь', music: false, min: 25 },
    testi:  { e: '💬', n: 'Свидетельство', music: false, min: 8 },
    report: { e: '🎓', n: 'Доклад', music: false, min: 15 },
    prayer: { e: '🙏', n: 'Молитва', music: false, min: 3 },
    greet:  { e: '👋', n: 'Приветствие / объявления', music: false, min: 5 },
    pause:  { e: '☕', n: 'Перерыв', music: false, min: 15 },
    other:  { e: '▫️', n: 'Другое', music: false, min: 5 },
  };
  // keyword -> type (order matters)
  const KW = [
    [/общ(ее|им)\s+пени/i, 'cong'], [/(^|[^а-яё])хор(а|ы|у|ом|ов|овое|овая|овой)?([^а-яё]|$)/i, 'choir'], [/оркестр|инструментал/i, 'orch'],
    [/соло|ансамбл|дуэт|трио|квартет|групп[аы]\s+пени/i, 'solo'], [/песн|пени[ея]|гимн|кантат/i, 'song'],
    [/стих|декламац|поэм|чтец/i, 'poem'], [/проповед|слово\s+(назидан|от)|^слово[.:\s]/i, 'sermon'],
    [/свидетельств/i, 'testi'], [/доклад|история\s+братств|исторически|^информац|^обзор|вопрос/i, 'report'],
    [/молитв|призыв/i, 'prayer'], [/приветств|объявлен|открыти|вступительн|ведущ/i, 'greet'],
    [/перерыв|обед|ужин/i, 'pause'],
  ];
  function typeOf(text) { for (const [r, t] of KW) if (r.test(text)) return t; return 'other'; }

  // ---------- programme parsing ----------
  let idc = 0; const nid = () => 'i' + Date.now().toString(36) + (idc++).toString(36);
  const SKIP = /^(распорядок|программа|порядок|европейск|тема[^а-яё]|[ivxі]+\s*част|част[ьи]\s+[ivxі\d]|\d\s*част|\d{1,2}\s+[а-яёa-z]+\s+\d{4}|\d{1,2}\.\d{1,2}\.\d{2,4}|.*конференц[а-яі]*\s*$)/i;
  function parseProgramme(text) {
    const lines = text.replace(/\r/g, '').split('\n').map(l => l.trim()).filter(Boolean);
    const merged = [];
    for (const l of lines) {
      const last = merged[merged.length - 1];
      const openQuote = last && ((last.match(/"/g) || []).length % 2 === 1 || (last.match(/«/g) || []).length > (last.match(/»/g) || []).length);
      if (last && (/[—–-]\s*$/.test(last) || openQuote)) merged[merged.length - 1] += ' ' + l;
      else merged.push(l);
    }
    const parts = [];
    for (const line of merged) for (const p of line.split(/\s+\|\s+|\s*•\s+/)) parts.push(p);
    const items = [];
    for (let raw of parts) {
      let s = raw.trim().replace(/^[-–—*•·]+\s*/, '').replace(/^\d{1,2}[.)]\s+/, '');
      if (s.length < 3 || SKIP.test(s)) continue;
      let clock = null, min = null;
      const rng = s.match(/[—–-]?\s*(\d{1,2})[:.](\d{2})\s*[–—-]\s*(\d{1,2})[:.](\d{2})\s*$/);
      if (rng) { clock = rng[1].padStart(2, '0') + ':' + rng[2]; const d = (+rng[3] * 60 + +rng[4]) - (+rng[1] * 60 + +rng[2]); if (d > 0 && d < 240) min = d; s = s.slice(0, rng.index).trim(); }
      const tm = s.match(/^(\d{1,2})[:.](\d{2})\s*[-–—]?\s*/);
      if (tm) { clock = tm[1].padStart(2, '0') + ':' + tm[2]; s = s.slice(tm[0].length); }
      if (s.includes(' / ')) { // two-line row from a photo: "«Title» / хор в сопровождении…" or "Проповедь / Имя"
        const segs = s.split(' / ').map(x => x.trim()).filter(Boolean);
        const all = segs.join(' '), q = all.match(/[«"“„]([^»"”“]+)[»"”“]/);
        const qStart = q && /^[«"“„]/.test(segs[0]);
        let title = qStart ? q[1].trim() : segs[0];
        let desc = (qStart ? all.replace(q[0], ' ') : segs.slice(1).join(' ')).replace(/\s+/g, ' ').trim();        let type = typeOf(desc); if (type === 'other' || (!qStart && typeOf(title) !== 'other' && !TYPES[type].music)) type = typeOf(title) !== 'other' ? typeOf(title) : type;
        if (type === 'other' && q) type = 'song';
        let who = desc;
        if (!TYPES[type].music) { const w = desc.split(' '); if (w.length > 1 && typeOf(w[0]) === type) who = w.slice(1).join(' '); }
        if (!q && segs.length > 1) { // no quotes: first line is the title, second line is a name or more title
          title = segs[0]; who = segs.slice(1).join(' ');
          if (typeOf(who) !== 'other' || /^[а-яёіїє]/.test(who)) { title = segs.join(' '); who = ''; }
          type = typeOf(title);
        }
        items.push({ id: nid(), type, title: cap(title), who: cap(who), clock, min, raw: raw.trim() });
        continue;
      }
      const dm = s.match(/\(?\s*(\d{1,3})\s*мин\.?\s*\)?/i);
      if (dm) { min = +dm[1]; s = s.replace(dm[0], '').trim(); }
      let who = '';
      const par = s.match(/\(([^()\d]{3,})\)/);
      if (par) { who = par[1].trim(); s = s.replace(par[0], ' ').replace(/\s+/g, ' ').trim(); }
      s = s.replace(/\s*[—–-]+\s*$/, '').trim();
      if (s.length < 3) continue;
      const type = typeOf(s);
      let title = '';
      const q = s.match(/[«"“„]([^»"”“]+)[»"”“]/);
      if (q) title = q[1].trim();
      if (!q) { const dash = s.match(/^(.+?)\s+[—–]\s+(.+)$/); if (dash && typeOf(dash[1]) !== 'other') { title = dash[2]; s = dash[1]; } }
      let colon = s.indexOf(':');
      if (colon > 0 && q && s.indexOf(q[0]) > colon) { s = s.slice(colon + 1).trim(); colon = -1; } // "Начало: Хор «X»"
      const type2 = typeOf(s);
      if (colon > 0) {
        const after = s.slice(colon + 1).replace(/[«"“„][^»"”“]+[»"”“]/, '').replace(/[—–-]+/g, ' ').trim();
        if (after && !who) who = after.replace(/^[,\s]+/, '');
        else if (after && !title) title = after;
      }
      if (!title) {
        title = (colon > 0 ? s.slice(0, colon) : s).replace(/[—–-]+\s*$/, '').trim();
        if (who && title.length < 3) title = TYPES[type].n;
      }
      items.push({ id: nid(), type: type2 !== 'other' ? type2 : type, title: cap(title), who, clock, min: min || null, raw: raw.trim() });
    }
    const mins = c => { const [h, m] = c.split(':').map(Number); return h * 60 + m; };
    items.forEach((it, i) => {
      if (it.min || !it.clock) return;
      const nx = items.slice(i + 1).find(x => x.clock);
      if (nx) { const d = mins(nx.clock) - mins(it.clock); if (d > 0 && d < 240) it.min = d; }
    });
    return items;
  }
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;

  // ---------- fuzzy matching ----------
  const STOP = new Set('и в во на с со к ко о об от для по за из у а но же не ни то это сейчас далее следующий следующая следующее хор оркестр песня песню стихотворение проповедь слово свидетельство молитва доклад общее пение исполнит исполняет прозвучит приглашаем просим читает прочитает брат сестра братья сестры наш наша нашего'.split(' '));
  const norm = s => (s || '').toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-яіїєґ0-9\s]/gi, ' ');
  const stems = s => norm(s).split(/\s+/).filter(w => w.length >= 3 && !STOP.has(w)).map(w => w.slice(0, 5));
  function overlap(a, b) { // share of a's stems found in b
    const A = stems(a), B = new Set(stems(b)); if (!A.length) return 0;
    return A.filter(w => B.has(w)).length / A.length;
  }
  // match file name to programme item
  function matchName(name, items) {
    let best = null, bs = 0;
    for (const it of items) { const s = Math.max(overlap(it.title, name), overlap(name, it.title)); if (s > bs) { bs = s; best = it; } }
    return bs >= 0.5 ? best : null;
  }

  // ---------- speech announcements ----------
  const TRIGGER = /(сейчас|далее|следующ|приглаша|прозвуч|исполн|послуша|прочита|расскаж|выйдет|скажет|поделит|споют|сыграет|слово\s+(для|предоставл)|просим)/i;
  // returns {kind:'match', item} | {kind:'new', item} | null
  function analyseSpeech(text, items, curIdx) {
    const t = norm(text); if (t.split(/\s+/).length < 3) return null;
    let best = null, bs = 0;
    items.forEach((it, i) => {
      if (i <= curIdx || it.done) return;
      const s = Math.max(overlap(it.title, t) * (stems(it.title).length >= 1 ? 1 : 0), it.who ? overlap(it.who, t) * 0.9 : 0);
      if (s > bs) { bs = s; best = it; }
    });
    if (best && bs >= 0.6) return { kind: 'match', item: best, score: bs };
    if (!TRIGGER.test(t)) return null;
    const type = typeOf(t); if (type === 'other') return null;
    // title: words after the type keyword
    const kw = KW.find(k => k[1] === type)[0];
    const m = t.match(kw); let rest = m ? t.slice(m.index + m[0].length) : t;
    rest = rest.replace(/^[а-я]*\s*/, '').split(/\s+/).filter(Boolean).slice(0, 8).join(' ');
    return { kind: 'new', item: { id: nid(), type, title: cap(rest) || TYPES[type].n, who: '', added: true, min: null, raw: text } };
  }

  // ---------- timing ----------
  function plannedSec(it, pieces) {
    if (it.min) return it.min * 60;
    const p = it.pieceId && pieces && pieces[it.pieceId];
    if (p && p.feat) return p.feat.length / T.DIM / T.FPS + 20;
    return (TYPES[it.type] || TYPES.other).min * 60;
  }
  // seconds remaining in whole programme, from current index (with elapsed in current)
  function remaining(items, curIdx, elapsed, pieces) {
    let s = 0;
    items.forEach((it, i) => {
      if (it.done || i < curIdx) return;
      const pl = plannedSec(it, pieces);
      s += i === curIdx ? Math.max(pl - elapsed, 45) : pl;
    });
    return s;
  }

  // ---------- piece detection (subsequence DTW over recent audio) ----------
  // query: Float32Array(n*DIM) recent live frames; ref: Float32Array(M*DIM). step = decimation.
  function subseq(query, ref, step) {
    const D = T.DIM, n = query.length / D | 0, M = ref.length / D | 0;
    const qn = Math.floor(n / step), mn = Math.floor(M / step);
    if (qn < 8 || mn < 8) return { cost: 9, end: 0 };
    let prev = new Float32Array(mn), curr = new Float32Array(mn);
    const pen = 0.1;
    for (let j = 0; j < qn; j++) {
      const qo = j * step * D;
      for (let i = 0; i < mn; i++) {
        const ro = i * step * D; let s = 0;
        for (let k = 0; k < D; k++) s += query[qo + k] * ref[ro + k];
        const d = 1 - s;
        if (j === 0) { curr[i] = d; continue; }
        let m = prev[i] + d + pen;                         // ref stays
        if (i > 0 && prev[i - 1] + d < m) m = prev[i - 1] + d;      // diagonal
        if (i > 1 && prev[i - 2] + d + pen < m) m = prev[i - 2] + d + pen; // ref x2
        curr[i] = m;
      }
      const t = prev; prev = curr; curr = t;
    }
    let best = Infinity, end = 0;
    for (let i = 0; i < mn; i++) if (prev[i] < best) { best = prev[i]; end = i; }
    return { cost: best / qn, end: end * step };
  }

  class Detector {
    constructor() { this.buf = []; this.maxFrames = Math.round(7 * T.FPS); this.hits = {}; }
    push(f, rms) { this.buf.push({ f: f.slice(), rms }); if (this.buf.length > this.maxFrames) this.buf.shift(); }
    musicLevel() { const b = this.buf; if (!b.length) return 0; return b.filter(x => x.rms > 0.006).length / b.length; }
    // pieces: [{id, feat}] -> {id, pos, cost} | null ; needs a stable winner twice in a row
    check(pieces) {
      if (this.buf.length < this.maxFrames * 0.9 || this.musicLevel() < 0.7) { this.hits = {}; return null; }
      const D = T.DIM, q = new Float32Array(this.buf.length * D);
      this.buf.forEach((x, j) => q.set(x.f, j * D));
      const res = pieces.filter(p => p.feat).map(p => ({ id: p.id, ...subseq(q, p.feat, 2) })).sort((a, b) => a.cost - b.cost);
      this.last = res;
      if (!res.length) return null;
      const b = res[0], second = res[1] ? res[1].cost : 9;
      const ok = b.cost < 0.32 && second - b.cost > 0.08;
      if (!ok) { this.hits = {}; return null; }
      this.hits = { [b.id]: (this.hits[b.id] || 0) + 1 };
      return this.hits[b.id] >= 2 ? { id: b.id, pos: b.end, cost: b.cost } : null;
    }
  }

  const API = { TYPES, typeOf, parseProgramme, matchName, analyseSpeech, plannedSec, remaining, subseq, Detector, stems, overlap };
  if (typeof module !== 'undefined') module.exports = API; else root.Engine = API;
})(typeof self !== 'undefined' ? self : this);
