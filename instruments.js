// Realistic mini illustrations of instruments (64×64): wood, brass, silver.
// Each instrument has its own recognisable picture. MS Partiturshchik · Media Stream Studio.
(function (root) {
  let N = 0;
  const defs = u => `<defs>
<radialGradient id="wd${u}" cx="38%" cy="32%" r="78%"><stop offset="0" stop-color="#f6be74"/><stop offset=".45" stop-color="#c3682a"/><stop offset="1" stop-color="#5a230a"/></radialGradient>
<linearGradient id="wk${u}" x1="0" x2="1"><stop offset="0" stop-color="#5e2b0f"/><stop offset=".5" stop-color="#a65b26"/><stop offset="1" stop-color="#4e220b"/></linearGradient>
<linearGradient id="mp${u}" x1="0" x2="1"><stop offset="0" stop-color="#6a2412"/><stop offset=".5" stop-color="#b8502c"/><stop offset="1" stop-color="#5a1c0c"/></linearGradient>
<linearGradient id="au${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff4b8"/><stop offset=".35" stop-color="#f2c650"/><stop offset=".72" stop-color="#b8821e"/><stop offset="1" stop-color="#6e4a0c"/></linearGradient>
<linearGradient id="ag${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#c7ccd4"/><stop offset="1" stop-color="#666c76"/></linearGradient>
<linearGradient id="agh${u}" x1="0" x2="1"><stop offset="0" stop-color="#70767f"/><stop offset=".45" stop-color="#f4f6f8"/><stop offset="1" stop-color="#6a7079"/></linearGradient>
<linearGradient id="bk${u}" x1="0" x2="1"><stop offset="0" stop-color="#030303"/><stop offset=".42" stop-color="#3c3c42"/><stop offset="1" stop-color="#060606"/></linearGradient>
<linearGradient id="cu${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd6ae"/><stop offset=".4" stop-color="#d27c40"/><stop offset="1" stop-color="#6c2e0e"/></linearGradient>
<linearGradient id="rb${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d5fa8"/><stop offset="1" stop-color="#1b2c5a"/></linearGradient>
<linearGradient id="rd${u}" x1="0" x2="1"><stop offset="0" stop-color="#7d0f18"/><stop offset=".45" stop-color="#d23240"/><stop offset="1" stop-color="#6a0c14"/></linearGradient>
</defs>`;
  const G = (k, u) => `url(#${k}${u})`;

  function bodyPath(cx, y0, y1, w, ubf, lbf, waf) {
    const h = y1 - y0, ub = w * ubf, lb = w * lbf, wa = w * waf, Y = t => (y0 + h * t).toFixed(2), R = d => (cx + d).toFixed(2), L = d => (cx - d).toFixed(2);
    return `M${cx} ${y0}C${R(ub * .6)} ${y0} ${R(ub)} ${Y(.07)} ${R(ub)} ${Y(.22)}C${R(ub)} ${Y(.36)} ${R(wa)} ${Y(.36)} ${R(wa)} ${Y(.48)}C${R(wa)} ${Y(.6)} ${R(lb)} ${Y(.58)} ${R(lb)} ${Y(.76)}C${R(lb)} ${Y(.93)} ${R(lb * .6)} ${y1} ${cx} ${y1}C${L(lb * .6)} ${y1} ${L(lb)} ${Y(.93)} ${L(lb)} ${Y(.76)}C${L(lb)} ${Y(.58)} ${L(wa)} ${Y(.6)} ${L(wa)} ${Y(.48)}C${L(wa)} ${Y(.36)} ${L(ub)} ${Y(.36)} ${L(ub)} ${Y(.22)}C${L(ub)} ${Y(.07)} ${L(ub * .6)} ${y0} ${cx} ${y0}Z`;
  }
  // bowed string instrument: scroll, pegs, neck, varnished body, f-holes, bridge, tailpiece, strings
  function bowed(u, o) {
    const { cx, nt, y0, y1, w } = o, h = y1 - y0, by = y0 + h * .6, sr = o.sr || 2.4;
    let s = "";
    if (o.pin) s += `<rect x="${cx - .7}" y="${y1 - 1}" width="1.4" height="${o.pin}" rx=".6" fill="${G("agh", u)}"/>`;
    s += `<path d="M${cx - 1.7} ${nt + 3}L${cx + 1.7} ${nt + 3}L${cx + 2} ${y0 + 2}L${cx - 2} ${y0 + 2}Z" fill="${G("wk", u)}"/>`;
    s += `<rect x="${cx - 2.1}" y="${nt + 1.5}" width="4.2" height="7" rx="1" fill="${G("wk", u)}"/>`;
    s += [0, 1].map(k => `<rect x="${cx - 4.8}" y="${nt + 3 + k * 2.8}" width="3" height="1.3" rx=".6" fill="#1b1b1b"/><rect x="${cx + 1.8}" y="${nt + 4.3 + k * 2.8}" width="3" height="1.3" rx=".6" fill="#1b1b1b"/>`).join("");
    s += `<circle cx="${cx}" cy="${nt}" r="${sr}" fill="${G("wk", u)}" stroke="#341504" stroke-width=".5"/><circle cx="${cx + .3}" cy="${nt - .2}" r="${sr * .45}" fill="none" stroke="#341504" stroke-width=".5"/>`;
    const bp = bodyPath(cx, y0, y1, w, o.ub || .42, o.lb || .5, o.wa || .28), my = (y0 + y1) / 2;
    s += `<path d="${bp}" fill="${G("wd", u)}" stroke="#2e1203" stroke-width=".8"/>`;
    s += `<path d="${bp}" fill="none" stroke="#1f0a02" stroke-width=".5" opacity=".55" transform="translate(${cx} ${my}) scale(.9) translate(${-cx} ${-my})"/>`;
    s += `<ellipse cx="${cx - w * .2}" cy="${y0 + h * .24}" rx="${w * .1}" ry="${h * .1}" fill="#fff" opacity=".25"/><ellipse cx="${cx + w * .22}" cy="${y0 + h * .78}" rx="${w * .08}" ry="${h * .07}" fill="#fff" opacity=".14"/>`;
    const fl = h * .25, fy = y0 + h * .43;
    for (const sx of [-1, 1]) { const x = cx + sx * w * .21; s += `<path d="M${x + .9 * sx} ${fy}c${-1.6 * sx} ${fl * .35} ${1.6 * sx} ${fl * .65} 0 ${fl}" fill="none" stroke="#140600" stroke-width="1" stroke-linecap="round"/><circle cx="${x + .9 * sx}" cy="${fy}" r=".7" fill="#140600"/><circle cx="${x}" cy="${fy + fl}" r=".7" fill="#140600"/>`; }
    s += `<path d="M${cx - 1.3} ${nt + 6}L${cx + 1.3} ${nt + 6}L${cx + 2.2} ${y0 + h * .5}L${cx - 2.2} ${y0 + h * .5}Z" fill="${G("bk", u)}"/>`;
    s += `<path d="M${cx - w * .17} ${by + 1.2}Q${cx} ${by - 1.8} ${cx + w * .17} ${by + 1.2}" stroke="#f0d7ad" stroke-width="1.4" fill="none"/>`;
    s += `<path d="M${cx - 2.6} ${by + 2.6}L${cx + 2.6} ${by + 2.6}L${cx + 1.3} ${y1 - 2.2}L${cx - 1.3} ${y1 - 2.2}Z" fill="#101010"/>`;
    s += [-1.1, -.37, .37, 1.1].map(d => `<path d="M${(cx + d * .75).toFixed(2)} ${nt + 6}L${(cx + d * 1.7).toFixed(2)} ${by + 3}" stroke="#eee" stroke-width=".3"/>`).join("");
    return o.rot ? `<g transform="rotate(${o.rot} 32 32)">${s}</g>` : s;
  }
  const person = (u, x, y, k, robe) => `<path d="M${x - 9 * k} ${y + 22 * k}C${x - 9.5 * k} ${y + 12 * k} ${x - 7 * k} ${y + 7 * k} ${x} ${y + 7 * k}S${x + 9.5 * k} ${y + 12 * k} ${x + 9 * k} ${y + 22 * k}Z" fill="${G(robe, u)}"/>` +
    `<path d="M${x - 3.4 * k} ${y + 7.4 * k}L${x} ${y + 12 * k}L${x + 3.4 * k} ${y + 7.4 * k}Z" fill="#f4f1ea"/>` +
    `<rect x="${x - 2 * k}" y="${y + 4 * k}" width="${4 * k}" height="${4 * k}" fill="#e2b48e"/>` +
    `<circle cx="${x}" cy="${y}" r="${5 * k}" fill="#f1c7a2"/><path d="M${x - 5.2 * k} ${y - .4 * k}C${x - 5 * k} ${y - 6 * k} ${x + 5 * k} ${y - 6.6 * k} ${x + 5.2 * k} ${y - .2 * k}C${x + 3 * k} ${y - 3 * k} ${x - 2 * k} ${y - 3.4 * k} ${x - 5.2 * k} ${y - .4 * k}Z" fill="#3a2717"/>` +
    `<ellipse cx="${x}" cy="${y + 2.4 * k}" rx="${1.2 * k}" ry="${.9 * k}" fill="#8a3b2e"/>` +
    `<rect x="${x - 5 * k}" y="${y + 13 * k}" width="${10 * k}" height="${6.5 * k}" rx="${.6 * k}" fill="#111" transform="rotate(-6 ${x} ${y + 16 * k})"/>`;

  const D = {
    violin: u => bowed(u, { cx: 32, nt: 8, y0: 23, y1: 53, w: 19, rot: 38 }),
    viola: u => bowed(u, { cx: 32, nt: 4, y0: 20, y1: 57, w: 23, rot: 38 }),
    cello: u => bowed(u, { cx: 32, nt: 3, y0: 17, y1: 53, w: 27, pin: 9, sr: 2.3 }),
    bass: u => bowed(u, { cx: 32, nt: 2.5, y0: 15, y1: 55, w: 33, ub: .3, lb: .5, wa: .3, pin: 7, sr: 2.4 }),
    harp: u => {
      let s = `<path d="M50 9L55 13L19 58L13 55Z" fill="${G("wd", u)}" stroke="#3b1705" stroke-width=".5"/>`;
      for (let x = 18.5; x <= 49; x += 3.4) { const top = 15.5 - Math.sin((x - 14) / 38 * Math.PI) * 5.5, bot = 12 + (53 - x) * (44 / 37); s += `<path d="M${x.toFixed(1)} ${top.toFixed(1)}V${bot.toFixed(1)}" stroke="${Math.round((x - 18.5) / 3.4) % 3 === 0 ? "#d23a3a" : "#f3f0e6"}" stroke-width=".6"/>`; }
      s += `<path d="M13 15C22 4 34 16 52 8L54 12C36 21 22 10 16 19Z" fill="${G("au", u)}" stroke="#6e4a0c" stroke-width=".4"/>`;
      s += `<rect x="10.5" y="13" width="5.5" height="45" rx="2.4" fill="${G("au", u)}" stroke="#6e4a0c" stroke-width=".4"/><circle cx="13.2" cy="12" r="3.2" fill="${G("au", u)}"/>`;
      return s + `<rect x="8" y="55" width="17" height="5" rx="2" fill="${G("wk", u)}"/>`;
    },
    flute: u => `<g transform="rotate(-30 32 32)"><rect x="3" y="29" width="58" height="5.4" rx="2.7" fill="${G("ag", u)}" stroke="#5a6068" stroke-width=".35"/><rect x="3" y="28.6" width="5" height="6.2" rx="2" fill="${G("ag", u)}" stroke="#5a6068" stroke-width=".35"/>` +
      `<ellipse cx="14" cy="29.6" rx="3" ry="1.6" fill="${G("ag", u)}" stroke="#5a6068" stroke-width=".35"/><ellipse cx="14" cy="29.6" rx="1.3" ry=".7" fill="#22262c"/><path d="M24 28.2H56" stroke="#8d939b" stroke-width=".6"/>` +
      [26, 30.5, 35, 39.5, 44, 48.5, 53].map(x => `<circle cx="${x}" cy="31.7" r="1.9" fill="${G("ag", u)}" stroke="#4d535b" stroke-width=".45"/><circle cx="${x}" cy="31.7" r=".7" fill="#7c828a"/>`).join("") +
      [21, 57.5].map(x => `<rect x="${x}" y="28.7" width="1.4" height="6" fill="#9aa0a8"/>`).join("") + `<path d="M4 30h56" stroke="#fff" stroke-width=".7" opacity=".7"/></g>`,
    clarinet: u => `<path d="M29.8 3h4.4l1.4 9h-7.2z" fill="${G("bk", u)}"/><rect x="28.4" y="8" width="7.2" height="2.2" rx=".6" fill="${G("agh", u)}"/>` +
      `<rect x="27.6" y="12" width="8.8" height="6" rx="1.4" fill="${G("bk", u)}"/><rect x="28.6" y="18" width="6.8" height="31" fill="${G("bk", u)}"/>` +
      `<path d="M28.6 48.5h6.8l6.4 12.5h-19.6z" fill="${G("bk", u)}"/><ellipse cx="32" cy="61" rx="9.8" ry="1.3" fill="#1c1c1f"/>` +
      [17.6, 33, 48].map(y => `<rect x="28.1" y="${y}" width="7.8" height="1.5" rx=".5" fill="${G("agh", u)}"/>`).join("") +
      [22, 26, 30, 37, 41, 45].map(y => `<circle cx="32" cy="${y}" r="1.25" fill="${G("ag", u)}" stroke="#555" stroke-width=".3"/>`).join("") +
      `<path d="M35.3 21v24M28.7 24v20" stroke="#b9bec6" stroke-width=".6"/>` + [23, 29, 39, 44].map(y => `<rect x="35" y="${y}" width="3.2" height="1.4" rx=".6" fill="${G("agh", u)}"/>`).join(""),
    bassoon: u => `<path d="M31 16C24 15 19 18 16 27" stroke="#c9ced6" stroke-width="1.5" fill="none"/><path d="M16.2 26.4l-1.6 3.6" stroke="#b8925a" stroke-width="2.4" stroke-linecap="round"/>` +
      `<rect x="35.5" y="20" width="6.5" height="38" rx="2.6" fill="${G("mp", u)}"/><rect x="28.5" y="4" width="7.5" height="54" rx="2.6" fill="${G("mp", u)}"/>` +
      `<rect x="27.5" y="53" width="15.5" height="8" rx="3.6" fill="${G("mp", u)}"/><rect x="28" y="3" width="8.5" height="3" rx="1" fill="#efe6d2"/>` +
      [22, 34, 46].map(y => `<rect x="28.2" y="${y}" width="8.1" height="1.3" fill="${G("agh", u)}"/>`).join("") +
      [26, 30, 38, 42].map(y => `<circle cx="32.2" cy="${y}" r="1.1" fill="#2a0d05" stroke="#c9ced6" stroke-width=".45"/>`).join("") + `<path d="M36 28v14M39 26v20" stroke="#d4d8de" stroke-width=".6"/>`,
    trumpet: u => {
      const tube = d => `<path d="${d}" stroke="#b5841f" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#ffe9a0" stroke-width=".8" fill="none" opacity=".9"/>`;
      return `<rect x="2.5" y="29" width="6" height="3.2" rx="1.2" fill="${G("ag", u)}"/>` + tube("M8 30.6H42") + tube("M15 31V42Q15 45 18 45H39Q42 45 42 42V31") +
        [21, 27, 33].map(x => `<rect x="${x - 2.4}" y="21" width="4.8" height="24" rx="1.2" fill="${G("au", u)}" stroke="#7a5410" stroke-width=".4"/><rect x="${x - 3}" y="18.5" width="6" height="3" rx="1" fill="${G("ag", u)}"/><circle cx="${x}" cy="16" r="2.3" fill="#f5eedb" stroke="#a9a08a" stroke-width=".4"/>`).join("") +
        `<path d="M41 28L60 17Q63 30.6 60 44L41 33Z" fill="${G("au", u)}" stroke="#7a5410" stroke-width=".4"/><ellipse cx="60" cy="30.5" rx="2.4" ry="13.4" fill="#f7d878" stroke="#8a6114" stroke-width=".5"/><ellipse cx="60.4" cy="30.5" rx="1.3" ry="10.5" fill="#6e4a0c" opacity=".7"/>`;
    },
    horn: u => `<circle cx="26" cy="30" r="15" fill="none" stroke="#b5841f" stroke-width="3.6"/><circle cx="26" cy="30" r="15" fill="none" stroke="#ffe9a0" stroke-width=".8" opacity=".8"/>` +
      `<circle cx="26" cy="30" r="10" fill="none" stroke="#b5841f" stroke-width="2.6"/><circle cx="26" cy="30" r="10" fill="none" stroke="#ffe9a0" stroke-width=".6" opacity=".8"/>` +
      `<path d="M37 39C45 43 50 49 53 58L62 51C53 47 46 42 41 35Z" fill="${G("au", u)}" stroke="#7a5410" stroke-width=".4"/><ellipse cx="57.5" cy="54.5" rx="5.8" ry="2.2" transform="rotate(-38 57.5 54.5)" fill="#f7d878" stroke="#8a6114" stroke-width=".5"/>` +
      [[20, 17], [26, 15], [32, 17]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.1" fill="${G("ag", u)}" stroke="#5a6068" stroke-width=".4"/>`).join("") +
      `<path d="M11 30L3 27" stroke="#c9ced6" stroke-width="2" stroke-linecap="round"/>`,
    trombone: u => {
      const tube = (d, w) => `<path d="${d}" stroke="#b5841f" stroke-width="${w || 2.6}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#ffe9a0" stroke-width=".7" fill="none" opacity=".9"/>`;
      return tube("M8 33H44") + tube("M8 40H44") + tube("M8 33Q3 36.5 8 40") + tube("M22 24H44Q49 24 49 28.5Q49 33 44 33") +
        `<rect x="40" y="31.5" width="2.6" height="10" rx=".8" fill="${G("ag", u)}"/><rect x="24" y="22.6" width="2.4" height="12" rx=".8" fill="${G("ag", u)}"/><rect x="45" y="36.6" width="5" height="2.6" rx="1" fill="${G("ag", u)}"/>` +
        `<path d="M22 22L4 13Q1 24 4 35L22 26Z" fill="${G("au", u)}" stroke="#7a5410" stroke-width=".4" transform="translate(0 0)"/><ellipse cx="4" cy="24" rx="2.3" ry="11.4" fill="#f7d878" stroke="#8a6114" stroke-width=".5"/>`;
    },
    drums: u => `<path d="M52 18V60M47 60h10" stroke="#8e949c" stroke-width="1.2"/><ellipse cx="52" cy="16" rx="11" ry="2.6" transform="rotate(-12 52 16)" fill="${G("au", u)}" stroke="#7a5410" stroke-width=".4"/>` +
      `<rect x="23" y="17" width="15" height="9" rx="1" fill="${G("rd", u)}"/><ellipse cx="30.5" cy="17" rx="7.5" ry="2.4" fill="#f4f1ea" stroke="#9aa0a8" stroke-width=".5"/>` +
      `<circle cx="31" cy="44" r="15" fill="${G("rd", u)}"/><circle cx="31" cy="44" r="12.6" fill="#f4f1ea" stroke="${G("ag", u)}" stroke-width="1.4"/><circle cx="31" cy="44" r="5" fill="none" stroke="#b3202a" stroke-width="1.3"/><text x="31" y="45.8" font-size="4.5" text-anchor="middle" font-weight="700" fill="#b3202a" font-family="Segoe UI,sans-serif">MS</text>` +
      `<rect x="2" y="33" width="15" height="7" rx="1" fill="${G("agh", u)}"/><ellipse cx="9.5" cy="33" rx="7.5" ry="2.4" fill="#f4f1ea" stroke="#9aa0a8" stroke-width=".5"/><path d="M4 40L2 58M15 40L17 58" stroke="#8e949c" stroke-width="1"/>` +
      `<path d="M8 22L16 31M14 20L18 30" stroke="#c8935a" stroke-width="1.4" stroke-linecap="round"/>`,
    timpani: u => `<path d="M13 46L9 61M51 46L55 61M32 52V61" stroke="#9aa0a8" stroke-width="2" stroke-linecap="round"/>` +
      `<path d="M8 29H56C55 45 45 53 32 53S9 45 8 29Z" fill="${G("cu", u)}" stroke="#5e260b" stroke-width=".5"/>` +
      `<ellipse cx="32" cy="29" rx="24.6" ry="5.4" fill="${G("ag", u)}"/><ellipse cx="32" cy="28.7" rx="22.5" ry="4.2" fill="#f3ede0"/>` +
      [12, 22, 32, 42, 52].map(x => `<rect x="${x - .8}" y="31" width="1.6" height="7" rx=".6" fill="${G("agh", u)}"/>`).join("") +
      `<path d="M16 6L28 25M48 6L36 25" stroke="#8b5a2b" stroke-width="1.5" stroke-linecap="round"/><circle cx="15" cy="5" r="3.2" fill="#efe8d6" stroke="#b9ad92" stroke-width=".5"/><circle cx="49" cy="5" r="3.2" fill="#efe8d6" stroke="#b9ad92" stroke-width=".5"/>`,
    piano: u => `<path d="M10 33L44 6L50 21Z" fill="#202024" stroke="#4a4a50" stroke-width=".4"/><path d="M34 22L45 14" stroke="#777" stroke-width=".8"/>` +
      `<path d="M4 34H40C52 34 60 30 60 23C60 18 55 16 50 19C44 22.5 40 21 34 21H4Z" fill="${G("bk", u)}" stroke="#4a4a50" stroke-width=".4"/>` +
      `<rect x="4" y="34" width="36" height="7" fill="#161618"/><rect x="5" y="34.6" width="34" height="5" fill="#fbfaf6"/>` +
      Array.from({ length: 13 }, (_, i) => `<path d="M${(5 + (i + 1) * 34 / 14).toFixed(2)} 34.6v5" stroke="#9a9a9a" stroke-width=".3"/>`).join("") +
      [1, 2, 4, 5, 6, 8, 9, 11, 12, 13].map(i => `<rect x="${(5 + i * 34 / 14 - .8).toFixed(2)}" y="34.6" width="1.6" height="3" fill="#111"/>`).join("") +
      `<rect x="6" y="41" width="3" height="18" rx="1" fill="#1b1b1e"/><rect x="35" y="41" width="3" height="18" rx="1" fill="#1b1b1e"/><rect x="52" y="27" width="3" height="28" rx="1" fill="#1b1b1e"/><path d="M8 25H32" stroke="#fff" stroke-width=".8" opacity=".25"/>`,
    organ: u => `<rect x="3" y="8" width="58" height="40" rx="3" fill="${G("wk", u)}" opacity=".9"/>` +
      [[8, 28], [14, 22], [20, 16], [26, 11], [32, 7], [38, 11], [44, 16], [50, 22], [56, 28]].map(([x, y]) => `<rect x="${x - 2.4}" y="${y}" width="4.8" height="${44 - y}" fill="${G("agh", u)}"/><path d="M${x - 1.6} ${y + 7}h3.2l-1.6 2.4z" fill="#2a2d33"/>`).join("") +
      `<rect x="2" y="44" width="60" height="16" rx="2" fill="${G("wk", u)}"/><rect x="10" y="48" width="44" height="4" fill="#fbfaf6"/>` + [14, 18, 26, 30, 34, 42, 46].map(x => `<rect x="${x}" y="48" width="1.6" height="2.4" fill="#111"/>`).join(""),
    choir: u => person(u, 13, 22, .95, "rd") + person(u, 51, 22, .95, "rd") + person(u, 32, 17, 1.15, "rb"),
    solo: u => `<path d="M32 40V57M22 60h20" stroke="#8e949c" stroke-width="1.8" stroke-linecap="round"/><path d="M27 26L37 26L34.4 48L29.6 48Z" fill="${G("bk", u)}"/>` +
      `<rect x="26.6" y="24" width="10.8" height="3.4" rx="1" fill="${G("agh", u)}"/><circle cx="32" cy="15" r="10" fill="${G("ag", u)}" stroke="#5a6068" stroke-width=".5"/>` +
      [-6, -3, 0, 3, 6].map(d => `<path d="M${32 + d} ${15 - Math.sqrt(100 - d * d) + .6}V${15 + Math.sqrt(100 - d * d) - .6}" stroke="#7d838b" stroke-width=".35"/><path d="M${32 - Math.sqrt(100 - d * d) + .6} ${15 + d}H${32 + Math.sqrt(100 - d * d) - .6}" stroke="#7d838b" stroke-width=".35"/>`).join("") +
      `<ellipse cx="28.5" cy="11" rx="3.4" ry="2.4" fill="#fff" opacity=".55"/>`,
  };
  const gTube = (d, w) => `<path d="${d}" stroke="#b5841f" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="#ffe9a0" stroke-width="${w * .25}" fill="none" opacity=".85" stroke-linecap="round"/>`;
  Object.assign(D, {
    oboe: u => `<path d="M31.2 2h1.6l.6 6h-2.8z" fill="#c9a66b"/><rect x="30.6" y="8" width="2.8" height="4" fill="${G("agh", u)}"/>` +
      `<path d="M30.4 12h3.2l1 40h-5.2z" fill="${G("bk", u)}"/><path d="M29.4 52h5.2l2.6 8h-10.4z" fill="${G("bk", u)}"/><ellipse cx="32" cy="60" rx="5.2" ry="1" fill="#1c1c1f"/>` +
      [20, 36, 51].map(y => `<rect x="29.9" y="${y}" width="4.2" height="1.2" fill="${G("agh", u)}"/>`).join("") +
      [16, 24, 28, 32, 40, 44, 48].map(y => `<circle cx="32" cy="${y}" r=".95" fill="${G("ag", u)}" stroke="#555" stroke-width=".25"/>`).join("") + `<path d="M34 15v34M30 22v24" stroke="#c4c9d0" stroke-width=".5"/>`,
    sax: u => gTube("M24 6Q19 9 22 15L24 17", 3) + `<path d="M22 4.5l-4 1.4.6 1.8 4-1z" fill="#111"/>` +
      `<path d="M21.5 16L28.5 15L33 44Q34 52 40 52Q45 52 45 46L44 40L49 39L51 47Q51 60 39 60Q28 60 26 47Z" fill="${G("au", u)}" stroke="#7a5410" stroke-width=".5"/>` +
      `<path d="M42 41L52 22Q58 25 56 33L47 44Z" fill="${G("au", u)}" stroke="#7a5410" stroke-width=".5"/><ellipse cx="54" cy="27.5" rx="2.6" ry="5.6" transform="rotate(28 54 27.5)" fill="#f7d878" stroke="#8a6114" stroke-width=".5"/>` +
      [22, 26.5, 31, 35.5, 40].map((y, i) => `<circle cx="${27.2 + i * .9}" cy="${y}" r="1.8" fill="#f5eedb" stroke="#8a6114" stroke-width=".4"/>`).join(""),
    tuba: u => `<path d="M14 6H50L44 15H40V42Q40 56 27 56Q15 56 15 45V37H22V45Q22 50 27 50Q33 50 33 42V15H20Z" fill="${G("au", u)}" stroke="#7a5410" stroke-width=".5"/>` +
      `<ellipse cx="32" cy="6" rx="18" ry="3" fill="#f7d878" stroke="#8a6114" stroke-width=".5"/><ellipse cx="32" cy="6" rx="14" ry="1.8" fill="#6e4a0c" opacity=".7"/>` +
      gTube("M40 30H50Q54 30 54 34V44Q54 48 50 48H41", 3) + [44, 48.5].map(x => `<rect x="${x - 1.8}" y="22" width="3.6" height="16" rx="1" fill="${G("ag", u)}"/>`).join("") + `<rect x="8" y="33" width="9" height="3" rx="1.2" fill="${G("ag", u)}"/>`,
    guitar: u => `<g transform="rotate(-32 32 32)"><rect x="29" y="1" width="6" height="9" rx="1.5" fill="${G("wk", u)}"/>` + [3, 5.6, 8.2].map(y => `<circle cx="27.6" cy="${y}" r="1" fill="${G("ag", u)}"/><circle cx="36.4" cy="${y}" r="1" fill="${G("ag", u)}"/>`).join("") +
      `<path d="M30.2 10h3.6l.4 22h-4.4z" fill="${G("wk", u)}"/><path d="${bodyPath(32, 28, 62, 26, .36, .5, .32)}" fill="#e8b46a" stroke="#5a2a0e" stroke-width="1.1"/>` +
      `<path d="M30.4 10h3.2l.4 26h-4z" fill="#2a1a10"/><circle cx="32" cy="40" r="4.4" fill="#120802" stroke="#5a2a0e" stroke-width=".8"/>` +
      `<rect x="27.5" y="51" width="9" height="2.2" rx=".6" fill="#2a1a10"/>` + [-1.4, -.85, -.28, .28, .85, 1.4].map(d => `<path d="M${32 + d * .9} 10L${32 + d * 1.6} 52" stroke="#eee" stroke-width=".25"/>`).join("") + `<ellipse cx="26" cy="35" rx="2.4" ry="3.6" fill="#fff" opacity=".25"/></g>`,
    bassgtr: u => `<g transform="rotate(-32 32 32)"><path d="M29.6 0h4.8l.6 8h-6z" fill="#1d1d20"/>` + [1.6, 5].map(y => `<rect x="25.4" y="${y}" width="3.2" height="1.6" rx=".6" fill="${G("ag", u)}"/><rect x="35.4" y="${y}" width="3.2" height="1.6" rx=".6" fill="${G("ag", u)}"/>`).join("") +
      `<path d="M30.4 8h3.2l.4 34h-4z" fill="#3a2414"/>` +
      `<path d="M22 38Q21 30 27 31Q30 34 32 34Q35 34 38 28Q44 26 43 36Q46 46 44 54Q40 63 32 62Q22 62 20 54Q19 46 22 38Z" fill="${G("rd", u)}" stroke="#3e0408" stroke-width=".7"/>` +
      `<path d="M24 40Q23 35 28 36L36 36Q40 33 41 37Q40 45 36 47L27 48Q24 45 24 40Z" fill="#f2f0ea" opacity=".9"/><rect x="27" y="43" width="10" height="2.2" rx=".6" fill="#1b1b1b"/><rect x="27" y="52" width="10" height="2.6" rx=".6" fill="${G("ag", u)}"/>` +
      [-1, -.33, .33, 1].map(d => `<path d="M${32 + d * .9} 8L${32 + d * 1.5} 53" stroke="#ddd" stroke-width=".32"/>`).join("") + `</g>`,
    accordion: u => `<rect x="4" y="14" width="16" height="38" rx="2.5" fill="${G("rd", u)}" stroke="#3e0408" stroke-width=".5"/>` +
      Array.from({ length: 7 }, (_, i) => `<path d="M${21 + i * 3.2} 14l1.6 2-1.6 2 1.6 2-1.6 2 1.6 2-1.6 2 1.6 2-1.6 2 1.6 2-1.6 2 1.6 2-1.6 2 1.6 2-1.6 2 1.6 2-1.6 2 1.6 2-1.6 2" fill="none" stroke="${i % 2 ? "#1b1b1e" : "#7d0f18"}" stroke-width="3.2"/>`).join("") +
      `<rect x="43" y="14" width="17" height="38" rx="2.5" fill="${G("rd", u)}" stroke="#3e0408" stroke-width=".5"/><rect x="45.5" y="16" width="7" height="34" fill="#fbfaf6"/>` +
      Array.from({ length: 8 }, (_, i) => `<rect x="45.5" y="${17.2 + i * 4.1}" width="4.6" height="2" fill="#111"/><path d="M45.5 ${19.8 + i * 4.1}h7" stroke="#bbb" stroke-width=".3"/>`).join("") +
      Array.from({ length: 12 }, (_, i) => `<circle cx="${9 + (i % 3) * 3.5}" cy="${20 + Math.floor(i / 3) * 7}" r="1.3" fill="#f4f1ea"/>`).join("") + `<rect x="4" y="52" width="56" height="2" fill="${G("ag", u)}"/>`,
    mandolin: u => `<g transform="rotate(-35 32 32)"><rect x="29.4" y="1" width="5.2" height="9" rx="1.5" fill="${G("wk", u)}"/>` + [3, 5.4, 7.8].map(y => `<circle cx="28" cy="${y}" r=".9" fill="${G("ag", u)}"/><circle cx="36" cy="${y}" r=".9" fill="${G("ag", u)}"/>`).join("") +
      `<path d="M30.4 10h3.2l.4 22h-4z" fill="#2a1a10"/><path d="M32 30C42 30 47 40 46 49C45 58 39 62 32 62S19 58 18 49C17 40 22 30 32 30Z" fill="${G("wd", u)}" stroke="#3b1705" stroke-width=".7"/>` +
      `<ellipse cx="32" cy="42" rx="4" ry="3.4" fill="#120802"/><rect x="28" y="52" width="8" height="1.8" fill="#eeddc0"/>` + [-1.2, -.4, .4, 1.2].map(d => `<path d="M${32 + d} 10L${32 + d * 1.6} 57" stroke="#eee" stroke-width=".25"/>`).join("") + `</g>`,
    xylo: u => `<path d="M6 50L58 40M6 30L58 26" stroke="#555" stroke-width="1.4"/>` +
      Array.from({ length: 9 }, (_, i) => { const x = 7 + i * 5.8, top = 22 - i * .2 + i * 0, h = 34 - i * 2.4; return `<rect x="${x}" y="${top + i * 1.2}" width="4.6" height="${h}" rx="1" fill="${G("wd", u)}" stroke="#3b1705" stroke-width=".4"/><circle cx="${x + 2.3}" cy="${top + i * 1.2 + 3}" r=".6" fill="#1a1a1a"/>`; }).join("") +
      `<path d="M40 4L30 20M54 6L40 20" stroke="#8b5a2b" stroke-width="1.4" stroke-linecap="round"/><circle cx="41" cy="3.6" r="2.6" fill="#e04a5a"/><circle cx="55" cy="5.6" r="2.6" fill="#e04a5a"/>`,
    synth: u => `<path d="M2 30L62 30L60 46L4 46Z" fill="${G("bk", u)}" stroke="#444" stroke-width=".4"/><rect x="6" y="32" width="12" height="5" rx=".8" fill="#4fd0dd" opacity=".85"/>` +
      [24, 30, 36, 42, 48, 54].map(x => `<circle cx="${x}" cy="34.5" r="1.6" fill="${G("ag", u)}"/>`).join("") +
      `<rect x="5" y="38.5" width="54" height="6.5" fill="#fbfaf6"/>` + Array.from({ length: 17 }, (_, i) => `<path d="M${(5 + (i + 1) * 54 / 18).toFixed(2)} 38.5v6.5" stroke="#999" stroke-width=".3"/>`).join("") +
      [1, 2, 4, 5, 6, 8, 9, 11, 12, 13, 15, 16].map(i => `<rect x="${(5 + i * 54 / 18 - .9).toFixed(2)}" y="38.5" width="1.8" height="3.8" fill="#111"/>`).join("") + `<path d="M12 46L8 60M52 46L56 60M8 60h-3M56 60h3" stroke="#8e949c" stroke-width="1.6"/>`,
    voiceF: u => person(u, 32, 18, 1.45, "rd"),
    cym: u => `<path d="M32 3v8M24 6l3.5 6.5M40 6l-3.5 6.5" stroke="#f2c650" stroke-width="2" stroke-linecap="round"/>` +
      `<ellipse cx="18" cy="34" rx="15.5" ry="4.8" transform="rotate(-38 18 34)" fill="${G("au", u)}" stroke="#7a5410" stroke-width=".5"/><ellipse cx="18" cy="34" rx="3.2" ry="1.7" transform="rotate(-38 18 34)" fill="#b8821e"/>` +
      `<ellipse cx="46" cy="34" rx="15.5" ry="4.8" transform="rotate(38 46 34)" fill="${G("au", u)}" stroke="#7a5410" stroke-width=".5"/><ellipse cx="46" cy="34" rx="3.2" ry="1.7" transform="rotate(38 46 34)" fill="#b8821e"/>` +
      `<path d="M15 38l-4 7M49 38l4 7" stroke="#5a2a0a" stroke-width="2.6" stroke-linecap="round"/><path d="M14 26q4-5 8-4M50 26q-4-5-8-4" stroke="#fff" stroke-width=".8" fill="none" opacity=".7"/>`,
    bdrum: u => `<path d="M18 54L12 62M46 54L52 62" stroke="#8e949c" stroke-width="2" stroke-linecap="round"/><circle cx="31" cy="35" r="23" fill="${G("rd", u)}"/>` +
      `<circle cx="31" cy="35" r="19.4" fill="#f4f1ea" stroke="${G("ag", u)}" stroke-width="1.6"/>` +
      Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5; return `<circle cx="${(31 + 21.3 * Math.cos(a)).toFixed(1)}" cy="${(35 + 21.3 * Math.sin(a)).toFixed(1)}" r="1.1" fill="${G("agh", u)}"/>`; }).join("") +
      `<path d="M59 5L45 22" stroke="#8b5a2b" stroke-width="1.8" stroke-linecap="round"/><circle cx="58.5" cy="5.5" r="4.6" fill="#efe8d6" stroke="#b9ad92" stroke-width=".6"/>`,
    snare: u => `<path d="M16 46L10 61M48 46L54 61M32 48V61" stroke="#8e949c" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path d="M10 30V44C10 47 20 50 32 50S54 47 54 44V30Z" fill="${G("agh", u)}" stroke="#666" stroke-width=".4"/>` +
      [14, 22, 32, 42, 50].map(x => `<path d="M${x} 33V47" stroke="#555" stroke-width=".9"/>`).join("") +
      `<ellipse cx="32" cy="30" rx="22" ry="5.6" fill="#f4f1ea" stroke="#9aa0a8" stroke-width=".7"/><path d="M14 5L34 27M50 5L30 27" stroke="#c8935a" stroke-width="2" stroke-linecap="round"/>`,
    tri: u => `<path d="M32 3v8" stroke="#555" stroke-width="1"/><path d="M29 14L9 52H55L35.5 16" fill="none" stroke="${G("agh", u)}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/>` +
      `<path d="M40 36L61 22" stroke="${G("agh", u)}" stroke-width="2" stroke-linecap="round"/><path d="M50 52q4 3 8 0M8 52q-3 3-6 0" stroke="#f2c650" stroke-width="1.2" fill="none"/>`,
    gong: u => `<path d="M6 61V7H58V61" stroke="#6b3a17" stroke-width="3" fill="none" stroke-linejoin="round"/><path d="M23 7L26 13M41 7L38 13" stroke="#333" stroke-width=".9"/>` +
      `<circle cx="32" cy="34" r="21" fill="${G("cu", u)}" stroke="#5e260b" stroke-width=".8"/><circle cx="32" cy="34" r="15" fill="none" stroke="#8a3e12" stroke-width=".6" opacity=".7"/><circle cx="32" cy="34" r="6" fill="#e39a5e" opacity=".8"/>` +
      `<path d="M58 58L47 46" stroke="#8b5a2b" stroke-width="1.8" stroke-linecap="round"/><circle cx="46" cy="45" r="3.8" fill="#efe8d6" stroke="#b9ad92" stroke-width=".5"/>`,
    glock: u => `<rect x="3" y="18" width="58" height="40" rx="3" fill="${G("bk", u)}"/>` +
      Array.from({ length: 8 }, (_, i) => { const x = 6 + i * 6.8, h = 34 - i * 2.6, y = 21 + i * 1.3; return `<rect x="${x}" y="${y}" width="5.2" height="${h}" rx=".8" fill="${G("ag", u)}" stroke="#6a7079" stroke-width=".4"/><circle cx="${x + 2.6}" cy="${y + 2.6}" r=".6" fill="#333"/>`; }).join("") +
      `<path d="M30 3L22 18M50 4L40 18" stroke="#8b5a2b" stroke-width="1.4" stroke-linecap="round"/><circle cx="30.5" cy="3.2" r="2.6" fill="#e9c24a"/><circle cx="50.5" cy="4" r="2.6" fill="#e9c24a"/>`,
    chimes: u => `<path d="M4 6H60M8 6V62M56 6V62" stroke="#6b3a17" stroke-width="2.4" stroke-linecap="round"/>` +
      [16, 24, 32, 40, 48].map((x, i) => `<path d="M${x} 6V10" stroke="#333" stroke-width=".8"/><rect x="${x - 2.4}" y="10" width="4.8" height="${44 - i * 5}" rx="1.6" fill="${G("au", u)}" stroke="#7a5410" stroke-width=".4"/>`).join("") +
      `<path d="M62 30L50 40" stroke="#8b5a2b" stroke-width="1.8" stroke-linecap="round"/><rect x="58" y="26" width="6" height="5" rx="1.5" transform="rotate(-40 61 28)" fill="#efe8d6"/>`,
    cond: u => `<path d="M44 34L52 22" stroke="#1d1d22" stroke-width="5" stroke-linecap="round"/><path d="M52 22L62 4" stroke="#f7f7f7" stroke-width="1.6" stroke-linecap="round"/>` + person(u, 28, 16, 1.45, "bk"),
    voiceM: u => person(u, 32, 18, 1.45, "rb"),
  });
  const MAP = { cym: ["cym"], bd: ["bdrum"], sd: ["snare"], tri: ["tri"], gong: ["gong"], glock: ["glock"], chimes: ["chimes"], picc: ["flute", "P"], eh: ["oboe", "EH"], bcl: ["clarinet", "B"], cbsn: ["bassoon", "C"], cel: ["piano", "Cel"], vib: ["xylo", "V"], cond: ["cond"], sop: ["voiceF", "S"], alt: ["voiceF", "A"], ten: ["voiceM", "T"], bas: ["voiceM", "B"], ob: ["oboe"], sax: ["sax"], tuba: ["tuba"], gtr: ["guitar"], bgtr: ["bassgtr"], acc: ["accordion"], mand: ["mandolin"], xyl: ["xylo"], syn: ["synth"], vn1: ["violin", "I"], vn2: ["violin", "II"], vla: ["viola"], vc: ["cello"], cb: ["bass"], harp: ["harp"], fl: ["flute"], ww: ["clarinet"], bsn: ["bassoon"], tp: ["trumpet"], hn: ["horn"], tbn: ["trombone"], perc: ["drums"], timp: ["timpani"], pno: ["piano"], org: ["organ"], choir: ["choir"], solo: ["solo"] };
  function inst(id, size) {
    const d = MAP[id]; if (!d) return "";
    const u = "i" + (++N);
    const badge = d[1] ? `<g><rect x="${64 - 7 - d[1].length * 5}" y="1" width="${6 + d[1].length * 5}" height="13" rx="6.5" fill="#111" opacity=".85"/><text x="${64 - 4 - d[1].length * 2.5}" y="11.2" font-size="10" font-weight="800" fill="#fff" text-anchor="middle" font-family="Segoe UI,system-ui,sans-serif">${d[1]}</text></g>` : "";
    return `<svg class="ic inst real" width="${size || 56}" height="${size || 56}" viewBox="0 0 64 64" aria-hidden="true">${defs(u)}${D[d[0]](u)}${badge}</svg>`;
  }
  root.Icons = Object.assign(root.Icons || {}, { inst, INST: MAP });
})(typeof self !== "undefined" ? self : this);
