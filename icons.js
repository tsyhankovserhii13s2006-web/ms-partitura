// Line icons (24×24, stroke = currentColor). MS Partiturshchik / Media Stream Studio.
(function (root) {
  const P = {
    back: '<path d="M15 18l-6-6 6-6"/>',
    next: '<path d="M9 6l6 6-6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    play: '<path d="M7 5l12 7-12 7z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    rec: '<circle cx="12" cy="12" r="6" fill="currentColor" stroke="none"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="1.5" fill="currentColor" stroke="none"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    speech: '<path d="M4 5h16v10H10l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',
    flask: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3"/><path d="M7.5 15h9"/>',
    layout: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M13 4v16"/>',
    expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',
    folder: '<path d="M3 6h6l2 2h10v11H3z"/>',
    image: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-9 8"/>',
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    upload: '<path d="M12 16V4M6 10l6-6 6 6M4 20h16"/>',
    text: '<path d="M5 6h14M12 6v13M9 19h6"/>',
    pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    wave: '<path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 11v2"/>',
    // item types
    choir: '<circle cx="6" cy="9" r="2.2"/><circle cx="12" cy="7" r="2.2"/><circle cx="18" cy="9" r="2.2"/><path d="M2.5 18c.5-3 2-4.5 3.5-4.5S9 15 9.4 17M8.5 16c.6-3.2 2-4.8 3.5-4.8s2.9 1.6 3.5 4.8M14.6 17c.4-2 1.9-3.5 3.4-3.5s3 1.5 3.5 4.5"/>',
    cong: '<circle cx="8" cy="8" r="2.6"/><circle cx="16" cy="8" r="2.6"/><path d="M3 19c.6-3.6 2.6-5.5 5-5.5s4.4 1.9 5 5.5M11 19c.6-3.6 2.6-5.5 5-5.5s4.4 1.9 5 5.5"/>',
    poem: '<path d="M20 4C11 4 6.5 9.5 5 20"/><path d="M8.5 13c3.5-.2 6.8-2 8.5-5"/>',
    sermon: '<path d="M12 6c-2-1.5-5-2-8-1.5V19c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5C17 4 14 4.5 12 6zM12 6v14.5"/>',
    report: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M12 16v4M8 20h8M7 12l3-3 2 2 4-4"/>',
    prayer: '<path d="M10 21V11h4v10M12 4c1.6 2 1.6 3.4 0 5-1.6-1.6-1.6-3 0-5z"/><path d="M7 21h10"/>',
    greet: '<path d="M4 10v4h3l7 4V6L7 10z"/><path d="M18 9.5a3.5 3.5 0 0 1 0 5"/>',
    pause_t: '<path d="M5 8h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 10h1.5a2 2 0 0 1 0 4H16M8 3.5c.8 1 .8 2 0 3M11.5 3.5c.8 1 .8 2 0 3"/>',
    other: '<circle cx="12" cy="12" r="3"/>',
    // instrument families
    strings: '<path d="M12 2.5v6.5"/><path d="M10.2 9.2c-2.3.7-2.8 3.2-1.2 4.4-2 1-2.3 4 .2 5.6 1.6 1 4 1 5.6 0 2.5-1.6 2.2-4.6.2-5.6 1.6-1.2 1.1-3.7-1.2-4.4"/><path d="M10.8 14.2v2.2M13.2 14.2v2.2M9 21l-1.5 1M15 21l1.5 1"/>',
    winds: '<path d="M5 19L19 5"/><path d="M4 20l1.5-1.5M19 5l1.2-1.2"/><circle cx="9" cy="15" r=".9" fill="currentColor"/><circle cx="11.5" cy="12.5" r=".9" fill="currentColor"/><circle cx="14" cy="10" r=".9" fill="currentColor"/>',
    brass: '<path d="M2.5 11.5h10l6-4.5v10l-6-4.5"/><path d="M2.5 11.5v1.5h10M6 11.5V8.5M8.5 11.5V8.5M11 11.5V8.5"/>',
    perc: '<ellipse cx="12" cy="10" rx="8" ry="3"/><path d="M4 10v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/><path d="M7 3.5l3.5 4.5M17 3.5l-3.5 4.5"/>',
    keys: '<rect x="3" y="6" width="18" height="12" rx="1.5"/><path d="M7.5 6v12M12 6v12M16.5 6v12"/><path d="M6 6h3v6H6zM10.5 6h3v6h-3zM15 6h3v6h-3z" fill="currentColor" stroke="none"/>',
    voice: '<circle cx="6" cy="9" r="2.2"/><circle cx="12" cy="7" r="2.2"/><circle cx="18" cy="9" r="2.2"/><path d="M2.5 18c.5-3 2-4.5 3.5-4.5S9 15 9.4 17M8.5 16c.6-3.2 2-4.8 3.5-4.8s2.9 1.6 3.5 4.8M14.6 17c.4-2 1.9-3.5 3.4-3.5s3 1.5 3.5 4.5"/>',
  };
  P.orch = P.strings; P.solo = P.mic; P.song = P.music; P.testi = P.speech; P.pause_type = P.pause_t;
  function ic(name, size, cls) {
    const body = P[name] || P.other;
    return `<svg class="ic ${cls || ''}" width="${size || 20}" height="${size || 20}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }
  // ---- filled instrument emblems (48×48), each instrument its own silhouette ----
  const H = 'style="fill:var(--hole,#111)"', HS = 'fill="none" stroke-linecap="round" style="stroke:var(--hole,#111)"';
  function body(cx, y0, y1, w, ubf, lbf, waf) {
    ubf = ubf || .42; lbf = lbf || .5; waf = waf || .28;
    const h = y1 - y0, ub = w * ubf, lb = w * lbf, wa = w * waf, Y = t => (y0 + h * t).toFixed(1), R = d => (cx + d).toFixed(1), Lx = d => (cx - d).toFixed(1);
    return `M${cx} ${y0}C${R(ub * .6)} ${y0} ${R(ub)} ${Y(.07)} ${R(ub)} ${Y(.22)}C${R(ub)} ${Y(.36)} ${R(wa)} ${Y(.36)} ${R(wa)} ${Y(.48)}C${R(wa)} ${Y(.6)} ${R(lb)} ${Y(.58)} ${R(lb)} ${Y(.76)}C${R(lb)} ${Y(.93)} ${R(lb * .6)} ${y1} ${cx} ${y1}C${Lx(lb * .6)} ${y1} ${Lx(lb)} ${Y(.93)} ${Lx(lb)} ${Y(.76)}C${Lx(lb)} ${Y(.58)} ${Lx(wa)} ${Y(.6)} ${Lx(wa)} ${Y(.48)}C${Lx(wa)} ${Y(.36)} ${Lx(ub)} ${Y(.36)} ${Lx(ub)} ${Y(.22)}C${Lx(ub)} ${Y(.07)} ${Lx(ub * .6)} ${y0} ${cx} ${y0}Z`;
  }
  const fh = (x, y, l) => `<path d="M${x + 1} ${y}c-1.6 ${l * .3} 1.6 ${l * .7} 0 ${l}" ${HS} stroke-width="1.3"/>`;
  const strI = (cx, top, y0, y1, w, opt) => {
    opt = opt || {};
    return `<circle cx="${cx}" cy="${top + 2}" r="${opt.sr || 2.2}"/><rect x="${cx - (opt.nw || 2.4) / 2}" y="${top + 3}" width="${opt.nw || 2.4}" height="${y0 - top - 1}" rx="1"/><path d="${body(cx, y0, y1, w, opt.ub, opt.lb, opt.wa)}"/>` +
      fh(cx - w * .26 - 1, y0 + (y1 - y0) * .42, (y1 - y0) * .26) + fh(cx + w * .26 - 1, y0 + (y1 - y0) * .42, (y1 - y0) * .26) +
      `<path d="M${cx} ${top + 4}V${y1 - 3}" ${HS} stroke-width=".8"/>` + (opt.pin ? `<rect x="${cx - 1}" y="${y1}" width="2" height="${opt.pin}" rx="1"/>` : "");
  };
  const lbl = t => `<text x="44" y="11" font-size="13" font-weight="800" text-anchor="end" font-family="Segoe UI,system-ui,sans-serif">${t}</text>`;
  const I = {
    violin: () => `<path d="M39 5L13 45" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M40.5 6.5L15.5 45.5" stroke="currentColor" stroke-width=".7" opacity=".6"/>` + strI(22, 3, 17, 44, 15),
    viola: () => `<g transform="rotate(-22 24 25)">${strI(24, 3, 16, 45, 17.5)}</g>`,
    cello: () => strI(24, 1, 13, 41, 21, { nw: 2.8, pin: 6, sr: 2 }),
    bass: () => strI(24, 1, 12, 41, 25, { nw: 3, pin: 6, sr: 2, ub: .3, wa: .3, lb: .5 }),
    harp: () => `<path d="M10 44V9" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" fill="none"/><path d="M10 9C17 3 27 12 39 9" stroke="currentColor" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M39 9L13 44" stroke="currentColor" stroke-width="4.2" stroke-linecap="round"/>` +
      [15, 20, 25, 30, 35].map(x => { const top = x < 25 ? 7.5 + (x - 10) * .15 : 9.8 - (x - 25) * .05, bot = 9 + (39 - x) * 35 / 26; return `<path d="M${x} ${top.toFixed(1)}V${bot.toFixed(1)}" stroke="currentColor" stroke-width=".9"/>`; }).join("") + `<rect x="7" y="42" width="10" height="4" rx="1.5"/>`,
    flute: () => `<g transform="rotate(-28 24 24)"><rect x="2" y="21.5" width="44" height="5" rx="2.5"/><rect x="2" y="21.5" width="4" height="5" rx="1.5"/><ellipse cx="11" cy="24" rx="1.6" ry="1.2" ${H}/>${[22, 26.5, 31, 35.5, 40].map(x => `<circle cx="${x}" cy="24" r="1.25" ${H}/>`).join("")}<path d="M20 20.5h24" stroke="currentColor" stroke-width="1"/></g>`,
    clarinet: () => `<path d="M22.6 2h2.8l.8 7h-4.4z"/><rect x="21.2" y="9" width="5.6" height="3.4" rx="1"/><rect x="21.8" y="12.4" width="4.4" height="25" rx="1"/><path d="M21.8 37h4.4l5 9h-14.4z"/>${[16, 20.5, 25, 29.5, 33].map(y => `<circle cx="24" cy="${y}" r="1.1" ${H}/>`).join("")}<path d="M26.5 18h2.5M26.5 27h2.5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>`,
    bassoon: () => `<rect x="20" y="4" width="7" height="38" rx="2"/><rect x="26" y="20" width="5.5" height="24" rx="2.5"/><path d="M20 42.5h11.5a2 2 0 0 1 0 0v1a2.5 2.5 0 0 1-2.5 2.5h-7a2 2 0 0 1-2-2z"/><path d="M21 13C15 13 12 16 9 22" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M9.2 21.5l-1.6 3" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>${[10, 16, 22, 28, 34].map(y => `<circle cx="23.5" cy="${y}" r="1.1" ${H}/>`).join("")}`,
    trumpet: () => `<rect x="2" y="21.5" width="3" height="5" rx="1"/><rect x="5" y="22.8" width="27" height="2.6" rx="1.2"/><path d="M10 25v6.5a2.5 2.5 0 0 0 2.5 2.5H29a2.5 2.5 0 0 0 2.5-2.5V25" stroke="currentColor" stroke-width="2.4" fill="none"/>${[15, 20, 25].map(x => `<rect x="${x}" y="15" width="3.4" height="17" rx="1"/><rect x="${x - .6}" y="12.5" width="4.6" height="2.6" rx="1"/>`).join("")}<path d="M31 22.2L45 14v20l-14-8.4z"/>`,
    horn: () => `<circle cx="21" cy="24" r="12.5" stroke="currentColor" stroke-width="3.2" fill="none"/><circle cx="21" cy="24" r="7" stroke="currentColor" stroke-width="2" fill="none"/>${[16.5, 21, 25.5].map(x => `<circle cx="${x}" cy="15.6" r="2.3"/>`).join("")}<path d="M29 32c4 3 9 4 16 3l-1 10c-8-1-14-5-17-10z"/><path d="M8.5 24H3" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`,
    trombone: () => `<path d="M5 19h26M5 27.5h26" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M5 19v8.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M18 19V12h14" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linejoin="round"/><path d="M31 9l14-6v18l-14-6z"/><rect x="28" y="18" width="4" height="11" rx="1.5"/><rect x="9" y="17.2" width="3" height="12" rx="1"/>`,
    tuba: () => `<path d="M12 4h24l-5 8h-2v22a10 10 0 0 1-20 0v-6h6v6a4 4 0 0 0 8 0V12h-2z"/>${[20, 24.5, 29].map(x => `<rect x="${x - 1.5}" y="18" width="3" height="10" rx="1" ${H}/>`).join("")}`,
    drums: () => `<circle cx="25" cy="33" r="11"/><circle cx="25" cy="33" r="7.2" ${H}/><circle cx="25" cy="33" r="3"/><ellipse cx="9" cy="22" rx="7" ry="2.6"/><rect x="2" y="22" width="14" height="6" rx="1.5"/><path d="M4 28l-2 16M14 28l2 16" stroke="currentColor" stroke-width="1.4"/><ellipse cx="38" cy="10" rx="9" ry="2" transform="rotate(-10 38 10)"/><path d="M38 11v14" stroke="currentColor" stroke-width="1.5"/><path d="M15 8l7 12M21 6l3 14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
    timpani: () => `<path d="M6 21h36c-1 11-8 17-18 17S7 32 6 21z"/><ellipse cx="24" cy="21" rx="18" ry="3.6"/><ellipse cx="24" cy="21" rx="15.5" ry="2.2" ${H}/><path d="M13 35l-3 11M35 35l3 11M24 38v8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M14 4l8 12M34 4l-8 12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="13" cy="3.5" r="2.6"/><circle cx="35" cy="3.5" r="2.6"/>`,
    piano: () => `<path d="M4 18h40v20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M4 14a3 3 0 0 1 3-3h34a3 3 0 0 1 3 3v4H4z" opacity=".7"/><rect x="6" y="21" width="36" height="17" rx="1" ${H}/>${[11.1, 16.2, 21.3, 26.4, 31.5, 36.6].map(x => `<path d="M${x} 21v17" stroke="currentColor" stroke-width="1.1"/>`).join("")}${[9.6, 14.7, 24.9, 30, 35.1].map(x => `<rect x="${x}" y="21" width="3" height="10" rx=".6"/>`).join("")}`,
    organ: () => `${[[5, 26], [11, 18], [17, 10], [23.5, 4], [30, 10], [36, 18], [42, 26]].map(([x, y]) => `<path d="M${x - 2.4} 38V${y}l2.4-2.5 2.4 2.5V38z"/><path d="M${x - 1.2} ${y + 6}h2.4" ${HS} stroke-width="1.4"/>`).join("")}<rect x="2" y="37" width="44" height="8" rx="1.5"/>`,
    choir: () => `<circle cx="10" cy="17" r="4.6"/><path d="M2 38c0-8 3.5-12 8-12s8 4 8 12z"/><circle cx="38" cy="17" r="4.6"/><path d="M30 38c0-8 3.5-12 8-12s8 4 8 12z"/><circle cx="24" cy="12" r="5.4"/><path d="M14.5 40c0-10 4-14.5 9.5-14.5S33.5 30 33.5 40z"/><path d="M40 4.5v7.5" stroke="currentColor" stroke-width="1.4"/><ellipse cx="38.4" cy="12.2" rx="2" ry="1.5"/><path d="M40 4.5l4 1.6v2.2l-4-1.6z"/>`,
    solo: () => `<rect x="17" y="2" width="14" height="22" rx="7"/>${[8, 12, 16].map(y => `<path d="M19 ${y}h10" ${HS} stroke-width="1.2"/>`).join("")}<path d="M12 18v2a12 12 0 0 0 24 0v-2" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M24 32v8" stroke="currentColor" stroke-width="2.6"/><rect x="15" y="40" width="18" height="4" rx="2"/>`,
  };
  const INST = { vn1: ["violin", "I"], vn2: ["violin", "II"], vla: ["viola"], vc: ["cello"], cb: ["bass"], harp: ["harp"], fl: ["flute"], ww: ["clarinet"], bsn: ["bassoon"], tp: ["trumpet"], hn: ["horn"], tbn: ["trombone"], perc: ["drums"], timp: ["timpani"], pno: ["piano"], org: ["organ"], choir: ["choir"], solo: ["solo"] };
  function inst(id, size) {
    const d = INST[id]; if (!d) return "";
    return `<svg class="ic inst" width="${size || 40}" height="${size || 40}" viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">${I[d[0]]()}${d[1] ? lbl(d[1]) : ""}</svg>`;
  }
  const FAM = { choir: 'voice', solo: 'solo', vn1: 'strings', vn2: 'strings', vla: 'strings', vc: 'strings', cb: 'strings', harp: 'strings', fl: 'winds', ww: 'winds', bsn: 'winds', tp: 'brass', hn: 'brass', tbn: 'brass', perc: 'perc', timp: 'perc', pno: 'keys', org: 'keys',
    sop: 'voice', alt: 'voice', ten: 'voice', bas: 'voice', ob: 'winds', sax: 'winds', picc: 'winds', eh: 'winds', bcl: 'winds', cbsn: 'winds', tuba: 'brass',
    cym: 'perc', bd: 'perc', sd: 'perc', tri: 'perc', gong: 'perc', glock: 'perc', chimes: 'perc', xyl: 'perc', vib: 'perc',
    cel: 'keys', syn: 'keys', acc: 'keys', gtr: 'strings', bgtr: 'strings', mand: 'strings', cond: 'solo' };
  const FAMNAME = { voice: 'Голоса', solo: 'Солист', strings: 'Струнные', winds: 'Деревянные', brass: 'Медные', perc: 'Ударные', keys: 'Клавишные', other: 'Другое' };
  const fam = id => FAM[id] || 'other';
  const typeIc = t => t === 'pause' ? 'pause_t' : t;
  root.Icons = { ic, fam, FAMNAME, typeIc, inst, INST };
})(typeof self !== 'undefined' ? self : this);
