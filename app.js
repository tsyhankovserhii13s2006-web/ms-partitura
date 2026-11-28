"use strict";
// MS Partiturshchik — UI. Разработка MS Studio.
const $ = s => document.querySelector(s);
const T = window.Tracker, E = window.Engine;
const fmt = s => { s = Math.max(0, Math.round(s)); const h = s / 3600 | 0, m = (s % 3600) / 60 | 0, x = s % 60; return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(x).padStart(2, "0"); };
const clock = ms => new Date(ms).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
function show(id) { document.querySelectorAll(".screen").forEach(s => s.classList.toggle("act", s.id === id)); }

// ---------- icons ----------
const ic = (n, s) => Icons.ic(n, s || 18);
const tIc = (type, s) => Icons.ic(Icons.typeIc(type), s || 18);
document.querySelectorAll("[data-i]").forEach(el => el.insertAdjacentHTML(el.tagName === "SPAN" ? "beforeend" : "afterbegin", ic(el.dataset.i, el.classList.contains("big") ? 26 : 18)));
function setBtn(el, icon, label) { el.innerHTML = ic(icon) + (label ? `<span>${label}</span>` : ""); }

// ---------- themes ----------
const THEMES = [["graphite", "Графит"], ["paper", "Бумага"], ["studio", "Студия"], ["contrast", "Контраст"]];
document.querySelectorAll(".themeSel").forEach(sel => {
  THEMES.forEach(([v, n]) => { const o = document.createElement("option"); o.value = v; o.textContent = n; sel.append(o); });
  sel.onchange = () => setTheme(sel.value);
});
function setTheme(t) { t = { dark: "graphite", light: "paper", ms: "studio" }[t] || t; if (!THEMES.some(x => x[0] === t)) t = "graphite"; document.body.dataset.theme = t; localStorage.theme = t; document.querySelectorAll(".themeSel").forEach(s => s.value = t); document.querySelector("meta[name=theme-color]").content = getComputedStyle(document.body).getPropertyValue("--bg").trim() || "#0c0d0f"; }
setTheme(localStorage.theme || "graphite");

// ---------- sections (instrument groups) ----------
const DEFAULT_SECS = [["choir", "", "Хор"], ["sop", "", "Сопрано"], ["alt", "", "Альты (хор)"], ["ten", "", "Тенора"], ["bas", "", "Басы (хор)"], ["solo", "", "Солист"],
  ["vn1", "", "Скрипки I"], ["vn2", "", "Скрипки II"], ["vla", "", "Альты"], ["vc", "", "Виолончели"], ["cb", "", "Контрабасы"], ["harp", "", "Арфа"], ["gtr", "", "Гитара"], ["bgtr", "", "Бас-гитара"], ["mand", "", "Мандолина / домра"],
  ["fl", "", "Флейты"], ["picc", "", "Флейта-пикколо"], ["ob", "", "Гобои"], ["eh", "", "Английский рожок"], ["ww", "", "Кларнеты"], ["bcl", "", "Бас-кларнет"], ["bsn", "", "Фаготы"], ["cbsn", "", "Контрафагот"], ["sax", "", "Саксофоны"],
  ["tp", "", "Трубы"], ["hn", "", "Валторны"], ["tbn", "", "Тромбоны"], ["tuba", "", "Туба"],
  ["timp", "", "Литавры"], ["cym", "", "Тарелки"], ["bd", "", "Большой барабан"], ["sd", "", "Малый барабан"], ["tri", "", "Треугольник"], ["gong", "", "Там-там / гонг"], ["perc", "", "Ударные"],
  ["xyl", "", "Ксилофон"], ["vib", "", "Вибрафон / маримба"], ["glock", "", "Колокольчики"], ["chimes", "", "Колокола"], ["cel", "", "Челеста"],
  ["pno", "", "Фортепиано"], ["org", "", "Орган"], ["syn", "", "Синтезатор"], ["acc", "", "Аккордеон / баян"]];
// instrument names as printed in scores (RU / UA / DE / EN / IT, full and abbreviated)
const SCORE_NAMES = [
  ["cbsn", "contrabassoon|contra-bassoon|kontrafagott|contrafagotto|контрафагот|cbsn\\.?|c\\. ?fg|kfg\\."],
  ["bcl", "bass clarinet|bassklarinette|clarinetto basso|clarone|бас-кларнет|бас кларнет|b\\. ?cl\\.?"],
  ["eh", "english horn|cor anglais|corno inglese|englischhorn|английский рожок|англ\\.? ?рож|e\\. ?h\\.|eng\\. ?hn|c\\. ?ingl"],
  ["picc", "piccolo|picc\\.?|ottavino|пикколо|флейта-пикколо"],
  ["bd", "bass drum|b\\. ?d\\.|gran cassa|g\\. ?c\\.|große trommel|grosse trommel|gr\\. ?tr|большой барабан|бол\\. ?бар|великий барабан"],
  ["sd", "snare drum|snare|side drum|s\\. ?d\\.|tamburo|kleine trommel|kl\\. ?tr|малый барабан|мал\\. ?бар|малий барабан"],
  ["cym", "cymbal|cymb|cym\\.?|crash|piatti|ptti|becken|тарелк|тарілк|platos"],
  ["tri", "triangle|triangolo|triangel|tri\\.|trgl|треугольник|трикутник"],
  ["gong", "tam-tam|tamtam|t\\.-t\\.|t\\.t\\.|gong|гонг|там-там"],
  ["glock", "glockenspiel|glock\\.?|campanelli|колокольчик|дзвіночк"],
  ["chimes", "tubular bells|chimes|campane|röhrenglocken|колокола|дзвони|bells"],
  ["cel", "celesta|челеста|cel\\."],
  ["vib", "vibraphon|vibes|vib\\.|marimba|mar\\.|вибрафон|маримба"],
  ["vn2", "(violin[eo]?|violini|vln|vl|vn|скрипк[аи]|скр|скрипк[аи] друг[аі]я?|vni?)\\.?\\s*(2|ii)(?![0-9])|second violin|друг[іи]е? скрипк"],
  ["vn1", "(violin[eo]?|violini|vln|vl|vn|скрипк[аи]|скр|vni?)\\.?\\s*(1|i)(?![0-9i])|first violin|перш[іи]е? скрипк|violin[eo]?|скрипк|violine"],
  ["vla", "viola|viole|vla\\.|vle\\.|bratsche|альт[ыи]?(?=[^а-яё]|$)"],
  ["vc", "violoncell|cello|vc\\.|vlc\\.|виолончел|віолончел|vcl"],
  ["cb", "contrabbass|contrabass|double bass|kontrabass|контрабас|cb\\.|kb\\.|d\\.b\\."],
  ["bgtr", "bass guitar|e-bass|бас-гитар|бас гитар|бас-гітар"],
  ["gtr", "guitar|gitarre|гитар|гітар|gtr\\."],
  ["harp", "harp|hp\\.|hrp|harfe|arpa|арф"],
  ["mand", "mandolin|мандолин|мандолін|домр"],
  ["fl", "flute|flöte|flauto|флейт|fl\\.|picc"],
  ["ob", "oboe|hoboe|гобо|ob\\.|english horn|англ"],
  ["ww", "clarinet|klarinette|clarinetto|кларнет|cl\\.|clar\\."],
  ["bsn", "bassoon|fagott|фагот|bsn\\.|fg\\."],
  ["sax", "saxophon|саксофон|sax"],
  ["tp", "trumpet|trompete|tromba|trombe|труб[аы]|tpt|trp\\.|tr\\.|cornet|корнет"],
  ["hn", "horn|corn[oi](?![a-z])|валторн|hn\\.|cor\\."],
  ["tbn", "trombon|posaune|тромбон|tbn\\.|pos\\."],
  ["tuba", "tuba|tba\\.|туба|тубы|bariton|euphon|баритон"],
  ["timp", "timpani|pauken|литавр|timp\\.|pk\\."],
  ["xyl", "xylophon|ксилофон|xyl\\."],
  ["perc", "percussion|drums|drum set|schlagzeug|ударн|барабан|batteria|perc\\.|tamb\\.|tambourine|бубен"],
  ["pno", "piano|klavier|фортепиано|фортепіано|рояль|pno\\.|pf\\."],
  ["syn", "synth|синтезатор|keyboard|клавишн"],
  ["org", "organ|org\\.|orgel|орган"],
  ["acc", "accordion|akkordeon|аккордеон|акордеон|баян"],
  ["sop", "soprano|sopran|сопрано"],
  ["ten", "tenor|тенор"],
  ["alt", "alto|alt(?=[^a-z]|$)"],
  ["bas", "basso|bass(?=[^a-z-]|$)|бас[ыи]?(?=[^а-яё-]|$)"],
  ["choir", "choir|chor|хор(?![а-яё]*ев)|coro"],
  ["solo", "solo|соло|vocal|вокал|голос|voice"],
].map(([id, re]) => [id, new RegExp("(^|[^a-zа-яёіїє])(" + re + ")", "i")]);
// one staff label ("Vln. I", "Хор", "Trumpet in Bb") -> instrument id
function scoreNameOf(txt) {
  const t = " " + txt.toLowerCase().replace(/\s+/g, " ") + " "; let best = null, at = 1e9;
  for (const [id, re] of SCORE_NAMES) { const m = t.match(re); if (m && m.index < at) { at = m.index; best = id; } }
  const v = t.trim().replace(/\.$/, "");
  if (/^(s|sop)$/.test(v)) return "sop"; if (/^(a|alt)$/.test(v)) return "alt"; if (/^(t|ten)$/.test(v)) return "ten"; if (/^(b|bar|bas)$/.test(v)) return "bas";
  if (/^(s\.? ?a|t\.? ?b|satb|sa|tb|ch|cho)\.?$/.test(v)) return "choir";
  return best;
}
function secsFromScore(text) {
  // labels are short lines at the start of systems; long lines are lyrics/titles
  if (text.includes("\n")) text = text.split("\n").map(l => l.trim()).filter(l => l.length >= 2 && l.length <= 28 && !/[;!?]/.test(l) && !/[а-яёіїє],/i.test(l)).join(" | ");
  const t = " " + text.replace(/\s+/g, " ").toLowerCase() + " ", found = [];
  for (const [id, re] of SCORE_NAMES) { const m = t.match(re); if (m) found.push({ id, at: m.index }); }
  let ids = found.map(f => f.id);
  const voices = ids.some(i => ["sop", "ten"].includes(i));
  if (voices && ids.includes("vla") && !/viola|vla\.|bratsche|альты? (струн|орк)/i.test(t)) { const v = found.find(f => f.id === "vla"); if (v && !found.some(f => f.id === "alt")) found.push({ id: "alt", at: v.at }); ids = ids.filter(i => i !== "vla"); if (!ids.includes("alt")) ids.push("alt"); }
  if (!voices) ids = ids.filter(i => !["alt", "bas"].includes(i) || /хор|choir|chor/.test(t));
  if (ids.includes("vn2") && !ids.includes("vn1")) ids.push("vn1");
  if (ids.includes("bgtr") || ids.includes("cb")) ids = ids.filter(i => i !== "bas" || voices);
  const order = id => (found.find(f => f.id === id) || { at: 1e9 }).at;
  return [...new Set(ids)].sort((a, b) => order(a) - order(b));
}
// put the score's instruments first in the marking grid
function applyScoreSecs(p, ids) {
  if (ids.length < 1) return;
  const all = DEFAULT_SECS.map(x => ({ id: x[0], e: x[1], n: x[2] })), custom = (p.secs || []).filter(s => !KNOWN_SEC_IDS.has(s.id));
  p.secs = [...ids.map(id => all.find(s => s.id === id)), ...custom, ...all.filter(s => !ids.includes(s.id))];
  p.scoreSecs = ids;
}
const KNOWN_SEC_IDS = new Set(DEFAULT_SECS.map(x => x[0]));
const secsOf = p => p.secs || DEFAULT_SECS.map(x => ({ id: x[0], e: x[1], n: x[2] }));
const secById = (p, id) => secsOf(p).find(s => s.id === id) || { id, e: "🎵", n: id };
const KNOWN_SEC = new Set(DEFAULT_SECS.map(x => x[0]));
const secIcon = (s, size) => KNOWN_SEC.has(s.id) ? Icons.inst(s.id, size || 40).replace('class="ic inst"', `class="ic inst f-${Icons.fam(s.id)}"`) : (!s.e || s.e === "🎵" ? Icons.ic("music", size || 40) : esc(s.e));

// ---------- IndexedDB ----------
let db;
function openDB() {
  return new Promise((ok, err) => {
    const r = indexedDB.open("partitura", 2);
    r.onupgradeneeded = () => { const d = r.result; for (const s of ["pieces", "events"]) if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: "id" }); if (!d.objectStoreNames.contains("rec")) d.createObjectStore("rec"); };
    r.onsuccess = () => { db = r.result; ok(); }; r.onerror = () => err(r.error);
  });
}
const st = (n, m) => db.transaction(n, m).objectStore(n);
const req = r => new Promise((ok, err) => { r.onsuccess = () => ok(r.result); r.onerror = () => err(r.error); });
const all = n => req(st(n, "readonly").getAll());
const get = (n, id) => req(st(n, "readonly").get(id));
const put = (n, v, k) => req(k === undefined ? st(n, "readwrite").put(v) : st(n, "readwrite").put(v, k));
const del = (n, id) => req(st(n, "readwrite").delete(id));

// ---------- dialogs / toast ----------
function dialog(title, html, okText) {
  const d = $("#dlg"); $("#dlgT").textContent = title; $("#dlgB").innerHTML = html;
  d.querySelector('button[value=ok]').textContent = okText || "OK";
  d.showModal();
  return new Promise(ok => d.addEventListener("close", () => ok(d.returnValue === "ok" ? d : null), { once: true }));
}
let toastTimer;
function toast(html, undo) {
  document.querySelector(".toast")?.remove();
  const t = document.createElement("div"); t.className = "toast"; t.innerHTML = html.replace(/^(<svg[\s\S]*?<\/svg>)?([\s\S]*)$/, "$1<span>$2</span>");
  if (undo) { const b = document.createElement("button"); b.textContent = "Отменить"; b.onclick = () => { undo(); t.remove(); }; t.append(b); }
  document.body.append(t); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.remove(), 9000);
}

// ---------- files: audio decode, PDF, DOCX ----------
async function decodeToMono(blob) {
  const buf = await blob.arrayBuffer();
  const ac = new (window.AudioContext || window.webkitAudioContext)();
  const ab = await new Promise((ok, err) => ac.decodeAudioData(buf, ok, err)); ac.close && ac.close();
  const oc = new OfflineAudioContext(1, Math.ceil(ab.duration * T.SR), T.SR);
  const s = oc.createBufferSource(); s.buffer = ab; s.connect(oc.destination); s.start();
  return (await oc.startRendering()).getChannelData(0);
}
let pdfjs = null;
async function loadPdfJs() {
  if (pdfjs) return pdfjs;
  pdfjs = await import("./vendor/pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("vendor/pdf.worker.min.mjs", location.href).href;
  return pdfjs;
}
const isPdf = f => f.type === "application/pdf" || /\.pdf$/i.test(f.name);
const isImg = f => /^image\//.test(f.type) || /\.(jpe?g|png|webp|heic)$/i.test(f.name);
const isAud = f => /^(audio|video)\//.test(f.type) || /\.(mp3|wav|m4a|aac|ogg|flac|mp4|mov|webm|mkv)$/i.test(f.name);
const isDocx = f => /\.docx$/i.test(f.name);
const isTxt = f => /\.(txt|md)$/i.test(f.name) || f.type === "text/plain";
async function pdfPages(f, info) {
  const lib = await loadPdfJs(); const doc = await lib.getDocument({ data: await f.arrayBuffer() }).promise; const pages = [];
  for (let i = 1; i <= doc.numPages; i++) {
    info && info(`Ноты «${f.name}»: страница ${i}/${doc.numPages}…`);
    const pg = await doc.getPage(i), vp = pg.getViewport({ scale: 2 });
    const c = document.createElement("canvas"); c.width = vp.width; c.height = vp.height;
    await pg.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
    pages.push(await new Promise(ok => c.toBlob(ok, "image/jpeg", 0.85)));
  }
  return pages;
}
async function pdfText(f) {
  const lib = await loadPdfJs(); const doc = await lib.getDocument({ data: await f.arrayBuffer() }).promise; let out = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const tc = await (await doc.getPage(i)).getTextContent(); let lastY = null, line = "";
    for (const it of tc.items) { const y = Math.round(it.transform[5]); if (lastY !== null && Math.abs(y - lastY) > 3) { out.push(line); line = ""; } line += it.str; lastY = y; if (it.hasEOL) { out.push(line); line = ""; lastY = null; } }
    out.push(line);
  }
  return out.join("\n");
}
// minimal ZIP reader for .docx -> word/document.xml text
async function docxText(f) {
  const b = new Uint8Array(await f.arrayBuffer()), dv = new DataView(b.buffer);
  let eocd = b.length - 22; while (eocd > 0 && dv.getUint32(eocd, true) !== 0x06054b50) eocd--;
  let p = dv.getUint32(eocd + 16, true); const n = dv.getUint16(eocd + 10, true);
  for (let i = 0; i < n; i++) {
    const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
    const name = new TextDecoder().decode(b.subarray(p + 46, p + 46 + nl));
    if (name === "word/document.xml") {
      const lnl = dv.getUint16(off + 26, true), lel = dv.getUint16(off + 28, true), data = b.subarray(off + 30 + lnl + lel, off + 30 + lnl + lel + csize);
      let xml;
      if (method === 0) xml = new TextDecoder().decode(data);
      else xml = await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();
      return xml.replace(/<w:tab\/>/g, " ").replace(/<\/w:p>/g, "\n").replace(/<w:br[^>]*\/>/g, "\n").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"');
    }
    p += 46 + nl + el + cl;
  }
  throw new Error("в .docx нет текста");
}
// OCR for photos/scans of a programme (Tesseract.js, Russian + Ukrainian; needs internet the first time)
let ocrWorker = null;
async function ocrImage(f, info) {
  if (!window.Tesseract) await new Promise((ok, err) => { const s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js"; s.onload = ok; s.onerror = () => err(new Error("нет интернета для распознавания фото")); document.head.append(s); });
  if (!ocrWorker) { info && info("Загружаю распознавание текста (один раз, ~20 МБ)…"); ocrWorker = await Tesseract.createWorker(["rus", "ukr"], 1, { logger: m => m.status === "recognizing text" && info && info(`Читаю фото… ${Math.round(m.progress * 100)}%`) }); }
  const { data } = await ocrWorker.recognize(await cleanImage(f), {}, { text: true, blocks: true });
  const lines = [];
  for (const b of data.blocks || []) for (const p of b.paragraphs) for (const l of p.lines) { const t = tidy(l.text); if (t) lines.push({ t, y: (l.bbox.y0 + l.bbox.y1) / 2, x: l.bbox.x0 }); }
  return linesToText(lines) || data.text;
}
// grayscale + threshold: dark text stays, light background/watermarks vanish
async function cleanImage(f) {
  const img = await createImageBitmap(f); const sc = Math.min(2, 2000 / img.width);
  const c = document.createElement("canvas"); c.width = img.width * sc; c.height = img.height * sc;
  const g = c.getContext("2d"); g.drawImage(img, 0, 0, c.width, c.height);
  const d = g.getImageData(0, 0, c.width, c.height), p = d.data; const hist = new Array(256).fill(0);
  for (let i = 0; i < p.length; i += 4) { const v = (p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11) | 0; p[i] = v; hist[v]++; }
  // Otsu threshold
  let tot = p.length / 4, sum = 0; for (let i = 0; i < 256; i++) sum += i * hist[i];
  let sB = 0, wB = 0, best = 0, th = 128; for (let i = 0; i < 256; i++) { wB += hist[i]; if (!wB) continue; const wF = tot - wB; if (!wF) break; sB += i * hist[i]; const mB = sB / wB, mF = (sum - sB) / wF, v = wB * wF * (mB - mF) ** 2; if (v > best) { best = v; th = i; } }
  th = Math.min(th, 120);
  for (let i = 0; i < p.length; i += 4) { const v = p[i] < th ? 0 : 255; p[i] = p[i + 1] = p[i + 2] = v; }
  g.putImageData(d, 0, 0); return c;
}
// drop OCR junk at the start of a line (stray marks from ornaments)
function tidy(t) {
  t = t.replace(/\s+/g, " ").trim();
  for (let k = 0; k < 3; k++) {
    const m = t.match(/^(\S{1,3})\s+(.+)$/); if (!m) break;
    const tok = m[1];
    if (/^\d{1,2}[:.]\d{2}$/.test(tok) || /^[«"„“]/.test(tok) || /^(в|о|с|к|у|и|на|по|за|из|от|до|для|про|об|г\.)$/i.test(tok)) break;
    if (/^[^\wа-яёіїє«"]+$/i.test(tok) || tok.length <= 2 && !/^[А-ЯЁІЇЄ][а-яё]$/.test(tok)) t = m[2]; else break;
  }
  // a stray capital letter from ornaments: "С тихотворение" -> "Стихотворение", "У хор …" -> "хор …"
  const KW = /^(стих|хор|пени|проп|молит|слов|свид|общ|симф|орк|кант|соло|ансам|прив|прих)/i;
  const s1 = t.match(/^([А-ЯЁІЇЄа-яёіїє])\s+(\S.*)$/);
  if (s1) {
    const [, ch, rest] = s1, up = ch !== ch.toLowerCase();
    if (up && /^[а-яёіїє]/.test(rest) && KW.test(ch + rest)) t = ch + rest;
    else if (KW.test(rest) || (/^[А-ЯЁІЇЄ]/.test(rest) && !"ВОСКИАЯвоския".includes(ch))) t = rest;
  }
  t = t.replace(/^\d{1,2}:\s+(?=\D)/, ""); // "15: Слово…" — hour without minutes
  if (t.length <= 2 || /^\d{1,2}[:.]?$/.test(t)) return ""; // lone letters / "15:" from ornaments
  return /[a-zа-яёіїє0-9]/i.test(t) ? t : "";
}
// rebuild rows: a time on the left + text lines on the right (like printed programmes)
function linesToText(lines) {
  for (const l of lines) { const m = l.t.match(/^(\d{1,2})[,.;\-–]?(\d{2})\d?\)?(\s|$)/); if (m && +m[1] >= 6 && +m[1] <= 23 && +m[2] < 60 && !/[:]/.test(l.t.slice(0, 5))) l.t = m[1] + ":" + m[2] + l.t.slice(m[0].length - (m[3] ? 1 : 0)); }
  const TM = /^(\d{1,2})[:.](\d{2})(?!\d)\s*(.*)$/;
  const anchors = lines.filter(l => TM.test(l.t)).sort((a, b) => a.y - b.y);
  if (anchors.length < 3) return lines.sort((a, b) => a.y - b.y).map(l => l.t).join("\n");
  let prevH = 0;
  const rows = anchors.map(a => {
    const m = a.t.match(TM); let h = +m[1];
    if (h < prevH && h + 10 >= prevH && h + 10 <= prevH + 3) h += 10; // "5:40" read instead of "15:40"
    prevH = Math.max(prevH, h);
    const rest = m[3].replace(/^\d{1,2}[:.]\s*/, "");
    return { y: a.y, time: h + ":" + m[2], parts: rest ? [{ t: rest, y: a.y }] : [] };
  });
  const head = [], tail = [];
  for (const l of lines) {
    if (TM.test(l.t)) continue;
    if (/перерыв/i.test(l.t)) { tail.push(l); continue; }
    let k = -1; for (let i = 0; i < rows.length; i++) { const lo = i ? (rows[i - 1].y + rows[i].y) / 2 : rows[0].y - 60, hi = i < rows.length - 1 ? (rows[i].y + rows[i + 1].y) / 2 : rows[i].y + 60; if (l.y >= lo && l.y < hi) { k = i; break; } }
    if (k < 0) (l.y < rows[0].y ? head : tail).push(l); else rows[k].parts.push(l);
  }
  // lines above the first time are the poster title, not programme items
  const glue = ps => { const o = []; for (const p of ps) { const last = o[o.length - 1]; if (last && last.length === 1 && /^[а-яёіїє]/.test(p)) o[o.length - 1] = last + p; else o.push(p); } return o.filter(x => x.length > 2); };
  return [...rows.map(r => r.time + " " + glue(r.parts.sort((a, b) => a.y - b.y).map(p => p.t)).join(" / ")), ...tail.map(l => l.t)].join("\n");
}
async function textOf(f, info) { if (isPdf(f)) return pdfText(f); if (isDocx(f)) return docxText(f); if (isImg(f)) return ocrImage(f, info); return f.text(); }

// ---------- HOME ----------
document.querySelectorAll("#homeTabs button").forEach(b => b.onclick = () => {
  document.querySelectorAll("#homeTabs button").forEach(x => x.classList.toggle("act", x === b));
  $("#tabEvents").style.display = b.dataset.tab === "events" ? "" : "none"; $("#tabPieces").style.display = b.dataset.tab === "pieces" ? "" : "none";
});
const MON = ["янв", "фев", "мар", "апр", "май", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
const pill = (cls, icon, txt) => `<span class="pill ${cls}">${icon ? ic(icon, 13) : ""}${txt}</span>`;
async function renderHome() {
  const evs = (await all("events")).filter(e => !e.solo).sort((a, b) => (b.date || "").localeCompare(a.date || "") || b.created - a.created);
  const pcs = Object.fromEntries((await all("pieces")).map(p => [p.id, p]));
  const box = $("#evList"); box.innerHTML = evs.length ? "" : '<div class="blank">Пока нет мероприятий.<br>Нажми «Новое мероприятие» — или «Демо со звуком», чтобы посмотреть, как это работает.</div>';
  for (const ev of evs) {
    const d = document.createElement("div"); d.className = "card evc";
    const music = ev.items.filter(i => E.TYPES[i.type]?.music), ready = music.filter(i => i.pieceId && pcs[i.pieceId]?.feat).length;
    const dt = ev.date ? new Date(ev.date + "T00:00") : new Date(ev.created);
    d.innerHTML = `<div class="date"><b>${dt.getDate()}</b><span>${MON[dt.getMonth()]}</span></div><div class="grow"><div class="nm"></div><div class="meta">${ev.time ? `<span>${esc(ev.time)}</span>·` : ""}${ev.place ? `<span>${esc(ev.place)}</span>·` : ""}<span>${ev.items.length} пунктов</span>${music.length ? pill(ready === music.length ? "ok" : ready ? "hi" : "no", "music", `ноты ${ready}/${music.length}`) : ""}</div></div>`;
    d.querySelector(".nm").textContent = ev.name;
    const a = document.createElement("button"); setBtn(a, "edit", "Изменить"); a.onclick = () => openEvEdit(ev.id, 2);
    const b = document.createElement("button"); b.className = "pri"; setBtn(b, "play", "Эфир"); b.onclick = () => openEv(ev.id);
    const c = document.createElement("button"); c.className = "icon ghost"; c.title = "Удалить"; setBtn(c, "trash"); c.onclick = async () => { if (confirm("Удалить «" + ev.name + "»? Композиции останутся.")) { await del("events", ev.id); renderHome(); } };
    d.append(a, b, c); box.append(d);
  }
  const ps = (await all("pieces")).sort((a, b) => b.created - a.created);
  const pb = $("#pieces"); pb.innerHTML = ps.length ? "" : '<div class="blank">Пока нет композиций. Перетащи записи и ноты в поле выше.</div>';
  for (const p of ps) {
    const d = document.createElement("div"); d.className = "card evc pcard"; d.dataset.id = p.id;
    const th = p.pages?.length ? `<div class="thumb" style="background-image:url(${blobUrl(p.pages[0])})"></div>` : `<div class="tile">${ic("music", 20)}</div>`;
    d.innerHTML = `${th}<div class="grow"><div class="nm"></div><div class="meta">${pieceStatus(p)}</div><div class="pbar"><i></i></div></div>`;
    d.querySelector(".nm").textContent = p.name;
    if (p.audio) { const pl = document.createElement("button"); pl.className = "play pri"; pl.title = "Прослушать"; pl.innerHTML = ic(libPlayer.id === p.id && !libPlayer.a.paused ? "pause" : "play", 18); pl.onclick = () => libPlay(p); d.prepend(pl); }
    const a = document.createElement("button"); setBtn(a, "file", "Открыть"); a.title = "Ноты, запись и разметка"; a.onclick = () => { libStop(); openPrep(p.id); };
    const l = document.createElement("button"); l.className = "pri"; setBtn(l, "play", "Эфир"); l.title = "Эфир только этой песни (без мероприятия)"; l.disabled = !p.feat; l.onclick = () => { libStop(); soloLive(p); };
    const c = document.createElement("button"); c.className = "icon ghost"; c.title = "Удалить"; setBtn(c, "trash"); c.onclick = async () => { if (confirm("Удалить «" + p.name + "»?")) { await del("pieces", p.id); renderHome(); } };
    d.append(a, l, c); pb.append(d);
  }
}
// ---------- compositions without an event: upload, listen, solo live ----------
const libPlayer = { a: new Audio(), id: null, url: null };
libPlayer.a.ontimeupdate = () => { const c = document.querySelector(`.pcard[data-id="${libPlayer.id}"] .pbar i`); if (c) c.style.width = (libPlayer.a.currentTime / (libPlayer.a.duration || 1) * 100) + "%"; };
libPlayer.a.onended = () => libStop();
function libPlay(p) {
  if (libPlayer.id === p.id && !libPlayer.a.paused) { libPlayer.a.pause(); libMark(); return; }
  if (libPlayer.id !== p.id) { if (libPlayer.url) URL.revokeObjectURL(libPlayer.url); libPlayer.url = URL.createObjectURL(p.audio); libPlayer.a.src = libPlayer.url; libPlayer.id = p.id; }
  libPlayer.a.play(); libMark();
}
function libStop() { libPlayer.a.pause(); libMark(); }
function libMark() {
  document.querySelectorAll(".pcard").forEach(c => { const on = c.dataset.id === libPlayer.id && !libPlayer.a.paused; c.classList.toggle("playing", c.dataset.id === libPlayer.id); const b = c.querySelector(".play"); if (b) b.innerHTML = ic(on ? "pause" : "play", 18); });
}
async function libImport(files) {
  files = [...files].filter(f => isAud(f) || isPdf(f) || isImg(f) || /\.json$/i.test(f.name)); if (!files.length) return;
  const info = t => $("#libInfo").innerHTML = t;
  const base = n => n.replace(/\.[^.]+$/, "").replace(/[_\-\s]*(партитура|ноты|score|full|эталон|запись|аудио|audio|ref|cues|метки)/gi, "").replace(/[_]+/g, " ").trim().toLowerCase();
  const groups = {}; for (const f of files) (groups[base(f.name)] ||= []).push(f);
  const all_ = await all("pieces"), names = Object.keys(groups); let n = 0;
  for (const [gi, k] of names.entries()) {
    const fs = groups[k], nice = fs[0].name.replace(/\.[^.]+$/, "").replace(/[_\-\s]*(партитура|ноты|score|full|эталон|запись|аудио|audio|ref|cues|метки)/gi, "").replace(/_/g, " ").replace(/[\s\-–—]+$/, "").trim();
    const p = all_.find(x => x.name.toLowerCase() === nice.toLowerCase()) || newPiece(nice);
    await loadIntoPiece(p, fs, t => info(`${gi + 1}/${names.length} · ${t}`)); await put("pieces", p); n++;
  }
  info(`${ic("check", 14)} Загружено композиций: <b>${n}</b>`); renderHome();
}
$("#fLib").onchange = e => { const fs = [...e.target.files]; e.target.value = ""; libImport(fs); };
$("#fLibDir").onchange = e => { const fs = [...e.target.files]; e.target.value = ""; libImport(fs); };
{ const z = $("#dropLib"); z.addEventListener("dragover", e => { e.preventDefault(); z.classList.add("over"); }); z.addEventListener("dragleave", () => z.classList.remove("over")); z.addEventListener("drop", async e => { e.preventDefault(); z.classList.remove("over"); libImport(await dropped(e.dataTransfer)); }); }
// live view for a single song: a hidden one-item event
async function soloLive(p) {
  const id = "solo-" + p.id, ev = (await get("events", id)) || { id, solo: true, created: Date.now() };
  Object.assign(ev, { name: p.name, curIdx: 0, curStart: Date.now(), items: [{ id: "i" + p.id, type: "choir", title: p.name, who: "", pieceId: p.id }] });
  await put("events", ev); openEv(id);
}
function pieceStatus(p) {
  if (p.busy) return pill("no", "wave", "читаю ноты…");
  return pill(p.pages?.length ? "ok" : "no", "file", p.pages?.length ? `ноты · ${p.pages.length} стр.` : "нет нот") +
    (p.synth ? pill("ok", "wave", "слежение по нотам") : pill(p.feat ? "ok" : "no", "wave", p.feat ? `запись · ${fmt(p.feat.length / T.DIM / T.FPS)}` : "нет записи")) +
    pill(p.cues?.length ? "ok" : "no", "check", p.cues?.length ? `разметка · ${p.cues.length}` : "не размечено");
}
async function exportProject(evId) {
  const e = await get("events", evId), ids = [...new Set(e.items.map(i => i.pieceId).filter(Boolean))], pieces = [];
  for (const id of ids) { const p = await get("pieces", id); if (!p) continue; pieces.push({ id: p.id, name: p.name, cues: p.cues, secs: p.secs || null, scoreSecs: p.scoreSecs || null, audioName: p.audioName || null, audio: p.audio ? await b64(p.audio) : null, pages: await Promise.all((p.pages || []).map(b64)) }); }
  const ev2 = JSON.parse(JSON.stringify(e)); delete ev2.curIdx; delete ev2.curStart; delete ev2.log; delete ev2.speech; ev2.items.forEach(i => { delete i.start; delete i.end; delete i.done; });
  download(new Blob([JSON.stringify({ app: "ms-partitura-project", v: 1, by: "Media Stream Studio", event: ev2, pieces })], { type: "application/json" }), (e.name || "проект").replace(/[\\/:*?"<>|]/g, "_") + ".msproj");
}
$("#impEvent").onchange = async e => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  try {
    const j = JSON.parse(await f.text()); if (j.app !== "ms-partitura-project") throw new Error("это не проект MS Partiturshchik");
    const map = {};
    for (const q of j.pieces) {
      const p = newPiece(q.name); p.cues = q.cues || []; p.secs = q.secs || undefined; p.scoreSecs = q.scoreSecs || undefined; p.audioName = q.audioName;
      for (const u of q.pages || []) p.pages.push(await fromB64(u));
      if (q.audio) { p.audio = await fromB64(q.audio); p.feat = await T.features(await decodeToMono(p.audio)); }
      await put("pieces", p); map[q.id] = p.id;
    }
    const ev = j.event; ev.id = "e" + Date.now().toString(36); ev.created = Date.now(); ev.items.forEach(i => { if (i.pieceId) i.pieceId = map[i.pieceId] || null; });
    await put("events", ev); renderHome(); toast(`${ic("check")}Проект «${esc(ev.name)}» открыт`);
  } catch (err) { alert("Не удалось открыть проект: " + err.message); }
};
$("#eeExport").onclick = () => exportProject(ev.id);
$("#evNew").onclick = async () => {
  const ev = { id: "e" + Date.now().toString(36), name: "", date: new Date().toISOString().slice(0, 10), created: Date.now(), items: [] };
  await put("events", ev); openEvEdit(ev.id, 1);
};
$("#btnNew").onclick = async () => { const p = newPiece($("#newName").value.trim() || "Композиция"); await put("pieces", p); $("#newName").value = ""; openPrep(p.id); };
const newPiece = name => ({ id: "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name, created: Date.now(), pages: [], cues: [] });

// ---------- EVENT WIZARD ----------
let ev = null, pieceList = [], step = 1;
async function openEvEdit(id, s) {
  ev = await get("events", id); pieceList = await all("pieces"); show("evEdit");
  $("#fName").value = ev.name || ""; $("#fDate").value = ev.date || ""; $("#fTime").value = ev.time || ""; $("#fPlace").value = ev.place || "";
  eeHead(); renderItems(); eeInfo(); goStep(s || (ev.items.length ? 2 : 1));
}
function eeHead() { $("#eeTitle").textContent = ev.name || "Новое мероприятие"; const dt = ev.date ? new Date(ev.date + "T00:00").toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" }) : ""; $("#eeSub").textContent = [dt, ev.time, ev.place].filter(Boolean).join(" · ") || "Подготовка"; }
function goStep(n) {
  if (n > 1 && !ev.name.trim()) { ev.name = "Мероприятие " + (ev.date ? new Date(ev.date + "T00:00").toLocaleDateString("ru-RU") : ""); $("#fName").value = ev.name; saveEv(); eeHead(); }
  step = n;
  document.querySelectorAll("#evEdit .pane").forEach(p => p.classList.toggle("act", +p.dataset.pane === n));
  document.querySelectorAll("#steps .step").forEach(b => { const k = +b.dataset.step; b.classList.toggle("act", k === n); b.classList.toggle("done", k < n || (k === 1 && !!ev.name) || (k === 2 && ev.items.length > 0)); });
  if (n === 3) renderMusic();
  $("#evEdit .wrap").scrollTop = 0;
}
document.querySelectorAll("#steps .step").forEach(b => b.onclick = () => goStep(+b.dataset.step));
document.querySelectorAll("#evEdit [data-go]").forEach(b => b.onclick = () => goStep(+b.dataset.go));
for (const [sel, key] of [["#fName", "name"], ["#fDate", "date"], ["#fTime", "time"], ["#fPlace", "place"]]) $(sel).oninput = e => { ev[key] = e.target.value; saveEv(); eeHead(); };
const saveEv = () => put("events", ev);
function eeInfo(t) { $("#eeInfo").innerHTML = t ?? (ev.items.length ? `${ev.items.length} пунктов. Проверь названия и типы — пункты без нот (проповедь, стих) идут просто по времени.` : ""); }
function eeInfo3(t) { $("#eeInfo3").innerHTML = t ?? ""; }
function renderItems() {
  const box = $("#eeItems"); box.innerHTML = "";
  ev.items.forEach((it, i) => {
    const r = document.createElement("div"); r.className = "it";
    const tsel = Object.entries(E.TYPES).map(([k, v]) => `<option value="${k}" ${k === it.type ? "selected" : ""}>${v.n}</option>`).join("");
    r.innerHTML = `<div class="n">${i + 1}</div><input class="clk" type="text" placeholder="время"><select class="ty">${tsel}</select><input class="ti" type="text" placeholder="Название"><input class="who" type="text" placeholder="Кто"><input class="min" type="number" min="0" placeholder="мин"><div class="btns"><button class="sm icon ghost up" title="Выше">${ic("back", 14).replace("M15 18l-6-6 6-6", "M6 15l6-6 6 6")}</button><button class="sm icon ghost dn" title="Ниже">${ic("back", 14).replace("M15 18l-6-6 6-6", "M6 9l6 6 6-6")}</button><button class="sm icon ghost rm" title="Удалить">${ic("trash", 14)}</button></div>`;
    r.querySelector(".ti").value = it.title; r.querySelector(".who").value = it.who || ""; r.querySelector(".min").value = it.min || ""; r.querySelector(".clk").value = it.clock || "";
    r.querySelector(".min").placeholder = Math.round(E.plannedSec(it, pmap()) / 60) + " мин";
    r.querySelector(".clk").onchange = e => { it.clock = e.target.value.trim() || null; saveEv(); };
    r.querySelector(".ty").onchange = e => { it.type = e.target.value; saveEv(); };
    r.querySelector(".ti").onchange = e => { it.title = e.target.value; saveEv(); };
    r.querySelector(".who").onchange = e => { it.who = e.target.value; saveEv(); };
    r.querySelector(".min").onchange = e => { it.min = +e.target.value || null; saveEv(); };
    r.querySelector(".up").onclick = () => { if (i) { ev.items.splice(i - 1, 0, ev.items.splice(i, 1)[0]); saveEv(); renderItems(); } };
    r.querySelector(".dn").onclick = () => { if (i < ev.items.length - 1) { ev.items.splice(i + 1, 0, ev.items.splice(i, 1)[0]); saveEv(); renderItems(); } };
    r.querySelector(".rm").onclick = () => { ev.items.splice(i, 1); saveEv(); renderItems(); };
    box.append(r);
  });
}
// step 3: every music item with its notes / recording / marks
function renderMusic() {
  const box = $("#eeMusic"); box.innerHTML = ""; const pm = pmap();
  const music = ev.items.filter(i => E.TYPES[i.type]?.music);
  if (!music.length) { box.innerHTML = '<div class="blank">Пока нет песен. Перетащи ноты (и записи, если есть) в поле выше — каждая песня станет пунктом распорядка.</div>'; return; }
  for (const it of music) {
    const p = it.pieceId && pm[it.pieceId];
    const d = document.createElement("div"); d.className = "card mrow";
    const psel = `<option value="">— не привязано —</option>` + pieceList.map(x => `<option value="${x.id}" ${x.id === it.pieceId ? "selected" : ""}>${esc(x.name)}</option>`).join("");
    d.innerHTML = `<div class="tile">${tIc(it.type, 20)}</div><div class="grow"><div class="nm"></div><div class="st">${p ? pieceStatus(p) : pill("no", "", "нет файлов")}</div></div><select class="pc" style="max-width:200px">${psel}</select><label class="btn sm">${ic("upload", 15)}Файлы<input type="file" multiple accept="audio/*,video/*,application/pdf,image/*,.json"></label>`;
    d.querySelector(".nm").textContent = itemTitle(it) + (it.who ? " — " + it.who : "");
    d.querySelector(".pc").onchange = e => { it.pieceId = e.target.value || null; saveEv(); renderMusic(); };
    d.querySelector("input[type=file]").onchange = async e => { const fs = [...e.target.files]; e.target.value = ""; if (fs.length) await attachToItem(it, fs); };
    if (p) { const b = document.createElement("button"); b.className = "sm"; setBtn(b, "edit", "Разметить"); b.onclick = () => { prepReturn = () => openEvEdit(ev.id, 3); openPrep(p.id); }; d.append(b); }
    box.append(d);
  }
}
async function attachToItem(it, files) {
  let p = it.pieceId && pieceList.find(x => x.id === it.pieceId);
  if (!p) { p = newPiece(itemTitle(it)); pieceList.push(p); it.pieceId = p.id; }
  await loadIntoPiece(p, files, (t) => eeInfo3(t)); await put("pieces", p); await saveEv(); eeInfo3(`Готово: «${esc(p.name)}»`); renderMusic();
}
async function loadIntoPiece(p, fs, info) {
  for (const f of fs.filter(isAud)) { info(`«${esc(p.name)}»: анализ записи…`); try { const sig = await decodeToMono(f); p.feat = await T.features(sig); p.audio = f; p.audioName = f.name; p.synth = false; } catch (err) { info("Не читается " + esc(f.name)); await sleep(900); } }
  const sc = fs.filter(f => isPdf(f) || isImg(f)).sort((a, b) => a.name.localeCompare(b.name));
  if (sc.length) { p.pages = []; p.pdf = sc.length === 1 && isPdf(sc[0]) ? sc[0] : null; let txt = ""; for (const f of sc) { try { p.pages.push(...(isPdf(f) ? await pdfPages(f, info) : [f])); if (isPdf(f)) txt += "\n" + await pdfText(f); } catch (err) { info("Ноты не открылись: " + esc(err.message)); await sleep(900); } } applyScoreSecs(p, secsFromScore(txt)); }
  for (const f of fs.filter(f => /\.json$/i.test(f.name))) { try { const j = JSON.parse(await f.text()); p.cues = j.cues || j; if (j.secs) p.secs = j.secs; } catch (err) { } }
  if (p.audio && p.pages.length && !p.cues.some(c => !c.auto)) { const e = await autoMark(p, info); if (e) info(esc(p.name) + ": " + e); }
  else if (!p.audio && p.pages.length && !p.cues.some(c => !c.auto)) { const e = await scoreRef(p, info); if (e) info(esc(p.name) + ": " + e); }
}
// no recording: build the "reference" from the notes themselves (harmony of every bar, ~2.4 s per bar);
// live the follower then matches the hall sound to these chords and keeps its own tempo.
const BAR_SEC = 2.4;
async function scoreRef(p, info = () => {}) {
  let pages;
  try {
    if (p.pdf) pages = await OMR.analysePdf(await loadPdfJs(), await p.pdf.arrayBuffer(), { nameOf: scoreNameOf, info: t => info(`«${esc(p.name)}»: ${t}`) });
    else pages = await OMR.analyseImages(p.pages, { info: t => info(`«${esc(p.name)}»: ${t}`) });
  } catch (e) { return "ноты не прочитались: " + e.message; }
  const bars = OMR.barsOf(pages); if (bars.length < 2) return "в нотах не нашёл тактов";
  const fpb = Math.round(BAR_SEC * T.FPS), feat = new Float32Array(bars.length * fpb * T.DIM), v = new Float32Array(T.DIM);
  bars.forEach((b, i) => {
    v.fill(0); const pc = b.pc || [], mx = Math.max(0, ...pc);
    if (mx > 0) { let mean = 0; for (let k = 0; k < 12; k++) { v[k] = Math.log1p(20 * (pc[k] || 0) / mx); mean += v[k] / 12; } let n = 0; for (let k = 0; k < 12; k++) { v[k] -= mean; n += v[k] * v[k]; } n = Math.sqrt(n) || 1; for (let k = 0; k < 12; k++) v[k] /= n; }
    for (let j = 0; j < fpb; j++) feat.set(v, (i * fpb + j) * T.DIM);
  });
  p.feat = feat; p.synth = true; p.audio = null;
  p.cues = bars.map((b, i) => ({ t: +(i * BAR_SEC).toFixed(2), active: b.act.slice(), page: b.page, box: b.box, auto: true, bar: i + 1, n: b.n, bpm: b.bpm || 0 }));
  const ids = [...new Set(bars.flatMap(b => b.act))]; if (ids.length) applyScoreSecs(p, ids.concat((p.scoreSecs || []).filter(x => !ids.includes(x))));
  p.auto = { bars: bars.length, at: Date.now(), ai: [], synth: true };
  info(`«${esc(p.name)}»: ${bars.length} тактов прочитано, слежение по нотам`); return null;
}
// ---------- automatic marking: read the score (bars + who plays) and put it on the recording's time line ----------
async function autoMark(p, info = () => {}) {
  if (!p.audio) return "нет записи-эталона";
  let pages = null;
  try {
    if (p.pdf) pages = await OMR.analysePdf(await loadPdfJs(), await p.pdf.arrayBuffer(), { nameOf: scoreNameOf, info: t => info(`«${esc(p.name)}»: ${t}`) });
    else pages = await OMR.analyseImages(p.pages, { info: t => info(`«${esc(p.name)}»: ${t}`) });
  } catch (e) { return "ноты не прочитались: " + e.message; }
  const bars = OMR.barsOf(pages); if (bars.length < 2) return "в нотах не нашёл тактов";
  info(`«${esc(p.name)}»: ${bars.length} тактов. ИИ слушает запись…`);
  if (Hear.state === "off" || Hear.state === "fail") await Hear.load();
  const sig = await decodeToMono(p.audio);
  const rows = await Align.audioFeatures(sig, T.SR, Hear.state === "ready" ? Hear.model : null, pr => info(`«${esc(p.name)}»: ИИ слушает запись… ${Math.round(pr * 100)}%`));
  if (!p.feat) p.feat = await T.features(sig); Align.attachChroma(rows, p.feat, T.DIM, T.FPS);
  const res = Align.align(bars, rows); if (!res) return "не получилось сопоставить ноты и запись";
  p.cues = Align.cuesFrom(bars, res);
  const ids = [...new Set(bars.flatMap(b => b.act))]; if (ids.length) applyScoreSecs(p, ids.concat((p.scoreSecs || []).filter(x => !ids.includes(x))));
  p.auto = { bars: bars.length, at: Date.now(), ai: res.dims.filter(d => d !== "loud") };
  await put("pieces", p); return null;
}
const pmap = () => Object.fromEntries(pieceList.map(p => [p.id, p]));
function addProgramme(text) {
  const items = E.parseProgramme(text);
  if (!items.length) { eeInfo("Не нашёл пунктов в тексте. Попробуй «Ввести текстом»."); return 0; }
  ev.items = ev.items.concat(items); autoLink(); saveEv(); renderItems(); eeInfo(`Распознано пунктов: <b>+${items.length}</b>, всего в распорядке: <b>${ev.items.length}</b>. Проверь список — исправить можно прямо в строках.`); goStep(2); return items.length;
}
function autoLink() {
  for (const p of pieceList) {
    if (ev.items.some(i => i.pieceId === p.id)) continue;
    const it = E.matchName(p.name, ev.items.filter(i => !i.pieceId && E.TYPES[i.type].music)) || E.matchName(p.name, ev.items.filter(i => !i.pieceId));
    if (it) it.pieceId = p.id;
  }
}
async function loadProgrammeFile(f) { try { eeInfo("Читаю распорядок…"); addProgramme(await textOf(f, eeInfo)); } catch (err) { eeInfo("Не получилось прочитать: " + esc(err.message)); } }
$("#fProg").onchange = async e => { const f = e.target.files[0]; e.target.value = ""; if (f) loadProgrammeFile(f); };
$("#btnPaste").onclick = async () => { const d = await dialog("Распорядок текстом", '<p class="muted" style="margin-top:0">Каждый пункт с новой строки. Например:<br>10:00 Приветствие и молитва<br>Хор «Отче наш»<br>Стихотворение: Марина Орехова<br>Проповедь: Орехов В.М. (25 мин)</p><textarea id="pasteTa"></textarea>', "Добавить"); if (d) addProgramme($("#pasteTa").value); };
$("#eeSkip").onclick = () => goStep(3);
$("#eeAdd").onclick = () => { ev.items.push({ id: "i" + Date.now().toString(36), type: "other", title: "", who: "" }); saveEv(); renderItems(); };
$("#eeClear").onclick = () => { if (confirm("Очистить распорядок?")) { ev.items = []; saveEv(); renderItems(); eeInfo(); } };
$("#eeBack").onclick = () => { show("home"); renderHome(); };
$("#eeDone").onclick = () => { show("home"); renderHome(); };
$("#eeLive").onclick = $("#eeLive2").onclick = () => openEv(ev.id);
$("#fDir").onchange = e => { const fs = [...e.target.files]; e.target.value = ""; importFiles(fs); };
$("#fFiles").onchange = e => { const fs = [...e.target.files]; e.target.value = ""; importFiles(fs); };
// drag & drop (files and folders)
async function dropped(dt) {
  const out = [], walk = async en => {
    if (en.isFile) out.push(await new Promise(ok => en.file(ok)));
    else if (en.isDirectory) { const r = en.createReader(); let batch; do { batch = await new Promise(ok => r.readEntries(ok)); for (const x of batch) await walk(x); } while (batch.length); }
  };
  const ents = [...dt.items].map(i => i.webkitGetAsEntry && i.webkitGetAsEntry()).filter(Boolean);
  if (ents.length) { for (const en of ents) await walk(en); return out; }
  return [...dt.files];
}
for (const [id, fn] of [["#dropProg", fs => fs[0] && loadProgrammeFile(fs[0])], ["#dropFiles", fs => importFiles(fs)]]) {
  const z = $(id);
  z.addEventListener("dragover", e => { e.preventDefault(); z.classList.add("over"); });
  z.addEventListener("dragleave", () => z.classList.remove("over"));
  z.addEventListener("drop", async e => { e.preventDefault(); z.classList.remove("over"); fn(await dropped(e.dataTransfer)); });
}
// group files by base name -> pieces; programme files -> schedule
async function importFiles(files) {
  if (!files.length) return;
  const base = n => n.replace(/\.[^.]+$/, "").replace(/[_\-\s]*(партитура|ноты|score|full|эталон|запись|аудио|audio|ref|cues|метки)/gi, "").replace(/[_]+/g, " ").trim().toLowerCase();
  const progFiles = files.filter(f => (isDocx(f) || isTxt(f) || isPdf(f) || isImg(f)) && /распоряд|программ|порядок|program/i.test(f.name));
  for (const f of progFiles) { eeInfo3("Распорядок: " + esc(f.name)); try { addProgramme(await textOf(f, eeInfo3)); goStep(3); } catch (err) { } }
  const groups = {};
  for (const f of files) { if (progFiles.includes(f)) continue; if (!(isAud(f) || isPdf(f) || isImg(f) || /\.json$/i.test(f.name))) continue; (groups[base(f.name)] ||= []).push(f); }
  const names = Object.keys(groups); if (!names.length) return;
  // 1) right away: every file name becomes a song in the schedule (before the slow analysis)
  const todo = []; let added = 0; const myEv = ev;
  for (const k of names) {
    const fs = groups[k], nice = fs[0].name.replace(/\.[^.]+$/, "").replace(/[_\-\s]*(партитура|ноты|score|full|эталон|запись|аудио|audio|ref|cues|метки)/gi, "").replace(/_/g, " ").replace(/[\s\-–—]+$/, "").trim() || fs[0].name;
    let p = pieceList.find(x => x.name.toLowerCase() === nice.toLowerCase());
    if (!p) { p = newPiece(nice); p.busy = true; pieceList.push(p); await put("pieces", p); }
    todo.push([p, fs]);
  }
  autoLink();
  for (const [p] of todo) if (!myEv.items.some(i => i.pieceId === p.id)) { myEv.items.push({ id: "i" + Date.now().toString(36) + added, type: "choir", title: p.name, who: "", pieceId: p.id }); added++; }
  await put("events", myEv); if (ev === myEv) { renderItems(); renderMusic(); goStep(3); }
  liveSync(myEv.id, true);
  // 2) then read notes / recordings one by one (the schedule is already usable)
  for (const [gi, [p, fs]] of todo.entries()) {
    const say = t => { if (ev === myEv) eeInfo3(`${gi + 1}/${todo.length} · ${t}`); };
    await loadIntoPiece(p, fs, say); delete p.busy; await put("pieces", p);
    if (ev === myEv) renderMusic(); liveSync(myEv.id, false, p);
  }
  const music = myEv.items.filter(i => E.TYPES[i.type]?.music);
  if (ev === myEv) eeInfo3(`${ic("check", 14)} Готово. Песен в распорядке: <b>${music.filter(i => i.pieceId).length}</b>${added ? ` (новых: ${added})` : ""}.`);
}
// the live screen is already open for this event: pick up new songs / finished analysis
async function liveSync(evId, items, p) {
  if (!L.ev || L.ev.id !== evId || !$("#ev").classList.contains("act")) return;
  if (items) { const e = await get("events", evId); L.ev.items = e.items; L.pieces = Object.fromEntries((await all("pieces")).map(x => [x.id, x])); }
  if (p) { L.pieces[p.id] = p; if (curItem()?.pieceId === p.id) loadItemMedia(L.idx, 0); }
  renderSched(); renderCurrent();
}

// ---------- PIECE PREP ----------
let cur = null, prepPage = 0, prepActive = new Set(), urls = [], prepReturn = null, prepCam = null, selCue = null;
const CAMS = [1, 2, 3, 4, 5, 6];
const freeUrls = () => { urls.forEach(u => URL.revokeObjectURL(u)); urls = []; };
const blobUrl = b => { const u = URL.createObjectURL(b); urls.push(u); return u; };
async function openPrep(id) {
  cur = await get("pieces", id); freeUrls(); show("prep"); $("#prepTitle").textContent = cur.name;
  if (cur.audio) $("#prepAudio").src = blobUrl(cur.audio); else $("#prepAudio").removeAttribute("src");
  prepPage = 0; prepActive = new Set(); prepCam = null; selCue = null; renderPrepPage(); renderSecGrid(); renderCamRow(); renderCues(); prepInfo();
}
function prepInfo(t) { $("#prepInfo").innerHTML = t || ((cur.auto && cur.cues.some(c => c.auto) ? `<b>Авто-разметка ИИ:</b> ${cur.auto.bars} тактов, инструменты по нотам${cur.auto.ai.length ? ", время по звуку (громкость + пение)" : ", время по громкости"}. Поправить: нажми такт → выбери инструменты/камеру. · ` : "") + (cur.cues.some(c => c.auto) ? (cur.feat ? "Запись: " + esc(cur.audioName || "") : "") : (cur.feat ? "Запись: " + esc(cur.audioName || "") + " (" + fmt(cur.feat.length / T.DIM / T.FPS) + ")" : "Загрузи запись этой композиции (кнопка «Запись»).") + " · " + (cur.pages.length ? cur.pages.length + " стр. нот" : "Загрузи ноты") + " · Включи запись. Когда начинается такт — <b>обведи его на нотах мышкой/пальцем</b>, отметь инструменты и камеру. <kbd>P</kbd> — перелистнуть, <kbd>Пробел</kbd> — пауза.")); }
$("#btnAuto").onclick = async () => {
  if (cur.cues.some(c => !c.auto) && !confirm("Заменить ручную разметку автоматической?")) return;
  const b = $("#btnAuto"); b.disabled = true;
  const e = await autoMark(cur, t => prepInfo(t)); b.disabled = false;
  if (e) prepInfo(esc(e)); else { prepInfo(); renderSecGrid(); renderCues(); renderBars(); toast(`${ic("check")}Готово: ${cur.cues.length} тактов размечено автоматически`); }
};
function renderPrepPage() {
  const box = $("#prepPage"); box.innerHTML = "";
  if (!cur.pages.length) { box.innerHTML = '<span class="muted">Нет нот</span>'; $("#pgNum").textContent = "стр. –"; return; }
  prepPage = Math.max(0, Math.min(cur.pages.length - 1, prepPage));
  const img = new Image(); img.src = blobUrl(cur.pages[prepPage]); img.draggable = false; box.append(img); $("#pgNum").textContent = `стр. ${prepPage + 1}/${cur.pages.length}`;
  const lay = document.createElement("div"); lay.className = "bars"; box.append(lay);
  img.onload = () => renderBars();
  enableBarDraw(box, img);
}
// rectangles of the marked bars on this page (number + camera)
function imgRect(box, img) { const b = box.getBoundingClientRect(), r = img.getBoundingClientRect(); return { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height }; }
function renderBars() {
  const box = $("#prepPage"), img = box.querySelector("img"), lay = box.querySelector(".bars"); if (!img || !lay) return;
  const R = imgRect(box, img); lay.innerHTML = "";
  cur.cues.forEach((c, i) => {
    if (!c.box || (c.page || 0) !== prepPage) return;
    const d = document.createElement("div"); d.className = "bar" + (c === selCue ? " sel" : "") + (c.auto ? " auto" : ""); d.dataset.k = i;
    Object.assign(d.style, { left: R.x + c.box.x * R.w + "px", top: R.y + c.box.y * R.h + "px", width: c.box.w * R.w + "px", height: c.box.h * R.h + "px" });
    d.innerHTML = `<span>${i + 1}${c.cam ? " · К" + c.cam : ""}</span>`;
    d.onpointerdown = e => { e.stopPropagation(); selectCue(c); };
    lay.append(d);
  });
}
function selectCue(c) {
  selCue = c; const a = $("#prepAudio"); if (a.src) a.currentTime = c.t;
  prepActive = new Set(c.active); prepCam = c.cam || null; renderSecGrid(); renderCamRow(); renderBars(); renderCues();
}
function enableBarDraw(box, img) {
  let st = null, tmp = null;
  box.onpointerdown = e => {
    if (e.target !== img) return; e.preventDefault();
    const R = img.getBoundingClientRect(); st = { x: (e.clientX - R.left) / R.width, y: (e.clientY - R.top) / R.height, R };
    tmp = document.createElement("div"); tmp.className = "bar draw"; box.querySelector(".bars").append(tmp); box.setPointerCapture(e.pointerId);
  };
  box.onpointermove = e => {
    if (!st) return; const R = st.R, B = box.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - R.left) / R.width)), y = Math.min(1, Math.max(0, (e.clientY - R.top) / R.height));
    st.x2 = x; st.y2 = y;
    Object.assign(tmp.style, { left: R.left - B.left + Math.min(st.x, x) * R.width + "px", top: R.top - B.top + Math.min(st.y, y) * R.height + "px", width: Math.abs(x - st.x) * R.width + "px", height: Math.abs(y - st.y) * R.height + "px" });
  };
  box.onpointerup = async () => {
    if (!st) return; const s0 = st; st = null; tmp && tmp.remove();
    if (s0.x2 == null || Math.abs(s0.x2 - s0.x) < .015 || Math.abs(s0.y2 - s0.y) < .01) return;
    const bx = { x: +Math.min(s0.x, s0.x2).toFixed(4), y: +Math.min(s0.y, s0.y2).toFixed(4), w: +Math.abs(s0.x2 - s0.x).toFixed(4), h: +Math.abs(s0.y2 - s0.y).toFixed(4) };
    selCue = await addCue(false, { box: bx, page: prepPage }); renderBars();
  };
}
function renderCamRow() {
  const r = $("#camRow"); if (!r) return; r.innerHTML = "";
  for (const n of [null, ...CAMS]) { const b = document.createElement("button"); b.className = "sm cam" + (prepCam === n ? " on" : ""); b.textContent = n ? n : "—"; b.title = n ? "Камера " + n : "Без камеры"; b.onclick = () => { prepCam = n; renderCamRow(); addCue(); }; r.append(b); }
}
function renderSecGrid() {
  const g = $("#secGrid"); g.innerHTML = "";
  for (const s of secsOf(cur)) {
    const b = document.createElement("button"); b.innerHTML = `<span class="e">${secIcon(s, 28)}</span><span></span>`; b.children[1].textContent = s.n;
    b.classList.toggle("on", prepActive.has(s.id));
    b.onclick = () => { prepActive.has(s.id) ? prepActive.delete(s.id) : prepActive.add(s.id); b.classList.toggle("on"); addCue(); };
    g.append(b);
  }
}
function stateAt(p, t) { let s = { active: [], page: 0 }; for (const c of p.cues) { if (c.t <= t + 1e-6) s = c; else break; } return s; }
async function addCue(pageChange, extra) {
  const t = +$("#prepAudio").currentTime.toFixed(2), old = cur.cues.find(x => Math.abs(x.t - t) <= 0.35);
  const c = { t, active: [...prepActive], page: pageChange ? prepPage : (old ? old.page : (stateAt(cur, t).page || prepPage)), cam: prepCam || null };
  if (old && old.box) c.box = old.box; if (old && old.bar) c.bar = old.bar;
  Object.assign(c, extra || {});
  cur.cues = cur.cues.filter(x => x !== old); cur.cues.push(c); cur.cues.sort((a, b) => a.t - b.t); await put("pieces", cur); renderCues(); renderBars(); return c;
}
function renderCues() {
  const l = $("#cueList"); l.innerHTML = ""; $("#cueCount").textContent = cur.cues.length ? `(${cur.cues.length})` : "";
  cur.cues.forEach((c, i) => {
    const d = document.createElement("div");
    const t = document.createElement("span"); t.className = "t"; t.textContent = fmt(c.t); t.onclick = () => { $("#prepAudio").currentTime = c.t; syncPrep(true); };
    const x = document.createElement("span"); x.textContent = (c.box ? `такт ${i + 1} · ` : "") + `стр. ${(c.page || 0) + 1}` + (c.cam ? ` · камера ${c.cam}` : "") + " · " + (c.active.map(id => secById(cur, id).n).join(", ") || "тишина");
    if (c === selCue) d.className = "sel"; x.style.cursor = "pointer"; x.onclick = () => selectCue(c);
    const b = document.createElement("button"); b.className = "sm icon ghost"; setBtn(b, "trash"); b.onclick = async () => { cur.cues.splice(i, 1); if (selCue === c) selCue = null; await put("pieces", cur); renderCues(); renderBars(); };
    d.append(t, x, b); l.append(d);
  });
}
function syncPrep(force) {
  const s = stateAt(cur, $("#prepAudio").currentTime);
  if (cur.cues.length && (force || s.page !== prepPage)) { prepPage = s.page || 0; renderPrepPage(); }
  const a = new Set(s.active); if (force || [...a].join() !== [...prepActive].join()) { prepActive = a; renderSecGrid(); }
  if (force || (s.cam || null) !== prepCam) { prepCam = s.cam || null; renderCamRow(); }
  const ci = cur.cues.indexOf(s); document.querySelectorAll("#prepPage .bar").forEach(el => el.classList.toggle("cur", +el.dataset.k === ci));
}
window.addEventListener("resize", () => { if ($("#prep").classList.contains("act")) renderBars(); });
$("#prepAudio").addEventListener("seeked", () => syncPrep(true));
$("#pgPrev").onclick = () => { prepPage--; renderPrepPage(); };
$("#pgNext").onclick = () => { prepPage++; renderPrepPage(); };
$("#cuePage").onclick = () => { prepPage = Math.min(cur.pages.length - 1, prepPage + 1); renderPrepPage(); addCue(true); };
$("#clrCues").onclick = async () => { if (confirm("Удалить все метки?")) { cur.cues = []; selCue = null; await put("pieces", cur); renderCues(); renderBars(); } };
$("#addSec").onclick = async () => {
  const v = $("#newSec").value.trim(); if (!v) return;
  const m = v.match(/^(\p{Extended_Pictographic}️?)\s*(.*)$/u);
  cur.secs = secsOf(cur).concat([{ id: "c" + Date.now().toString(36), e: m ? m[1] : "🎵", n: m ? m[2] || v : v }]); await put("pieces", cur); $("#newSec").value = ""; renderSecGrid();
};
document.addEventListener("keydown", e => {
  if (!$("#prep").classList.contains("act") || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  if ("pPзЗ".includes(e.key)) { e.preventDefault(); $("#cuePage").click(); }
  if (e.code === "Space") { e.preventDefault(); const a = $("#prepAudio"); a.paused ? a.play() : a.pause(); }
});
$("#fAudio").onchange = async e => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  try { prepInfo("Читаю запись…"); const sig = await decodeToMono(f); cur.feat = await T.features(sig, p => prepInfo(`Анализ записи… ${Math.round(p * 100)}%`)); cur.synth = false; cur.audio = f; cur.audioName = f.name; await put("pieces", cur); $("#prepAudio").src = blobUrl(f); prepInfo(); }
  catch (err) { prepInfo("Не удалось прочитать файл: " + esc(err.message)); }
};
$("#fScore").onchange = async e => {
  const fs = [...e.target.files]; e.target.value = ""; if (!fs.length) return;
  try { const pages = []; let txt = ""; for (const f of fs) { pages.push(...(isPdf(f) ? await pdfPages(f, prepInfo) : [f])); if (isPdf(f)) txt += "\n" + await pdfText(f); } cur.pages = pages; const ids = secsFromScore(txt); applyScoreSecs(cur, ids); await put("pieces", cur); prepPage = 0; renderPrepPage(); renderSecGrid(); prepInfo(ids.length ? "По нотам найдены партии: <b>" + ids.map(id => esc(secById(cur, id).n)).join(", ") + "</b> — они первые в списке ниже." : undefined); }
  catch (err) { prepInfo("Ноты: " + esc(err.message) + ""); }
};
$("#impCues").onchange = async e => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; const j = JSON.parse(await f.text()); if (j.secs) cur.secs = j.secs; cur.cues = j.cues || j; await put("pieces", cur); renderSecGrid(); renderCues(); };
$("#prepBack").onclick = () => { $("#prepAudio").pause(); if (prepReturn) { const r = prepReturn; prepReturn = null; r(); } else { show("home"); renderHome(); } };
const b64 = b => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); });
const fromB64 = async u => (await fetch(u)).blob();
function download(blob, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
$("#btnExport").onclick = async () => {
  prepInfo("Упаковываю…");
  const out = { app: "partitura", v: 1, name: cur.name, cues: cur.cues, secs: cur.secs || null, audioName: cur.audioName || null, audio: cur.audio ? await b64(cur.audio) : null, pages: await Promise.all(cur.pages.map(b64)) };
  download(new Blob([JSON.stringify(out)], { type: "application/json" }), cur.name.replace(/[\\/:*?"<>|]/g, "_") + ".partitura"); prepInfo();
};
$("#impProj").onchange = async e => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return; const j = JSON.parse(await f.text());
  const p = newPiece(j.name || f.name); p.cues = j.cues || []; if (j.secs) p.secs = j.secs; p.audioName = j.audioName;
  for (const u of j.pages || []) p.pages.push(await fromB64(u));
  if (j.audio) { p.audio = await fromB64(j.audio); p.feat = await T.features(await decodeToMono(p.audio)); }
  await put("pieces", p); renderHome();
};

// ================= LIVE EVENT =================
const L = { ev: null, pieces: {}, idx: -1, start: 0, fol: null, det: new E.Detector(), running: false, costEma: 1, quietSince: 0, musicSince: 0, lastCheck: 0, rec: null, pageUrls: [], shownPage: -1, refEnded: false };
let ac = null, capNode = null, recDest = null, srcNode = null, stream = null, elSrc = null, testMode = false;
const ring = new Float32Array(T.N), feat = new Float32Array(T.DIM); let pending = 0, lastRms = 0, rsPos = 0;

async function openEv(id) {
  L.ev = await get("events", id); L.pieces = Object.fromEntries((await all("pieces")).map(p => [p.id, p]));
  freeUrls(); show("ev"); $("#evTitle").textContent = L.ev.name;
  L.idx = L.ev.curIdx ?? -1; L.start = L.ev.curStart || Date.now(); L.fol = null;
  if (L.idx >= 0) loadItemMedia(L.idx, 0);
  renderSched(); renderCurrent(); listInputs();
  // start listening right away: the app then finds by itself which song, bar and page is playing
  if (!L.running && localStorage.autoListen !== "0" && !testMode) {
    try { await startMic(); setRunning(true); if (L.idx < 0 && items().length) setCurrent(0, { why: "start" }); toast(`${ic("mic")}Слушаю зал — песню и такт найду сам`); }
    catch (err) { toast("Нажми «Слушать» — нет доступа к микрофону"); }
  }
}
const items = () => L.ev.items;
const curItem = () => items()[L.idx];
const saveL = () => { L.ev.curIdx = L.idx; L.ev.curStart = L.start; put("events", L.ev); };

function setCurrent(idx, opts = {}) {
  if (idx < 0 || idx >= items().length || idx === L.idx && !opts.force) return;
  const now = Date.now(), prev = curItem();
  if (prev) { prev.end = now; if (!opts.back) prev.done = true; }
  if (opts.back) items().forEach((it, i) => { if (i >= idx) { it.done = false; } });
  L.idx = idx; L.start = now; const it = curItem(); it.start = now; it.done = false;
  (L.ev.log ||= []).push({ t: now, id: it.id, why: opts.why || "manual" });
  loadItemMedia(idx, opts.pos || 0); L.musicSince = 0; L.quietSince = 0;
  saveL(); renderSched(); renderCurrent();
}
function loadItemMedia(idx, pos) {
  const it = items()[idx], p = it && it.pieceId && L.pieces[it.pieceId];
  L.fol = p && p.feat ? (p.synth ? new T.ScoreFollower(p.feat, BAR_SEC, { durs: (p.cues || []).map(c => c.bpm ? 240 / c.bpm : 0) }) : new T.Follower(p.feat)) : null; if (L.fol) L.fol.reset(pos);
  L.refEnded = false; L.costEma = 0.3; lastKey = "";
  L.pageUrls = p ? (p.pages || []).map(b => blobUrl(b)) : []; L.shownPage = -1;
}
// decide what is happening — called ~every 1.5 s
function think() {
  if (!L.running) return;
  const it = curItem(), ty = it ? E.TYPES[it.type] : null;
  const tracking = L.fol && !L.refEnded && L.costEma < 0.3;
  // piece detection (always; while tracking well, a different piece must be clearly better)
  {
    const cands = items().map((x, i) => ({ x, i })).filter(o => o.x.pieceId && L.pieces[o.x.pieceId]?.feat && !L.pieces[o.x.pieceId].synth && o.i !== L.idx).map(o => ({ id: o.x.pieceId, feat: L.pieces[o.x.pieceId].feat }));
    if (L.fol && !L.refEnded && !L.fol.nb) cands.push({ id: it.pieceId, feat: L.pieces[it.pieceId].feat });
    const r = L.det.check(cands);
    if (r && tracking && (it.pieceId === r.id || r.cost > L.costEma - 0.12)) { /* keep following current piece */ }
    else if (r) {
      if (it && it.pieceId === r.id) { L.fol.reset(r.pos); }
      else {
        let j = items().findIndex((x, i) => x.pieceId === r.id && i > L.idx && !x.done);
        if (j < 0) j = items().findIndex(x => x.pieceId === r.id);
        if (j >= 0) { setCurrent(j, { pos: r.pos, why: "audio" }); toast(`${ic("wave")}Узнал по звуку: <b>${esc(items()[j].title)}</b>`); }
      }
    }
  }
  // music item ended (silence after music) -> next item
  const music = L.det.musicLevel();
  if (ty && ty.music) {
    if (music > 0.6) { L.musicSince ||= Date.now(); L.quietSince = 0; }
    else if (music < 0.25) { L.quietSince ||= Date.now(); }
    const played = L.musicSince && Date.now() - L.musicSince > 30000;
    if (played && L.quietSince && Date.now() - L.quietSince > 7000 && L.idx < items().length - 1) setCurrent(L.idx + 1, { why: "end" });
  }
}
// ---- audio capture ----
const WORKLET = `class Cap extends AudioWorkletProcessor{process(i){const c=i[0]&&i[0][0];if(c)this.port.postMessage(c.slice(0));return true}}registerProcessor("cap",Cap)`;
async function ensureCtx() {
  if (ac) return;
  try { ac = new AudioContext({ sampleRate: T.SR }); } catch (e) { ac = new AudioContext(); }
  await ac.audioWorklet.addModule(URL.createObjectURL(new Blob([WORKLET], { type: "application/javascript" })));
  capNode = new AudioWorkletNode(ac, "cap"); capNode.port.onmessage = e => onSamples(e.data);
  const g = ac.createGain(); g.gain.value = 0; capNode.connect(g).connect(ac.destination);
  recDest = ac.createMediaStreamDestination();
  analyser = ac.createAnalyser(); analyser.fftSize = 4096; analyser.smoothingTimeConstant = .6;
}
function onSamples(x) {
  if (!L.running) return;
  let data = x;
  if (ac.sampleRate !== T.SR) { const r = ac.sampleRate / T.SR, out = []; for (; rsPos < x.length; rsPos += r) { const i = rsPos | 0, f = rsPos - i; out.push(x[i] * (1 - f) + (x[i + 1] ?? x[i]) * f); } rsPos -= x.length; data = out; }
  Hear.push(data);
  const n = data.length; ring.copyWithin(0, n); ring.set(data, T.N - n); pending += n;
  while (pending >= T.HOP) {
    pending -= T.HOP;
    const { f, rms } = T.feature(ring.slice(), feat); lastRms = rms; L.det.push(f, rms);
    if (L.fol && !L.refEnded) { L.fol.push(f); L.costEma = L.costEma * 0.93 + Math.min(1, L.fol.cost) * 0.07; if (L.fol.pos >= L.fol.M - 3) L.refEnded = true; }
  }
  if (Date.now() - L.lastCheck > 1500) { L.lastCheck = Date.now(); think(); }
}
async function listInputs() {
  try {
    const devs = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === "audioinput");
    const sel = $("#inSel"), prev = sel.value || localStorage.inDev; sel.innerHTML = "";
    devs.forEach((d, i) => { const o = document.createElement("option"); o.value = d.deviceId; o.textContent = d.label || "Вход " + (i + 1); sel.append(o); });
    if (prev && [...sel.options].some(o => o.value === prev)) sel.value = prev;
  } catch (e) { }
}
navigator.mediaDevices?.addEventListener?.("devicechange", listInputs);
$("#inSel").onchange = () => { localStorage.inDev = $("#inSel").value; if (L.running && !testMode) startMic(); };
// ---- live sound graph + "what I hear" (YAMNet, Google AudioSet model, runs in the browser) ----
let analyser = null;
function drawSound() {
  const cv = $("#spec"); if (!cv || !$("#ev").classList.contains("act")) return;
  const w = cv.clientWidth, h = cv.clientHeight; if (!w) return;
  if (cv.width !== w * 2) { cv.width = w * 2; cv.height = h * 2; }
  const g = cv.getContext("2d"), W = cv.width, Hh = cv.height, css = getComputedStyle(document.body);
  g.clearRect(0, 0, W, Hh);
  if (!analyser || !L.running) { g.fillStyle = css.getPropertyValue("--faint"); g.fillRect(0, Hh / 2 - 1, W, 2); return; }
  const fd = new Uint8Array(analyser.frequencyBinCount); analyser.getByteFrequencyData(fd);
  const bars = 40, sr = ac.sampleRate, lo = Math.log(60), hi = Math.log(8000), bw = W / bars;
  const grad = g.createLinearGradient(0, Hh, 0, 0); grad.addColorStop(0, css.getPropertyValue("--ok").trim()); grad.addColorStop(1, css.getPropertyValue("--hi").trim());
  g.fillStyle = grad;
  for (let b = 0; b < bars; b++) {
    const f0 = Math.exp(lo + (hi - lo) * b / bars), f1 = Math.exp(lo + (hi - lo) * (b + 1) / bars);
    const i0 = Math.floor(f0 / sr * analyser.fftSize), i1 = Math.max(i0 + 1, Math.floor(f1 / sr * analyser.fftSize)); let m = 0;
    for (let i = i0; i < i1 && i < fd.length; i++) m = Math.max(m, fd[i]);
    const v = Math.pow(m / 255, 1.6) * (Hh - 4); g.fillRect(b * bw + 1, Hh - v, bw - 2, v);
  }
}
setInterval(drawSound, 60);
$("#btnSched").onclick = () => { localStorage.nosched = localStorage.nosched === "1" ? "0" : "1"; applySched(); };
function applySched() { const h = localStorage.nosched === "1"; document.body.classList.toggle("nosched", h); $("#btnSched").classList.toggle("on", h); $("#btnSched").title = h ? "Показать распорядок" : "Скрыть распорядок — ноты и инструменты на весь экран"; }
applySched();
$("#btnZoom").onclick = () => { localStorage.zoom = localStorage.zoom === "1" ? "0" : "1"; };
const YM = { choir: [[25, 1], [250, .8], [27, .7]], solo: [[24, 1], [29, .8]], vn1: [[186, 1], [184, .8], [185, .8]], vc: [[188, 1]], cb: [[189, 1]], harp: [[194, 1]], gtr: [[135, 1], [138, 1]], bgtr: [[137, 1]], mand: [[144, 1], [145, .8]], fl: [[191, 1]], ww: [[193, 1], [190, .7]], sax: [[192, 1]], tp: [[182, 1], [180, .7]], hn: [[181, 1]], tbn: [[183, 1]], perc: [[157, 1], [159, .9], [160, .9], [163, .9], [166, .9], [156, .7]], timp: [[164, 1]], xyl: [[175, 1], [176, 1], [174, .8], [173, .8]], pno: [[148, 1], [149, .9], [155, .8], [147, .6]], org: [[150, 1], [151, 1], [152, 1]], syn: [[153, 1]], acc: [[204, 1], [203, .8]] };
const Hear = {
  buf: new Float32Array(16000 * 2), pos: 0, ph: 0, model: null, state: "off", busy: false, last: 0, ema: {}, speech: 0, music: 0,
  push(x) { // samples arrive at T.SR -> keep the last 2 s at 16 kHz
    const step = T.SR / 16000;
    for (; this.ph < x.length; this.ph += step) this.buf[this.pos++ % this.buf.length] = x[this.ph | 0];
    this.ph -= x.length;
    if (Date.now() - this.last > 1500) { this.last = Date.now(); this.run(); }
  },
  async load() {
    if (this.state !== "off" && this.state !== "fail") return; this.state = "loading"; renderHeard();
    try {
      if (!window.tf) await new Promise((ok, err) => { const s = document.createElement("script"); s.src = "vendor/tf.min.js"; s.onload = ok; s.onerror = () => err(new Error("не загрузился TF.js")); document.head.append(s); });
      this.model = await tf.loadGraphModel("vendor/yamnet/model.json"); this.state = "ready";
    } catch (e) { this.state = "fail"; }
    renderHeard();
  },
  async run() {
    if (this.state !== "ready" || this.busy || !L.running) return; this.busy = true;
    try {
      const n = this.buf.length, seg = new Float32Array(n); for (let i = 0; i < n; i++) seg[i] = this.buf[(this.pos + i) % n];
      const t = tf.tidy(() => this.model.predict(tf.tensor1d(seg))[0].mean(0)); const v = await t.data(); t.dispose();
      for (const [id, list] of Object.entries(YM)) { const p = Math.max(...list.map(([i, w]) => v[i] * w)); this.ema[id] = (this.ema[id] || 0) * .5 + p * .5; }
      this.speech = this.speech * .5 + v[0] * .5; this.music = this.music * .5 + v[132] * .5;
      renderHeard();
    } catch (e) { console.warn(e); }
    this.busy = false;
  },
  top() { return Object.entries(this.ema).filter(([, p]) => p > .12).sort((a, b) => b[1] - a[1]).slice(0, 4); },
};
function renderHeard() {
  const box = $("#heard"); if (!box) return;
  if (Hear.state === "loading") { box.innerHTML = '<span class="muted">Загружаю ИИ для распознавания инструментов…</span>'; return; }
  if (Hear.state === "fail") { box.innerHTML = '<span class="muted">ИИ-распознавание не загрузилось</span>'; return; }
  if (!L.running) { box.innerHTML = '<span class="muted">—</span>'; return; }
  const t = Hear.top(), dp = { id: "x" };
  let html = t.map(([id, p]) => { const s = secById(dp, id); return `<span class="hchip">${secIcon(s, 26)}<span>${esc(s.n)}</span><b>${Math.round(Math.min(1, p) * 100)}%</b></span>`; }).join("");
  if (!html) html = `<span class="muted">${Hear.speech > .5 ? "Речь" : Hear.music > .4 ? "Музыка — инструмент не ясен" : "Тихо"}</span>`;
  box.innerHTML = html;
}
function lockStatus() {
  const it = curItem(), p = it && it.pieceId && L.pieces[it.pieceId], ty = it && E.TYPES[it.type];
  if (!L.running) return ["off", "Пауза — нажми «Слушать»"];
  if (L.fol && !L.refEnded) {
    if (L.fol.nb && L.fol.lost) return ["warn", "Слушаю, ищу такт по нотам…"];
    if (L.costEma < 0.3) return ["ok", (L.fol.nb ? `Иду по нотам · такт ${L.fol.cur + 1}` : "Иду по записи · " + fmt(L.fol.pos / T.FPS))];
    return ["warn", L.fol.nb ? "Слышу звук, сверяю с нотами…" : "Слышу звук, ищу это место в записи-эталоне…"];
  }
  if (ty && ty.music && !(p && p.feat)) return ["bad", "У этой песни нет записи-эталона — загрузи её на шаге 3, иначе ноты сами не листаются"];
  return ["idle", L.det.musicLevel() > .5 ? "Слышу музыку — сравниваю со всеми песнями…" : "Жду музыку"];
}

function stopSources() {
  if (srcNode) { try { srcNode.disconnect(); } catch (e) { } srcNode = null; }
  if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
  if (elSrc) { try { elSrc.disconnect(capNode); elSrc.disconnect(recDest); } catch (e) { } }
  const ta = $("#testAudio"); if (!ta.paused) ta.pause();
}
async function startMic() {
  await ensureCtx(); await ac.resume(); stopSources(); testMode = false;
  const dev = $("#inSel").value;
  stream = await navigator.mediaDevices.getUserMedia({ audio: { deviceId: dev ? { exact: dev } : undefined, echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  srcNode = ac.createMediaStreamSource(stream); srcNode.connect(capNode); srcNode.connect(recDest); srcNode.connect(analyser); listInputs();
}
async function startTest(file) {
  await ensureCtx(); await ac.resume(); stopSources(); testMode = true;
  const ta = $("#testAudio"); ta.src = blobUrl(file);
  if (!elSrc) { elSrc = ac.createMediaElementSource(ta); elSrc.connect(ac.destination); }
  elSrc.connect(capNode); elSrc.connect(recDest); elSrc.connect(analyser);
  setRunning(true); await ta.play();
}
function setRunning(v) { L.running = v; if (v) Hear.load(); renderHeard(); const b = $("#btnListen"); setBtn(b, v ? "pause" : "mic", v ? "Пауза" : "Слушать"); b.classList.toggle("pri", !v); b.classList.toggle("on", v); }
$("#btnListen").onclick = async () => {
  if (L.running) { setRunning(false); stopSources(); return; }
  try { await startMic(); setRunning(true); if (L.idx < 0 && items().length) setCurrent(0, { why: "start" }); }
  catch (err) { alert("Нет доступа к звуку: " + err.message); }
};
$("#fTest").onchange = e => { const f = e.target.files[0]; e.target.value = ""; if (f) startTest(f); };
$("#testAudio").addEventListener("ended", () => { setRunning(false); });
$("#evBack").onclick = () => { setRunning(false); stopSources(); stopSpeech(); show("home"); renderHome(); };
$("#btnNext").onclick = () => setCurrent(Math.min(items().length - 1, L.idx + 1), { why: "manual" });
$("#btnPrev").onclick = () => setCurrent(Math.max(0, L.idx - 1), { back: true, why: "manual" });
$("#btnAddLive").onclick = async () => {
  const d = await dialog("Добавить пункт после текущего", `<div class="row"><select id="naTy">${Object.entries(E.TYPES).map(([k, v]) => `<option value="${k}">${v.n}</option>`).join("")}</select><input type="text" id="naTi" placeholder="Название" style="flex:1"><input type="text" id="naWho" placeholder="Кто" style="flex:1"></div><label class="row" style="margin-top:10px"><input type="checkbox" id="naNow" checked> Начинается сейчас</label>`, "Добавить");
  if (!d) return;
  const it = { id: "i" + Date.now().toString(36), type: $("#naTy").value, title: $("#naTi").value || E.TYPES[$("#naTy").value].n, who: $("#naWho").value, added: true };
  items().splice(L.idx + 1, 0, it); saveL(); if ($("#naNow").checked) setCurrent(L.idx + 1, { why: "manual" }); else renderSched();
};
$("#btnFull").onclick = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(); };
$("#btnView").onclick = () => { const b = document.body; if (!b.classList.contains("big")) b.classList.add("big"); else if (!b.classList.contains("noscore")) b.classList.add("noscore"); else b.classList.remove("big", "noscore"); };

// ---- speech (announcements) ----
let rec = null, speechOn = false;
function startSpeech() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { alert("Этот браузер не умеет распознавать речь. Нужен Chrome (Android/ПК) или Safari (iPad)."); return false; }
  rec = new SR(); rec.lang = $("#lang").value; rec.continuous = true; rec.interimResults = true;
  rec.onresult = e => {
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i], text = r[0].transcript.trim();
      $("#cap").textContent = "«" + text + "»";
      if (r.isFinal) onSpeech(text);
    }
  };
  rec.onerror = e => { if (e.error === "not-allowed") { speechOn = false; updSpeechBtn(); $("#cap").textContent = "Нет доступа к микрофону для распознавания речи"; } };
  rec.onend = () => { if (speechOn) setTimeout(() => { try { rec.start(); } catch (e) { } }, 300); };
  try { rec.start(); } catch (e) { }
  return true;
}
function stopSpeech() { speechOn = false; try { rec && rec.stop(); } catch (e) { } updSpeechBtn(); }
function updSpeechBtn() { $("#btnSpeech").classList.toggle("on", speechOn); }
$("#btnSpeech").onclick = () => { if (speechOn) stopSpeech(); else { speechOn = startSpeech(); updSpeechBtn(); } };
$("#lang").onchange = () => { if (speechOn) { stopSpeech(); speechOn = startSpeech(); updSpeechBtn(); } };
function onSpeech(text) {
  if (!L.ev) return;
  (L.ev.speech ||= []).push({ t: Date.now(), text }); if (L.ev.speech.length > 400) L.ev.speech.shift();
  if (L.fol && !L.refEnded && L.costEma < 0.3) return; // music is playing — lyrics, not announcements
  const r = E.analyseSpeech(text, items(), L.idx);
  if (!r) return;
  if (r.kind === "match") {
    const j = items().indexOf(r.item), was = L.idx;
    setCurrent(j, { why: "speech" }); toast(`${ic("speech")}Объявили: <b>${esc(r.item.title)}</b>`, () => setCurrent(was, { back: true, force: true }));
  } else {
    items().splice(L.idx + 1, 0, r.item); const was = L.idx; setCurrent(L.idx + 1, { why: "speech-new" });
    toast(`${ic("plus")}Добавлено в распорядок: <b>${esc(E.TYPES[r.item.type].n + " · " + r.item.title)}</b>`, () => { const k = items().indexOf(r.item); items().splice(k, 1); L.idx = -1; setCurrent(Math.min(was, items().length - 1), { back: true, force: true }); });
  }
}

// ---- recording ----
$("#btnRec").onclick = async () => {
  if (L.rec) { L.rec.mr.stop(); return; }
  if (!L.running) { try { await startMic(); setRunning(true); } catch (err) { alert("Нет доступа к звуку: " + err.message); return; } }
  const mime = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"].find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || "";
  const mr = new MediaRecorder(recDest.stream, mime ? { mimeType: mime, audioBitsPerSecond: 128000 } : undefined);
  const id = "r" + Date.now(); let n = 0;
  L.rec = { mr, id, start: Date.now(), mime: mr.mimeType || mime };
  (L.ev.log ||= []).push({ t: Date.now(), rec: "start" });
  mr.ondataavailable = e => { if (e.data.size) put("rec", e.data, id + "_" + String(n++).padStart(6, "0")); };
  mr.onstop = async () => {
    await sleep(400);
    const keys = (await req(st("rec", "readonly").getAllKeys())).filter(k => k.startsWith(id + "_")).sort();
    const parts = []; for (const k of keys) parts.push(await get("rec", k));
    const ext = /mp4/.test(L.rec.mime) ? "m4a" : "webm", stamp = new Date(L.rec.start).toISOString().slice(0, 16).replace(/[T:]/g, "-");
    const name = L.ev.name.replace(/[\\/:*?"<>|]/g, "_") + "_" + stamp;
    download(new Blob(parts, { type: L.rec.mime }), name + "." + ext);
    download(new Blob([chapters(L.rec.start)], { type: "text/plain" }), name + "_таймкоды.txt");
    for (const k of keys) await del("rec", k);
    L.rec = null; $("#btnRec").className = ""; setBtn($("#btnRec"), "rec", "Запись"); $("#recLbl").textContent = "Запись сохранена в «Загрузки»";
  };
  mr.start(5000); $("#btnRec").className = "rec"; setBtn($("#btnRec"), "stop", "Стоп");
};
function chapters(from) {
  const lines = []; const seen = new Set();
  for (const it of items()) if (it.start && it.start >= from - 1000 && !seen.has(it.id)) { seen.add(it.id); lines.push({ t: it.start, s: `${E.TYPES[it.type].n}${it.title && it.title !== E.TYPES[it.type].n ? " «" + it.title + "»" : ""}${it.who ? " — " + it.who : ""}` }); }
  lines.sort((a, b) => a.t - b.t); if (!lines.length || lines[0].t - from > 1000) lines.unshift({ t: from, s: "Начало" });
  return lines.map(l => fmt((l.t - from) / 1000) + " " + l.s).join("\n");
}
$("#btnChapters").onclick = async () => {
  const first = items().filter(i => i.start).map(i => i.start).sort()[0] || Date.now();
  const txt = chapters(L.rec ? L.rec.start : first);
  const pr = dialog("Таймкоды для YouTube", `<p class="muted" style="margin-top:0">От начала ${L.rec ? "записи" : "общения"}. Скопируй в описание видео.</p><textarea id="chTa" readonly></textarea>`, "Скопировать");
  $("#chTa").value = txt;
  if (await pr) navigator.clipboard?.writeText(txt);
};

// ---- rendering ----
function itemTitle(it) { return it.title || E.TYPES[it.type].n; }
function renderSched() {
  const box = $("#slist"); box.innerHTML = ""; const pm = L.pieces; let tcur = Date.now();
  if (L.idx >= 0) tcur = Date.now() + Math.max(E.plannedSec(curItem(), pm) - (Date.now() - L.start) / 1000, 45) * 1000;
  items().forEach((it, i) => {
    const d = document.createElement("div"); const ty = E.TYPES[it.type] || E.TYPES.other;
    d.className = "si" + (it.done ? " done" : "") + (i === L.idx ? " cur" : "") + (i === L.idx + 1 ? " nxt" : "");
    let t = "";
    if (it.start && (it.done || i === L.idx)) t = clock(it.start);
    else if (i > L.idx) { t = "~" + clock(tcur); tcur += E.plannedSec(it, pm) * 1000; }
    d.innerHTML = `<span class="t">${t}</span><span class="e">${tIc(it.type, 18)}</span><div class="x"><div>${esc(itemTitle(it))}${it.added ? '<span class="badge">новое</span>' : ""}</div><div class="w">${esc(it.who || (it.title !== ty.n ? ty.n : ""))}${it.pieceId && pm[it.pieceId] ? " · ноты" : ""}</div></div>`;
    d.onclick = () => setCurrent(i, { back: i < L.idx, why: "manual" });
    box.append(d);
  });
  box.querySelector(".cur")?.scrollIntoView({ block: "center" });
}
let lastKey = "";
function renderCurrent() {
  const it = curItem();
  if (!it) { $("#cIc").innerHTML = ic("play", 28); $("#cTy").textContent = "Готово к началу"; $("#cTi").textContent = items().length ? "Нажми «Слушать» или выбери пункт" : "Распорядок пуст"; $("#cWh").textContent = ""; $("#musicView").style.display = "none"; $("#textView").style.display = ""; $("#tvE").innerHTML = ic("mic", 60); $("#tvNext").innerHTML = items()[0] ? "Первым: <b>" + esc(itemTitle(items()[0])) + "</b>" : ""; return; }
  const ty = E.TYPES[it.type] || E.TYPES.other, p = it.pieceId && L.pieces[it.pieceId];
  $("#cIc").innerHTML = tIc(it.type, 30); $("#cTy").textContent = ty.n + (it.added ? " · добавлено" : ""); $("#cTi").textContent = itemTitle(it); $("#cWh").textContent = it.who || "";
  const hasMusic = !!(p && (p.cues?.length || p.pages?.length));
  document.body.classList.toggle("nopages", !(p && p.pages && p.pages.length));
  $("#musicView").style.display = hasMusic ? "" : "none"; $("#textView").style.display = hasMusic ? "none" : "";
  $("#tvE").innerHTML = tIc(it.type, 60);
  const nx = items()[L.idx + 1]; $("#tvNext").innerHTML = nx ? `Далее: <b>${esc(itemTitle(nx))}</b>${nx.who ? " — " + esc(nx.who) : ""}` : "Последний пункт";
  lastKey = "";
}
function secHtml(p, ids, cls) { return ids.map(id => { const s = secById(p, id); return `<div class="sec ${cls || ""}"><div class="e">${secIcon(s)}</div><div class="n">${esc(s.n)}</div></div>`; }).join(""); }
function tick() {
  if (!$("#ev").classList.contains("act") || !L.ev) return;
  const now = Date.now();
  $("#evClock").textContent = clock(now) + (L.running ? (testMode ? " · тест файлом" : " · слушаю") : " · пауза");
  $("#meter").style.width = Math.min(100, lastRms * 500) + "%";
  const ls = lockStatus(), le = $("#lock"); if (le) { le.textContent = ls[1]; le.className = "lock " + ls[0]; }
  const dot = $("#dot"); dot.style.background = !L.running ? "var(--faint)" : L.fol && !L.refEnded ? (L.costEma < 0.25 ? "var(--ok)" : L.costEma < 0.4 ? "var(--warn)" : "var(--live)") : "var(--hi)";
  if (L.rec) $("#recLbl").innerHTML = `<span style="color:var(--live)">● REC</span> ${fmt((now - L.rec.start) / 1000)}`;
  const it = curItem();
  if (it) {
    const el = (now - L.start) / 1000, pl = E.plannedSec(it, L.pieces);
    $("#cEl").textContent = fmt(el); $("#cPl").textContent = "план ~" + fmt(pl); $("#cProg").style.width = Math.min(100, el / pl * 100) + "%";
    $("#cProg").style.background = el > pl ? "var(--live)" : "";
  }
  const rem = L.idx >= 0 ? E.remaining(items(), L.idx, (now - L.start) / 1000, L.pieces) : E.remaining(items(), 0, 0, L.pieces);
  $("#etaLeft").textContent = items().length ? fmt(rem) : "—"; $("#etaEnd").textContent = items().length ? "· конец ≈ " + clock(now + rem * 1000) : "";
  if (now - (tick.s || 0) > 15000) { tick.s = now; renderSched(); }
  // music view
  const p = it && it.pieceId && L.pieces[it.pieceId];
  if (!p || $("#musicView").style.display === "none") return;
  const t = L.fol ? (L.refEnded ? L.fol.M / T.FPS : L.fol.pos / T.FPS) : 0, dur = L.fol ? L.fol.M / T.FPS : 1, cues = p.cues || [];
  let i = -1; for (let k = 0; k < cues.length; k++) { if (cues[k].t <= t) i = k; else break; }
  const s = i >= 0 ? cues[i] : { active: [], page: 0, t: 0 }, page = L.mark ? Math.min(L.markPage, Math.max(0, L.pageUrls.length - 1)) : (s.page || 0);
  if (page !== L.shownPage && L.pageUrls.length) {
    L.shownPage = page; const pb = $("#pageBox"); pb.querySelector("img")?.remove(); pb.querySelector("span")?.remove();
    const img = new Image(); img.src = L.pageUrls[Math.min(page, L.pageUrls.length - 1)]; pb.prepend(img); $("#pgLbl").textContent = `стр. ${page + 1}/${L.pageUrls.length}`;
  }
  // highlight the current bar on the page
  let barC = null; for (let k = i; k >= 0; k--) { if ((cues[k].page || 0) !== page) break; if (cues[k].box) { barC = cues[k]; break; } }
  const hl = $("#barHL"), pimg = $("#pageBox img"), pbox = $("#pageBox");
  // «Строка»: enlarge the line (system) that is playing now to the full height of the panel
  const zoomOn = !L.mark && localStorage.zoom === "1" && barC && pimg && pimg.complete && pimg.naturalWidth;
  pbox.classList.toggle("zoom", !!zoomOn); $("#btnZoom").classList.toggle("on", localStorage.zoom === "1");
  if (zoomOn) {
    const Bw = pbox.clientWidth, Bh = pbox.clientHeight, ow = pimg.offsetWidth, oh = pimg.offsetHeight;
    const sc = Math.max(1, Math.min(Bw / ow, Bh * 0.9 / (barC.box.h * oh))), wS = ow * sc, hS = oh * sc;
    let tx = (Bw - wS) / 2; if (wS > Bw) tx = Math.min(0, Math.max(Bw - wS, Bw / 2 - (barC.box.x + barC.box.w / 2) * wS));
    const ty = Math.min(0, Math.max(Bh - hS, Bh / 2 - (barC.box.y + barC.box.h / 2) * hS));
    const tr = `translate(${(tx - pimg.offsetLeft).toFixed(1)}px,${(ty - pimg.offsetTop).toFixed(1)}px) scale(${sc.toFixed(3)})`;
    if (pimg.style.transform !== tr) pimg.style.transform = tr;
  } else if (pimg && pimg.style.transform) pimg.style.transform = "";
  renderMarks(p, page, pimg);
  if (!L.mark && barC && pimg && pimg.complete && pimg.naturalWidth) { const R = imgRect($("#pageBox"), pimg); Object.assign(hl.style, { display: "block", left: R.x + barC.box.x * R.w + "px", top: R.y + barC.box.y * R.h + "px", width: barC.box.w * R.w + "px", height: barC.box.h * R.h + "px" }); } else hl.style.display = "none";
  // camera now / next
  let camNow = null; for (let k = i; k >= 0; k--) if (cues[k] && cues[k].cam) { camNow = cues[k].cam; break; } let camNx = null; for (let k = i + 1; k < cues.length; k++) if ((cues[k].cam || null) !== camNow && cues[k].cam) { camNx = cues[k]; break; }
  const hasCam = cues.some(c => c.cam), ct = $("#camTile"); ct.style.display = hasCam ? "" : "none";
  if (hasCam) {
    $("#camNum").textContent = camNow || "—";
    const locked = L.fol && !L.refEnded && L.costEma < 0.3;
    $("#camNext").textContent = camNx ? `→ ${camNx.cam}` + (locked ? ` через ${Math.max(0, Math.ceil((camNx.t - t) / L.fol.speed()))} с` : "") : "";
    ct.classList.toggle("soon", !!(camNx && locked && (camNx.t - t) / L.fol.speed() < 4));
  }
  const f0 = cues.find(c => (c.page || 0) === page), np = cues.find(c => (c.page || 0) > page);
  const a = f0 ? f0.t : 0, b = np ? np.t : dur; $("#pgProg").style.width = Math.max(0, Math.min(100, (t - a) / (b - a || 1) * 100)) + "%";
  const nowS = s.active || []; let nx = null;
  for (let k = i + 1; k < cues.length; k++) { const c = cues[k], on = c.active.filter(x => !nowS.includes(x)), off = nowS.filter(x => !c.active.includes(x)); if (on.length || off.length) { nx = { c, on, off }; break; } }
  const key = p.id + nowS.join() + "|" + (nx ? nx.c.t : "");
  if (key !== lastKey) {
    lastKey = key;
    $("#nowSecs").innerHTML = nowS.length ? secHtml(p, nowS) : '<div class="empty">' + (cues.length ? "Пауза" : "Инструменты не размечены") + "</div>";
    $("#nextSecs").innerHTML = nx ? secHtml(p, nx.on) + (nx.off.length ? `<div class="offs">${secHtml(p, nx.off, "off")}</div>` : "") : '<div class="empty">До конца без изменений</div>';
    fitSecs();
    const later = []; let prev = nx ? nx.c.active : nowS;
    for (let k = nx ? cues.indexOf(nx.c) + 1 : cues.length; k < cues.length && later.length < 6; k++) { const c = cues[k], on = c.active.filter(x => !prev.includes(x)); if (on.length) later.push(`<div style="padding:4px 0;display:flex;gap:10px"><span class="muted num">${fmt(c.t)}</span><span>+ ${on.map(id => esc(secById(p, id).n)).join(", ")}</span></div>`); prev = c.active; }
    $("#later").innerHTML = later.join("") || '<span class="muted">—</span>';
  }
  renderShot(p, t);
  if (nx && L.fol && !L.refEnded && L.costEma < 0.3) { const sec = Math.max(0, (nx.c.t - t) / L.fol.speed()); $("#cd").innerHTML = Math.ceil(sec) + "<small> сек</small>"; $("#cd").style.color = sec < 4 ? "var(--live)" : ""; } else $("#cd").textContent = "";
}

// ---------- DEMO ----------
$("#btnDemo").onclick = async () => {
  const btn = $("#btnDemo"); btn.disabled = true; setBtn(btn, "clock", "Готовлю демо…");
  try {
    const fetchFile = async (u, n, t) => new File([await (await fetch(u)).blob()], n, { type: t });
    let A = (await all("pieces")).find(p => p.demo === "A"), B = (await all("pieces")).find(p => p.demo === "B");
    if (!A) {
      A = newPiece("Демо: Песня A"); A.demo = "A"; A.audio = await fetchFile("../test/ref.wav", "ref.wav", "audio/wav"); A.feat = await T.features(await decodeToMono(A.audio));
      A.pages = await pdfPages(await fetchFile("../scores/moy_luchshiy_drug.pdf", "s.pdf", "application/pdf"));
      A.cues = [{ t: 0, active: ["pno"], page: 0 }, { t: 12, active: ["pno", "vn1", "vla"], page: 0 }, { t: 24, active: ["pno", "vn1", "vla", "fl"], page: 0 }, { t: 32, active: ["pno", "vn1", "vla", "fl"], page: 1 }, { t: 38, active: ["pno", "tp", "perc", "choir"], page: 1 }];
      await put("pieces", A);
    }
    if (!B) {
      B = newPiece("Демо: Оркестр B"); B.demo = "B"; B.audio = await fetchFile("../test/refB.wav", "refB.wav", "audio/wav"); B.feat = await T.features(await decodeToMono(B.audio));
      B.cues = [{ t: 0, active: ["vn1", "vn2", "vc"], page: 0 }, { t: 30, active: ["vn1", "vn2", "vc", "hn"], page: 0 }, { t: 42, active: ["vn1", "vc", "hn", "timp"], page: 0 }, { t: 55, active: ["fl", "ww"], page: 0 }];
      await put("pieces", B);
    }
    let dev = (await all("events")).find(e => e.demo);
    if (dev) await del("events", dev.id);
    dev = { id: "edemo", demo: true, name: "Демо-общение", created: Date.now(), items: E.parseProgramme("Приветствие и молитва: ведущий (2 мин)\nОркестр «Оркестр B»\nСтихотворение: Марина (3 мин)\nХор «Песня A»\nПроповедь: брат Иван (25 мин)\nОбщее пение (4 мин)") };
    dev.items[1].pieceId = B.id; dev.items[3].pieceId = A.id;
    await put("events", dev);
    await openEv(dev.id); setCurrent(0, { why: "start" });
    await startTest(await fetchFile("../test/event_demo.wav", "demo.wav", "audio/wav"));
    toast(`${ic("wave")}Демо: сначала «Оркестр B», потом «Песня A» — программа сама их узнает`);
  } catch (e) { alert("Демо не загрузилось: " + e.message); }
  btn.disabled = false; setBtn(btn, "play", "Демо со звуком");
};

// ---------- boot ----------
openDB().then(renderHome); setInterval(() => { try { tick(); } catch (e) { console.error(e); } }, 250);
if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js");

// ---------- live layout: score width (auto = whole A4 page height) + divider; instrument tiles shrink to fit ----------
function scoreWidth() {
  const g = $("#musicView"); if (!g || g.offsetParent === null) return;
  const W = g.clientWidth, img = $("#pageBox img"), frac = +localStorage.scoreFrac || 0;
  let sw;
  if (frac) sw = frac * W;
  else if (img && img.naturalWidth) sw = g.clientHeight * img.naturalWidth / img.naturalHeight;
  else sw = W * 0.55;
  sw = Math.max(220, Math.min(W - (frac ? 240 : Math.max(300, W * 0.36)), sw));
  g.style.setProperty("--sw", Math.round(sw) + "px"); document.body.classList.toggle("customW", !!frac);
  fitSecs();
}
let fitKey = "";
function fitSecs() {
  const side = $("#musicView .side"); if (!side || side.offsetParent === null) return;
  const now = $("#nowSecs"), nx = $("#nextSecs"), later = $("#later").closest(".box");
  for (const t of [104, 96, 88, 80, 72, 66, 60, 54, 48, 42, 36]) {
    now.style.setProperty("--t", t + "px"); nx.style.setProperty("--t", t + "px");
    const sh = $("#shotBox"), need = now.closest(".box").offsetHeight + nx.closest(".box").offsetHeight + (sh && sh.offsetParent ? sh.offsetHeight + 10 : 0) + 64 + 20;
    if (need <= side.clientHeight) break;
  }
}
{
  const sp = $("#split"), g = $("#musicView");
  sp.addEventListener("pointerdown", e => {
    e.preventDefault(); sp.setPointerCapture(e.pointerId); sp.classList.add("drag");
    const r = g.getBoundingClientRect();
    const mv = ev2 => { const sw = Math.max(220, Math.min(r.width - 240, ev2.clientX - r.left)); g.style.setProperty("--sw", sw + "px"); localStorage.scoreFrac = (sw / r.width).toFixed(4); document.body.classList.add("customW"); fitSecs(); if (typeof tick === "function") try { tick(); } catch (_) {} };
    const up = () => { sp.classList.remove("drag"); sp.removeEventListener("pointermove", mv); sp.removeEventListener("pointerup", up); sp.removeEventListener("pointercancel", up); };
    sp.addEventListener("pointermove", mv); sp.addEventListener("pointerup", up); sp.addEventListener("pointercancel", up);
  });
  const reset = () => { delete localStorage.scoreFrac; scoreWidth(); };
  sp.addEventListener("dblclick", reset); $("#btnFitW").onclick = reset;
  $("#pageBox").addEventListener("load", () => scoreWidth(), true);
  new ResizeObserver(() => scoreWidth()).observe(g);
}

// ---------- AI camera angles: read the marking (who plays, how dense) and suggest what to show ----------
const VOICE_IDS = new Set(["choir", "sop", "alt", "ten", "bas"]), HIT_IDS = new Set(["cym", "bd", "gong", "timp", "sd"]);
const SHOT_IC = { cond: "cond", all: "choir", choir: "choir", solo: "solo", orch: "vn1" };
function shotsOf(p) {
  if (p._shotsFor === p.cues) return p._shots;
  const cues = (p.cues || []).filter(c => c.active).slice().sort((a, b) => a.t - b.t), out = [];
  // sizes: ОП общий, СП средний, КП крупный (directing rules: alternate sizes, no КП→КП, cut on hits, dissolve on slow music)
  const SZ = { cond: "СП", all: "ОП", orch: "ОП", choir: "СП", solo: "КП", inst: "КП" };
  if (cues.length) {
    const allIds = new Set(cues.flatMap(c => c.active)), orchAll = [...allIds].filter(x => !VOICE_IDS.has(x) && x !== "solo").length || 1;
    const dens = cues.map(c => c.n ?? c.active.length * 4), dMax = Math.max(1, ...dens), nm = id => secById(p, id).n;
    // tempo of each bar: printed in the score, otherwise from bar spacing (4/4 assumed)
    const bpmAt = cues.map((c, i) => c.bpm || (cues[i + 1] ? Math.min(200, Math.max(30, 240 / Math.max(0.5, cues[i + 1].t - c.t))) : 0));
    for (let i = bpmAt.length - 1; i >= 0; i--) if (!bpmAt[i]) bpmAt[i] = bpmAt[i + 1] || bpmAt[i - 1] || 90;
    if (!cues.some(c => c.bpm)) { const raw = bpmAt.slice(); raw.forEach((_, i) => { const w = raw.slice(Math.max(0, i - 6), i + 7).sort((x, y) => x - y); bpmAt[i] = w[w.length >> 1]; }); }
    const dRef = dens.slice().sort((x, y) => x - y)[Math.floor(dens.length * 0.9)] || dMax;
    cues.forEach((c, i) => {
      const a = c.active, prev = i ? cues[i - 1].active : [], enter = a.filter(x => !prev.includes(x));
      const voices = a.filter(x => VOICE_IDS.has(x)), solo = a.includes("solo"), orch = a.filter(x => !VOICE_IDS.has(x) && x !== "solo");
      const hits = enter.filter(x => HIT_IDS.has(x)), tutti = orch.length >= Math.max(3, orchAll * 0.6);
      const climb = enter.length >= 4 || (dens[i] >= 0.8 * dMax && i > 0 && dens[i - 1] < 0.55 * dMax);
      const tempoCh = i > 0 && c.bpm && cues[i - 1].bpm && Math.abs(c.bpm - cues[i - 1].bpm) / cues[i - 1].bpm > 0.12;
      let s;
      if (i === 0) s = { k: "cond", t: "Дирижёр", why: "вступление" };
      else if (hits.length && (tutti || climb) && out[out.length - 1]?.k === "cond") s = { k: "inst", id: hits[0], t: "Крупно: " + nm(hits[0]), why: "склейка точно на удар", hit: 1 };
      else if (hits.length && (tutti || climb)) s = { k: "cond", sz: "КП", t: "Дирижёр крупно", why: "удар: " + hits.map(nm).join(", ").toLowerCase(), hit: 1 };
      else if (hits.length) s = { k: "inst", id: hits[0], t: "Крупно: " + nm(hits[0]), why: "склейка точно на удар", hit: 1 };
      else if (tempoCh) s = { k: "cond", t: "Дирижёр", why: "смена темпа" };
      else if (climb && tutti) s = { k: "cond", sz: "КП", t: "Дирижёр крупно", why: "кульминация" };
      else if (solo && orch.length <= Math.max(2, orchAll * 0.4)) s = { k: "solo", t: "Солист крупно", why: "держать, не дёргать" };
      else if (voices.length && tutti) s = { k: "all", t: "Общий план", why: "оркестр + хор" };
      else if (voices.length && orch.length <= 2) s = { k: "choir", t: "Хор", why: voices.length < 3 && !voices.includes("choir") ? voices.map(nm).join(", ").toLowerCase() : "" };
      else if (tutti) s = { k: "orch", t: "Весь оркестр", why: "tutti" };
      else if (enter.length && enter.length <= 2 && !enter.some(x => VOICE_IDS.has(x))) s = { k: "inst", id: enter[0], t: "Крупно: " + nm(enter[0]), why: "вступает" };
      else if (voices.length) s = { k: "choir", t: "Хор" };
      else if (orch.length && orch.length <= 2) s = { k: "inst", id: orch[0], t: "Крупно: " + nm(orch[0]) };
      else s = { k: "orch", t: "Оркестр" };
      s.at = c.t; s.bpm = bpmAt[i]; s.soft = dens[i] < 0.3 * dRef; out.push(s);
    });
    if (out.length > 3) Object.assign(out[out.length - 1], { k: "cond", sz: "СП", t: "Дирижёр", why: "снятие, финал", hit: 0 });
  }
  // edit tempo = music tempo: fast 2–4 bars, slow up to 20–30 s
  const minHold = s => s.hit ? 1.5 : s.bpm < 70 ? 6 : s.bpm < 110 ? 4 : 2.5;
  const maxHold = s => s.k === "solo" ? 40 : s.bpm < 70 ? 25 : s.bpm < 110 ? 15 : 8;
  const m = [];
  for (const s of out) {
    const Lp = m[m.length - 1];
    if (Lp && Lp.t === s.t) continue;
    if (Lp && s.at - Lp.at < minHold(Lp)) { if ((s.k === "cond" || s.hit) && Lp.k !== "cond" && !Lp.hit) m[m.length - 1] = s; continue; }
    m.push(s);
  }
  // a shot held too long gets a size change (wide <-> close of who plays)
  const ext = [];
  m.forEach((s, i) => {
    ext.push(s);
    const end = m[i + 1] ? m[i + 1].at : (cues.length ? cues[cues.length - 1].t + 4 : s.at), H = maxHold(s);
    if (s.k === "solo" || end - s.at <= H * 1.3) return;
    const steps = Math.floor((end - s.at) / H);
    for (let j = 1; j < steps; j++) {
      const at = s.at + j * (end - s.at) / steps, c = cues.reduce((b, x) => x.t <= at ? x : b, cues[0]);
      const orch = c.active.filter(x => !VOICE_IDS.has(x) && x !== "solo"), last = ext[ext.length - 1];
      let v;
      if ((last.sz || SZ[last.k]) === "ОП" && orch.length) { const id = orch[(j + i) % orch.length]; v = { k: "inst", id, t: "Крупно: " + secById(p, id).n, why: "смена крупности" }; }
      else if (c.active.some(x => VOICE_IDS.has(x)) && orch.length >= 3) v = { k: "all", t: "Общий план", why: "смена крупности" };
      else v = { k: orch.length ? "orch" : "choir", t: orch.length ? "Весь оркестр" : "Хор", why: "смена крупности" };
      v.at = c.t; v.bpm = s.bpm; v.soft = s.soft;
      if (v.at - last.at >= minHold(last) && v.t !== last.t) ext.push(v);
    }
  });
  // no close-up straight to another close-up: the second becomes a medium shot; cut or dissolve
  for (let i = ext.length - 1; i > 0; i--) if (ext[i].t === ext[i - 1].t) ext.splice(i, 1);
  ext.forEach((s, i) => {
    s.sz = s.sz || SZ[s.k] || "СП";
    const P = ext[i - 1];
    if (P && P.sz === "КП" && s.sz === "КП" && s.k === "inst" && P.k !== "cond") { s.sz = "СП"; s.t = s.t.replace("Крупно: ", "Средний: "); }
    s.tr = s.hit || (P && P.hit) ? "склейка" : i === 0 || s.bpm < 72 || s.soft ? "наплыв" : "склейка";
  });
  ext.forEach(s => s.cam = camOf(s));
  p._shots = ext; p._shotsFor = p.cues; return ext;
}
// К1 общий, К2 дирижёр, К3 струнные/солисты, К4 духовые/ударные, К5 хор
function camOf(s) {
  if (s.k === "cond") return "К2"; if (s.k === "all" || s.k === "orch") return "К1"; if (s.k === "choir") return "К5"; if (s.k === "solo") return "К3";
  if (VOICE_IDS.has(s.id)) return "К5";
  const f = Icons.fam(s.id); return f === "strings" || f === "keys" ? "К3" : "К4";
}
// ---------- my camera plan (operator's own shot list by bars) ----------
const WHO = [["cond", "Дирижёр"], ["all", "Общий план (оркестр + хор)"], ["orch", "Весь оркестр"], ["choir", "Хор"], ["solo", "Солист"]];
const WHO_T = { cond: "Дирижёр", all: "Общий план", orch: "Весь оркестр", choir: "Хор", solo: "Солист" };
const sortedCues = p => (p.cues || []).filter(c => c.active).slice().sort((a, b) => a.t - b.t);
const barOf = (c, i) => c.bar || i + 1;
function planShots(p) {
  if (p._planFor === p.plan) return p._planShots;
  const cues = sortedCues(p), out = [];
  for (const r of (p.plan || []).slice().sort((a, b) => a.bar - b.bar)) {
    let c = null; cues.forEach((x, i) => { if (barOf(x, i) <= r.bar) c = x; });
    if (!c) c = cues[0]; if (!c) break;
    const k = WHO_T[r.who] ? r.who : "inst", name = WHO_T[r.who] || secById(p, r.who).n;
    out.push({ k, id: k === "inst" ? r.who : undefined, t: k === "inst" ? (r.sz === "КП" ? "Крупно: " : r.sz === "СП" ? "Средний: " : "Общий: ") + name : name, sz: r.sz, tr: r.tr, cam: r.cam, why: r.note || "такт " + r.bar, at: c.t, mine: 1 });
  }
  p._planShots = out; p._planFor = p.plan; return out;
}
const shotsFor = p => p.shotMode === "mine" && p.plan && p.plan.length ? planShots(p) : shotsOf(p);
// who is worth showing right now (close / medium), and how long they keep playing
function niceNow(p, t, shot) {
  const cues = sortedCues(p); let i = -1; cues.forEach((c, k) => { if (c.t <= t + 0.3) i = k; });
  if (i < 0) return { i, list: [] };
  const a = cues[i].active, res = [];
  for (const id of a) {
    if (shot && shot.id === id) continue;
    let k = 0; while (k < 6 && i - k - 1 >= 0 && cues[i - k - 1].active.includes(id)) k++;
    let j = i + 1; while (j < cues.length && cues[j].active.includes(id)) j++;
    const left = (j < cues.length ? cues[j].t : cues[cues.length - 1].t + 3) - t;
    if (left < 2) continue;
    const f = Icons.fam(id), score = (k <= 2 ? 3 - k : 0) + (a.length <= 3 ? 2 : 0) + (f === "perc" && k === 0 ? 2 : 0) + (id === "solo" ? 3 : 0) + Math.min(2, left / 15);
    res.push({ id, score, left, sz: VOICE_IDS.has(id) || f === "strings" ? "СП" : "КП", fresh: k === 0 });
  }
  return { i, list: res.sort((x, y) => y.score - x.score).slice(0, 3) };
}
let shotPiece = null;
async function editPlan(p) {
  if (!p) return;
  const cues = sortedCues(p), nBars = cues.length ? barOf(cues[cues.length - 1], cues.length - 1) : 1;
  const tNow = L.fol ? L.fol.pos / T.FPS : 0; let curBar = 1; cues.forEach((c, i) => { if (c.t <= tNow + 0.3) curBar = barOf(c, i); });
  const opts = (list, v) => list.map(([k, n]) => `<option value="${k}"${k === v ? " selected" : ""}>${esc(n)}</option>`).join("");
  const whoList = WHO.concat(secsOf(p).filter(x => !WHO_T[x.id]).map(x => [x.id, x.n]));
  const CAMS = [["", "—"], ["К1", "К1"], ["К2", "К2"], ["К3", "К3"], ["К4", "К4"], ["К5", "К5"], ["К6", "К6"]];
  const row = r => `<tr><td><input type="number" min="1" max="${nBars}" value="${r.bar}" class="plBar"></td><td><select class="plCam">${opts(CAMS, r.cam || "")}</select></td><td><select class="plWho">${opts(whoList, r.who)}</select></td><td><select class="plSz">${opts([["ОП", "ОП общий"], ["СП", "СП средний"], ["КП", "КП крупный"]], r.sz)}</select></td><td><select class="plTr">${opts([["склейка", "склейка"], ["наплыв", "наплыв"]], r.tr)}</select></td><td><button type="button" class="ghost plDel" title="Убрать">✕</button></td></tr>`;
  const fromAi = () => shotsOf(p).map(s => { const i = cues.findIndex(c => c.t >= s.at - 0.01); return { bar: i >= 0 ? barOf(cues[i], i) : 1, cam: s.cam || "", who: s.k === "inst" ? s.id : s.k, sz: s.sz, tr: s.tr }; });
  const rows = p.plan && p.plan.length ? p.plan : [];
  const d = $("#dlg"); d.classList.add("wide");
  const html = `<p class="muted" style="margin:0 0 8px">С какого такта — какая камера, кого показывать и каким планом. Всего тактов: ${nBars}, сейчас идёт такт <b>${curBar}</b>. Можно взять план ИИ и поправить.</p>
  <div class="plWrap"><table class="plT"><thead><tr><th>Такт</th><th>Камера</th><th>Кого показывать</th><th>План</th><th>Переход</th><th></th></tr></thead><tbody id="plBody">${rows.map(row).join("")}</tbody></table></div>
  <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button type="button" id="plAdd">+ Строка (такт ${curBar})</button><button type="button" id="plAi">Заполнить из ИИ</button><button type="button" class="ghost" id="plClr">Очистить</button></div>`;
  const wait = dialog("План камер · " + p.name, html, "Сохранить и включить");
  const body = $("#plBody");
  body.onclick = e => { if (e.target.closest(".plDel")) e.target.closest("tr").remove(); };
  $("#plAdd").onclick = () => { body.insertAdjacentHTML("beforeend", row({ bar: curBar, cam: "К1", who: "all", sz: "ОП", tr: "склейка" })); body.lastElementChild.scrollIntoView({ block: "nearest" }); };
  $("#plAi").onclick = () => { body.innerHTML = fromAi().map(row).join(""); };
  $("#plClr").onclick = () => { body.innerHTML = ""; };
  const r = await wait; d.classList.remove("wide");
  if (!r) return;
  p.plan = [...body.querySelectorAll("tr")].map(tr => ({ bar: Math.max(1, Math.min(nBars, +tr.querySelector(".plBar").value || 1)), cam: tr.querySelector(".plCam").value, who: tr.querySelector(".plWho").value, sz: tr.querySelector(".plSz").value, tr: tr.querySelector(".plTr").value })).sort((a, b) => a.bar - b.bar);
  p.shotMode = p.plan.length ? "mine" : "ai"; shotKey = "";
  const { _shots, _shotsFor, _planShots, _planFor, ...save } = p; await put("pieces", save);
  toast(p.plan.length ? `План камер сохранён: ${p.plan.length} смен` : "План пуст — подсказывает ИИ");
}
$("#shAi").onclick = async () => { const p = shotPiece; if (!p) return; p.shotMode = "ai"; shotKey = ""; const { _shots, _shotsFor, _planShots, _planFor, ...save } = p; await put("pieces", save); };
$("#shMine").onclick = async () => { const p = shotPiece; if (!p) return; if (!p.plan || !p.plan.length) return editPlan(p); p.shotMode = "mine"; shotKey = ""; const { _shots, _shotsFor, _planShots, _planFor, ...save } = p; await put("pieces", save); };
$("#shEdit").onclick = () => editPlan(shotPiece);
let shotKey = "";
function renderShot(p, t) {
  const box = $("#shotBox"); if (!box) return;
  shotPiece = p || null;
  const sh = p ? shotsFor(p) : [], mine = !!(p && p.shotMode === "mine" && p.plan && p.plan.length);
  if (!sh.length) { box.style.display = "none"; shotKey = ""; return; }
  box.style.display = "";
  let i = 0; for (let k = 0; k < sh.length; k++) if (sh[k].at <= t + 0.3) i = k;
  const cur = sh[i], nx = sh[i + 1], locked = L.fol && !L.refEnded && L.costEma < 0.3;
  const sec = nx && locked ? Math.max(0, Math.ceil((nx.at - t) / L.fol.speed())) : null;
  const nice = niceNow(p, t, cur);
  const key = p.id + "|" + i + "|" + sec + "|" + mine + "|" + nice.i + "|" + nice.list.map(x => x.id + Math.round(x.left / 5)).join();
  if (key === shotKey) return; shotKey = key;
  const icn = s => Icons.inst(s.k === "inst" ? s.id : SHOT_IC[s.k], 34) || Icons.ic("music", 30);
  $("#shotH").textContent = mine ? "Ракурс · мой план" : "Ракурс · ИИ";
  $("#shAi").classList.toggle("act", !mine); $("#shMine").classList.toggle("act", mine);
  $("#shotNow").innerHTML = `<div class="shic">${icn(cur)}</div><div class="grow"><b>${esc(cur.t)}</b><small>${cur.cam ? `<span class="sz cam">${cur.cam}</span> ` : ""}<span class="sz">${cur.sz}</span> ${cur.tr}${cur.why ? " · " + esc(cur.why) : ""}</small></div>`;
  $("#shotCan").innerHTML = nice.list.length ? `<span class="muted">красиво сейчас</span>` + nice.list.map(x => `<span class="chip${x.fresh ? " fresh" : ""}">${Icons.inst(x.id, 22) || ""}<b>${esc(secById(p, x.id).n)}</b><span class="sz">${x.sz}</span><span class="muted num">${x.left >= 60 ? "60+" : Math.round(x.left)} с</span></span>`).join("") : "";
  $("#shotNext").innerHTML = nx ? `<span class="muted">дальше</span> ${icn(nx)} <b>${esc(nx.t)}</b> ${nx.cam ? `<span class="sz cam">${nx.cam}</span> ` : ""}<span class="sz">${nx.sz}</span>${sec != null ? ` <span class="num${sec <= 3 ? " soon" : ""}">через ${sec} с</span>` : ""}` : `<span class="muted">до конца этот ракурс</span>`;
  box.classList.toggle("soon", sec != null && sec <= 3);
}
// the demo uses test recordings that only exist next to the app on the PC: hide it elsewhere
fetch("../test/ref.wav", { method: "HEAD" }).then(r => { if (!r.ok) $("#btnDemo").style.display = "none"; }).catch(() => { $("#btnDemo").style.display = "none"; });

// ---------- marking the camera plan right on the notes: tap a bar -> camera + who ----------
const CAM_COL = { "К1": "#4c8dff", "К2": "#ff5a5f", "К3": "#2ecc71", "К4": "#ffb020", "К5": "#b06cff", "К6": "#19c3c3" };
let markKey = "";
function planRowAt(p, bar) { let r = null; for (const x of (p.plan || [])) if (x.bar <= bar && (!r || x.bar >= r.bar)) r = x; return r; }
function renderMarks(p, page, pimg) {
  const lay = $("#markLayer"), bar = $("#markBar");
  $("#btnMark").classList.toggle("on", !!L.mark); bar.style.display = L.mark ? "" : "none";
  if (!L.mark || !pimg || !pimg.complete || !pimg.naturalWidth) { lay.style.display = "none"; markKey = ""; return; }
  const R = imgRect($("#pageBox"), pimg), key = [p.id, page, (p.plan || []).length, JSON.stringify(p.plan || []).length, R.x | 0, R.y | 0, R.w | 0, R.h | 0].join("|");
  $("#mkPg").textContent = `стр. ${page + 1}/${L.pageUrls.length}`;
  if (key === markKey) return; markKey = key; lay.style.display = "";
  const cues = sortedCues(p); let html = "";
  cues.forEach((c, i) => {
    if (!c.box || (c.page || 0) !== page) return;
    const b = barOf(c, i), row = planRowAt(p, b), start = row && row.bar === b, col = row && row.cam ? CAM_COL[row.cam] || "#888" : null;
    const st = `left:${R.x + c.box.x * R.w}px;top:${R.y + c.box.y * R.h}px;width:${c.box.w * R.w}px;height:${c.box.h * R.h}px;${col ? `--c:${col}` : ""}`;
    const who = start ? (WHO_T[row.who] || secById(p, row.who).n) : "";
    html += `<div class="mk${col ? " has" : ""}${start ? " start" : ""}" data-bar="${b}" style="${st}"><span class="mkn">${b}</span>${start ? `<span class="mkt">${row.cam || ""} ${row.sz} · ${esc(who)}</span>` : ""}</div>`;
  });
  lay.innerHTML = html || '<div class="mkEmpty">На этой странице такты не найдены</div>';
}
async function markBar(p, bar) {
  const cues = sortedCues(p), ci = cues.findIndex((c, i) => barOf(c, i) === bar), c = cues[ci];
  if (!c) return;
  const old = (p.plan || []).find(x => x.bar === bar);
  const ai = shotsOf(p).filter(x => x.at <= c.t + 0.01).pop();
  const def = old || (ai ? { cam: ai.cam, who: ai.k === "inst" ? ai.id : ai.k, sz: ai.sz, tr: ai.tr } : { cam: "К1", who: "all", sz: "ОП", tr: "склейка" });
  const plays = c.active.filter(id => !WHO_T[id]);
  const chip = (name, val, label, icon, on) => `<label class="pick"><input type="radio" name="${name}" value="${val}"${on ? " checked" : ""}><span>${icon || ""}${esc(label)}</span></label>`;
  const others = secsOf(p).filter(x => !WHO_T[x.id] && !plays.includes(x.id));
  const html = `<div class="mkd">
    <div class="lbl">Кого показывать <span class="muted">(в этом такте играют: ${plays.length ? plays.map(id => esc(secById(p, id).n)).join(", ") : "—"})</span></div>
    <div class="picks">${WHO.map(([k, n]) => chip("who", k, WHO_T[k], Icons.inst(SHOT_IC[k] || k, 22), def.who === k)).join("")}${plays.map(id => chip("who", id, secById(p, id).n, Icons.inst(id, 22), def.who === id)).join("")}</div>
    <select id="mkOther"><option value="">другой инструмент…</option>${others.map(x => `<option value="${x.id}"${def.who === x.id ? " selected" : ""}>${esc(x.n)}</option>`).join("")}</select>
    <div class="lbl">Камера</div><div class="picks">${["К1", "К2", "К3", "К4", "К5", "К6"].map(k => chip("cam", k, k, `<i class="dot" style="background:${CAM_COL[k]}"></i>`, def.cam === k)).join("")}</div>
    <div class="lbl">План</div><div class="picks">${[["ОП", "Общий"], ["СП", "Средний"], ["КП", "Крупный"]].map(([k, n]) => chip("sz", k, k + " " + n, "", def.sz === k)).join("")}</div>
    <div class="lbl">Переход</div><div class="picks">${["склейка", "наплыв"].map(k => chip("tr", k, k, "", def.tr === k)).join("")}</div>
    ${old ? '<button type="button" class="ghost" id="mkDel" style="margin-top:12px">Убрать отметку с этого такта</button>' : ""}</div>`;
  let delIt = false;
  const wait = dialog(`Такт ${bar} · ${p.name}`, html, "Сохранить");
  const d = $("#dlg");
  // choosing who also suggests the usual camera and size
  d.querySelectorAll('input[name=who]').forEach(r => r.onchange = () => { $("#mkOther").value = ""; autoCam(r.value); });
  $("#mkOther").onchange = e => { if (!e.target.value) return; d.querySelectorAll('input[name=who]').forEach(r => r.checked = false); autoCam(e.target.value); };
  function autoCam(w) { const k = WHO_T[w] ? w : "inst", cam = camOf({ k, id: w }), sz = { cond: "СП", all: "ОП", orch: "ОП", choir: "СП", solo: "КП" }[k] || (VOICE_IDS.has(w) || Icons.fam(w) === "strings" ? "СП" : "КП");
    const rc = d.querySelector(`input[name=cam][value="${cam}"]`); if (rc) rc.checked = true; const rs = d.querySelector(`input[name=sz][value="${sz}"]`); if (rs) rs.checked = true; }
  if ($("#mkDel")) $("#mkDel").onclick = () => { delIt = true; d.close("ok"); };
  if (!await wait) return;
  const val = n => (d.querySelector(`input[name=${n}]:checked`) || {}).value;
  p.plan = (p.plan || []).filter(x => x.bar !== bar);
  if (!delIt) p.plan.push({ bar, cam: val("cam") || "", who: $("#mkOther").value || val("who") || "all", sz: val("sz") || "СП", tr: val("tr") || "склейка" });
  p.plan.sort((a, b) => a.bar - b.bar);
  p.shotMode = p.plan.length ? "mine" : "ai"; shotKey = ""; markKey = "";
  const { _shots, _shotsFor, _planShots, _planFor, ...save } = p; await put("pieces", save);
}
$("#markLayer").addEventListener("click", e => { const m = e.target.closest(".mk"); if (m && shotPiece) markBar(shotPiece, +m.dataset.bar); });
$("#btnMark").onclick = () => {
  L.mark = !L.mark; markKey = "";
  if (L.mark) { L.markPage = Math.max(0, L.shownPage); toast("Разметка: листай страницы ◀ ▶ и нажимай на такт — выбери камеру и кого показывать"); }
  L.shownPage = -1;
};
$("#mkPrev").onclick = () => { L.markPage = Math.max(0, (L.markPage || 0) - 1); L.shownPage = -1; };
$("#mkNext").onclick = () => { L.markPage = Math.min(L.pageUrls.length - 1, (L.markPage || 0) + 1); L.shownPage = -1; };
$("#mkDone").onclick = () => { L.mark = false; L.shownPage = -1; markKey = ""; };
