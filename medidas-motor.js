// Fábrica 3D · Taller de Medidas (10mo EGB · II trimestre) · generadores, figuras SVG y corrección
(function () {
  if (window.MED) return;
  const hs = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = seed => { let a = hs(seed) || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const H = r => ({ int: (a, b) => a + Math.floor(r() * (b - a + 1)), pick: a => a[Math.floor(r() * a.length)], mez: a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; } });
  const f1 = n => (Math.round(n * 100) / 100).toString().replace('.', ',');
  const r1 = n => Math.round(n * 10) / 10;
  const num = v => { const x = parseFloat(String(v == null ? '' : v).replace(',', '.').replace(/[^\d.\-]/g, '')); return isNaN(x) ? null : x; };

  const COMP = [
    { n: 'Sensor ultrasónico HC-SR04', w: 45, h: 20, c: '#1d6fb8' }, { n: 'Servomotor SG90', w: 22.5, h: 12.2, c: '#1d4fc4' }, { n: 'LED de 5 mm', w: 5, h: 8.6, c: '#e53935' },
    { n: 'Arduino UNO', w: 68.6, h: 53.3, c: '#0f7b8a' }, { n: 'Sensor PIR HC-SR501', w: 32.2, h: 24.3, c: '#2e7d32' }, { n: 'Sensor infrarrojo FC-51', w: 31, h: 14, c: '#283593' },
    { n: 'Sensor de sonido KY-038', w: 35.4, h: 15.2, c: '#6a1b9a' }, { n: 'Botón pulsador', w: 12, h: 12, c: '#37474f' }];

  // ---------- FIGURAS ----------
  const S = 9, X0 = 46, VBW = 820;
  function calibre(v, o) {
    o = o || {}; const xv = X0 + v * S, p = []; const zoom = o.zoom, ND = o.fine ? 20 : 10, DS = o.fine ? 0.95 : 0.9, VL = ND * DS;
    p.push(`<rect x="${X0 - 40}" y="58" width="${82 * S + 60}" height="44" rx="4" fill="#cfd5dc" stroke="#7b8794"/>`);
    for (let m = 0; m <= 80; m++) { const x = X0 + m * S, L = m % 10 === 0 ? 20 : m % 5 === 0 ? 13 : 8; p.push(`<line x1="${x}" y1="102" x2="${x}" y2="${102 - L}" stroke="#1b2430" stroke-width="${m % 10 ? 1 : 1.6}"/>`); if (m % 10 === 0) p.push(`<text x="${x}" y="74" text-anchor="middle" font-size="13" font-weight="700" fill="#1b2430" font-family="Arial">${m / 10}</text>`); }
    p.push(`<text x="${X0 + 80 * S + 8}" y="74" font-size="11" fill="#475463" font-family="Arial">cm</text>`);
    p.push(`<path d="M${X0 - 40} 58 H${X0} V200 H${X0 - 22} L${X0 - 40} 150 Z" fill="#b9c1ca" stroke="#7b8794"/>`);
    if (o.tubo) { const d = o.tubo.d * S; p.push(`<rect x="${X0 - 16}" y="6" width="${d + 32}" height="44" rx="6" fill="${o.tubo.c || '#8d6e63'}" stroke="#0b1220"/><rect x="${X0}" y="10" width="${d}" height="36" rx="3" fill="#f4f7fb" stroke="#0b1220"/>`); }
    p.push(`<polygon points="${X0},58 ${X0},12 ${X0 + 3},12 ${X0 + 7},58" fill="#b9c1ca" stroke="#7b8794"/>`);
    if (o.piece) p.push(`<rect x="${X0}" y="146" width="${o.piece.w * S}" height="46" rx="3" fill="${o.piece.c}" stroke="#0b1220"/><text x="${X0 + o.piece.w * S / 2}" y="173" text-anchor="middle" font-size="${o.piece.w > 20 ? 12 : 9}" fill="#fff" font-family="Arial" font-weight="700">${o.piece.w > 12 ? o.piece.n.split(' ')[0] : ''}</text>`);
    p.push(`<polygon points="${xv},58 ${xv},12 ${xv - 3},12 ${xv - 7},58" fill="#c3cad2" stroke="#6b7684"/>`);
    p.push(`<g><rect x="${xv - 6}" y="52" width="${VL * S + 30}" height="80" rx="5" fill="${o.drag ? '#e9b949' : '#dfe4e9'}" fill-opacity="0.92" stroke="#6b7684"/>`);
    p.push(`<path d="M${xv} 102 V200 H${xv + 22} L${xv + 40} 150 V132 H${xv - 6} Z" fill="#c3cad2" stroke="#6b7684"/>`);
    const kk = o.fine ? Math.round(((v * 100) % 100) / 5) % 20 : Math.round((v * 10) % 10); for (let i = 0; i <= ND; i++) { const x = xv + i * DS * S, big = o.fine ? i % 4 === 0 : i % 5 === 0, L = big ? 15 : 10, hit = o.mark && i === kk; p.push(`<line x1="${x}" y1="102" x2="${x}" y2="${102 + L}" stroke="${hit ? '#e53935' : '#1b2430'}" stroke-width="${hit ? 2.4 : 1}"/>`); if (big) p.push(`<text x="${x}" y="127" text-anchor="middle" font-size="10" fill="#1b2430" font-family="Arial">${o.fine ? i / 2 : i}</text>`); }
    p.push(`<circle cx="${xv + VL * S + 12}" cy="66" r="6" fill="#8a95a3"/></g>`);
    const vb = zoom ? `${xv - 30} 54 ${VL * S + 70} 80` : `0 ${o.tubo ? 0 : 40} ${VBW} ${o.tubo ? 210 : 170}`;
    return `<svg viewBox="${vb}" style="width:100%;height:auto;display:block;touch-action:none;user-select:none" xmlns="http://www.w3.org/2000/svg">${p.join('')}</svg>`;
  }
  const mmDesdeX = (fx) => (fx * VBW - X0) / S;

  // vóxeles (vistas)
  const iso = (hm, o) => { o = o || {}; const a = 26, ox = 120, oy = 120, q = []; const P = (x, y, z) => [ox + (x - z) * a * 0.87, oy + (x + z) * a * 0.5 - y * a];
    const cubes = []; for (let x = 0; x < 3; x++) for (let z = 0; z < 3; z++) for (let y = 0; y < hm[x][z]; y++) cubes.push([x, y, z]);
    cubes.sort((A, B) => (A[0] + A[2]) - (B[0] + B[2]) || A[1] - B[1]);
    const poly = (pts, f) => `<polygon points="${pts.map(p => p.join(',')).join(' ')}" fill="${f}" stroke="#13202e" stroke-width="1.2" stroke-linejoin="round"/>`;
    cubes.forEach(([x, y, z]) => { q.push(poly([P(x, y + 1, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], '#f4f6f8'), poly([P(x + 1, y, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x + 1, y, z + 1)], '#9fb3c8'), poly([P(x, y, z + 1), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], '#d0dbe6')); });
    const f = P(1.5, 0, 3.6); q.push(`<line x1="${f[0]}" y1="${f[1] + 30}" x2="${f[0]}" y2="${f[1] + 4}" stroke="#e53935" stroke-width="3" marker-end="url(#ar)"/><text x="${f[0]}" y="${f[1] + 46}" text-anchor="middle" font-size="13" font-weight="700" fill="#e53935" font-family="Arial">FRENTE</text>`);
    const r = P(3.6, 0, 1.5); q.push(`<text x="${r[0] + 4}" y="${r[1] + 14}" font-size="11" fill="#5b6b7c" font-family="Arial">lado derecho</text>`);
    return `<svg viewBox="0 0 250 ${o.h || 230}" style="width:100%;max-width:${o.w || 260}px;height:auto;display:block;margin:0 auto" xmlns="http://www.w3.org/2000/svg"><defs><marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#e53935"/></marker></defs>${q.join('')}</svg>`; };
  const VC = { front: '#9fe6f4', right: '#ffe27a', top: '#d2c2ff', other: '#c9d3de' };
  function iso3(hm, yaw, pitch, o) { o = o || {}; const a = 40, Y = yaw * Math.PI / 180, Pp = pitch * Math.PI / 180, cy = Math.cos(Y), sy = Math.sin(Y), cp = Math.cos(Pp), sp = Math.sin(Pp);
    const T = (x, y, z) => { x -= 1.5; z -= 1.5; y -= 1.2; const x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp; return [x1 * a, -y2 * a, z2]; };
    const nz = (nx, ny, nzz) => ny * sp + (-nx * sy + nzz * cy) * cp;
    const fil = (x, y, z) => x >= 0 && x < 3 && z >= 0 && z < 3 && y >= 0 && y < hm[x][z];
    const F = [], q = [];
    for (let x = 0; x < 3; x++) for (let z = 0; z < 3; z++) for (let y = 0; y < hm[x][z]; y++) {
      [[[1, 0, 0], [[x + 1, y, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x + 1, y, z + 1]], VC.right], [[-1, 0, 0], [[x, y, z], [x, y + 1, z], [x, y + 1, z + 1], [x, y, z + 1]], VC.other],
       [[0, 1, 0], [[x, y + 1, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], VC.top], [[0, 0, 1], [[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], VC.front], [[0, 0, -1], [[x, y, z], [x + 1, y, z], [x + 1, y + 1, z], [x, y + 1, z]], VC.other]]
      .forEach(([n, cs, col]) => { if (fil(x + n[0], y + n[1], z + n[2])) return; if (nz(n[0], n[1], n[2]) <= 1e-6) return; const P = cs.map(c => T(c[0], c[1], c[2])); F.push({ d: P.reduce((s, p) => s + p[2], 0) / 4, P, col }); }); }
    F.sort((A, B) => A.d - B.d);
    const pl = (P, f, st) => '<polygon points="' + P.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ') + '" fill="' + f + '" ' + (st || 'stroke="#13202e" stroke-width="1.4" stroke-linejoin="round"') + '/>';
    if (sp > 0.02) { q.push(pl([T(-0.3, 0, -0.3), T(3.3, 0, -0.3), T(3.3, 0, 3.3), T(-0.3, 0, 3.3)], '#e6ecf3', 'stroke="#9aa8b8" stroke-width="1.2"'));
      for (let i = 0; i <= 3; i++) { const A = T(i, 0, 0), Bq = T(i, 0, 3), C = T(0, 0, i), Dq = T(3, 0, i); q.push('<line x1="' + A[0] + '" y1="' + A[1] + '" x2="' + Bq[0] + '" y2="' + Bq[1] + '" stroke="#c3cdd9"/><line x1="' + C[0] + '" y1="' + C[1] + '" x2="' + Dq[0] + '" y2="' + Dq[1] + '" stroke="#c3cdd9"/>'); }
      const fe = [T(-0.3, 0, 3.3), T(3.3, 0, 3.3)], re = [T(3.3, 0, -0.3), T(3.3, 0, 3.3)]; q.push('<line x1="' + fe[0][0] + '" y1="' + fe[0][1] + '" x2="' + fe[1][0] + '" y2="' + fe[1][1] + '" stroke="#11a5c9" stroke-width="4"/><line x1="' + re[0][0] + '" y1="' + re[0][1] + '" x2="' + re[1][0] + '" y2="' + re[1][1] + '" stroke="#d4a300" stroke-width="4"/>'); }
    const lab = (p, t, c, s) => '<text x="' + p[0].toFixed(1) + '" y="' + p[1].toFixed(1) + '" text-anchor="middle" dominant-baseline="middle" font-size="' + (s || 15) + '" font-weight="800" fill="' + c + '" font-family="Arial" stroke="#f4f7fb" stroke-width="4" paint-order="stroke">' + t + '</text>';
    const L = [[T(1.5, -0.35, 4.3), 'FRENTE', '#0a86a8', 15, [0, 0, 1]], [T(4.2, -0.35, 1.5), 'DERECHA', '#a17c00', 15, [1, 0, 0]], [T(1.5, 0, -1), 'atrás', '#8a96a6', 12, [0, 0, -1]], [T(-1, 0, 1.5), 'izquierda', '#8a96a6', 12, [-1, 0, 0]]];
    const fw = L.filter(l => nz(...l[4]) > 0.15), bk = L.filter(l => nz(...l[4]) <= 0.15 && nz(...l[4]) > -0.6);
    bk.forEach(l => q.push(lab(l[0], l[1], l[2], l[3])));
    F.forEach(f => q.push(pl(f.P, f.col)));
    fw.forEach(l => q.push(lab(l[0], l[1], l[2], l[3])));
    return '<svg viewBox="-200 -170 400 360" style="width:100%;height:auto;display:block" xmlns="http://www.w3.org/2000/svg">' + q.join('') + '</svg>'; }
  const vistaDatos = (hm, cual) => { if (cual === 'frontal') return { cols: [0, 1, 2].map(x => Math.max(...hm[x])) }; if (cual === 'lateral') return { cols: [2, 1, 0].map(z => Math.max(hm[0][z], hm[1][z], hm[2][z])) };
    return { top: [0, 1, 2].map(z => [0, 1, 2].map(x => hm[x][z])) }; };
  const vistaKey = (hm, cual) => JSON.stringify(vistaDatos(hm, cual));
  const vista = (hm, cual, o) => { o = o || {}; const c = 30, d = vistaDatos(hm, cual), q = [];
    if (d.cols) { d.cols.forEach((h, i) => { for (let y = 0; y < h; y++) q.push(`<rect x="${10 + i * c}" y="${10 + (3 - y - 1) * c}" width="${c}" height="${c}" fill="${o.col || '#e8eef4'}" stroke="#13202e" stroke-width="1.4"/>`); }); }
    else { const t = d.top; for (let z = 0; z < 3; z++) for (let x = 0; x < 3; x++) if (t[z][x]) q.push(`<rect x="${10 + x * c}" y="${10 + z * c}" width="${c}" height="${c}" fill="${o.col || '#e8eef4'}" stroke="#13202e" stroke-width="${0.6}"/>`);
      for (let z = 0; z < 3; z++) for (let x = 0; x < 3; x++) { if (!t[z][x]) continue; if (x < 2 && t[z][x + 1] && t[z][x + 1] !== t[z][x]) q.push(`<line x1="${10 + (x + 1) * c}" y1="${10 + z * c}" x2="${10 + (x + 1) * c}" y2="${10 + (z + 1) * c}" stroke="#13202e" stroke-width="2"/>`); if (z < 2 && t[z + 1][x] && t[z + 1][x] !== t[z][x]) q.push(`<line x1="${10 + x * c}" y1="${10 + (z + 1) * c}" x2="${10 + (x + 1) * c}" y2="${10 + (z + 1) * c}" stroke="#13202e" stroke-width="2"/>`); }
      for (let z = 0; z < 3; z++) for (let x = 0; x < 3; x++) if (t[z][x]) { if (x === 0 || !t[z][x - 1]) q.push(`<line x1="${10 + x * c}" y1="${10 + z * c}" x2="${10 + x * c}" y2="${10 + (z + 1) * c}" stroke="#13202e" stroke-width="2"/>`); if (x === 2 || !t[z][x + 1]) q.push(`<line x1="${10 + (x + 1) * c}" y1="${10 + z * c}" x2="${10 + (x + 1) * c}" y2="${10 + (z + 1) * c}" stroke="#13202e" stroke-width="2"/>`); if (z === 0 || !t[z - 1][x]) q.push(`<line x1="${10 + x * c}" y1="${10 + z * c}" x2="${10 + (x + 1) * c}" y2="${10 + z * c}" stroke="#13202e" stroke-width="2"/>`); if (z === 2 || !t[z + 1][x]) q.push(`<line x1="${10 + x * c}" y1="${10 + (z + 1) * c}" x2="${10 + (x + 1) * c}" y2="${10 + (z + 1) * c}" stroke="#13202e" stroke-width="2"/>`); } }
    return `<svg viewBox="0 0 110 110" style="width:100%;max-width:${o.w || 120}px;height:auto;display:block;margin:0 auto" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2" width="106" height="106" fill="#fff" stroke="#c9d3de" stroke-dasharray="3 3"/>${q.join('')}</svg>`; };
  const genHM = h => { for (;;) { const hm = [0, 1, 2].map(() => [0, 1, 2].map(() => h.int(0, 3))); let n = 0, c = 0; hm.forEach(r => r.forEach(v => { n += v; if (v) c++; })); if (n >= 6 && n <= 14 && c >= 5 && hm[0].some(v => v) && hm[2].some(v => v)) return hm; } };

  // cotas
  const cota = (x1, y1, x2, y2, txt, vert, col) => { col = col || '#13202e'; const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="1.2" marker-start="url(#c1)" marker-end="url(#c1)"/>` + (vert ? `<text x="${mx - 6}" y="${my}" text-anchor="middle" font-size="12" font-weight="700" fill="${col}" font-family="Arial" transform="rotate(-90 ${mx - 6} ${my})">${txt}</text>` : `<text x="${mx}" y="${my - 5}" text-anchor="middle" font-size="12" font-weight="700" fill="${col}" font-family="Arial">${txt}</text>`); };
  const DEF = `<defs><marker id="c1" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" fill="#13202e"/></marker></defs>`;
  function placa(P, o) { o = o || {}; const W = P.W, Hh = P.H, k = Math.min(260 / W, 150 / Hh), w = W * k, hh = Hh * k, x = 70, y = 40, q = [];
    q.push(`<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="#eef3f8" stroke="#13202e" stroke-width="2"/>`, `<rect x="${x + P.t * k}" y="${y + P.t * k}" width="${P.hw * k}" height="${P.hh * k}" fill="#fff" stroke="#13202e" stroke-width="2"/>`);
    const L = (s, v) => s === '?' ? '?' : f1(v);
    q.push(cota(x, y - 16, x + w, y - 16, 'W = ' + L(P.qW, W)), `<line x1="${x}" y1="${y - 22}" x2="${x}" y2="${y}" stroke="#13202e" stroke-width=".8"/><line x1="${x + w}" y1="${y - 22}" x2="${x + w}" y2="${y}" stroke="#13202e" stroke-width=".8"/>`);
    q.push(cota(x + P.t * k, y + hh + 18, x + P.t * k + P.hw * k, y + hh + 18, L(P.qhw, P.hw)), cota(x, y + hh + 38, x + P.t * k, y + hh + 38, L(P.qt, P.t)));
    q.push(`<line x1="${x}" y1="${y + hh}" x2="${x}" y2="${y + hh + 44}" stroke="#13202e" stroke-width=".8"/><line x1="${x + P.t * k}" y1="${y + hh - P.t * k}" x2="${x + P.t * k}" y2="${y + hh + 44}" stroke="#13202e" stroke-width=".8"/><line x1="${x + P.t * k + P.hw * k}" y1="${y + hh - P.t * k}" x2="${x + P.t * k + P.hw * k}" y2="${y + hh + 24}" stroke="#13202e" stroke-width=".8"/>`);
    q.push(cota(x - 18, y, x - 18, y + hh, 'H = ' + L(P.qH, Hh), true));
    return `<svg viewBox="0 0 400 ${hh + 100}" style="width:100%;max-width:${o.w || 420}px;height:auto;display:block;margin:0 auto" xmlns="http://www.w3.org/2000/svg">${DEF}${q.join('')}<text x="${x + w + 14}" y="${y + 14}" font-size="11" fill="#5b6b7c" font-family="Arial">mm</text></svg>`; }
  function soporte3v(P, o) { o = o || {}; const W = P.hw + 2 * P.t, Hh = P.hh + 2 * P.t, D = P.d, k = Math.min(1.9, 230 / (W + D + 10), 170 / (Hh + D + 10)), q = [], g = 70;
    const fx = 60, fy = 40, sy = fy + Hh * k + g, lx = fx + W * k + g, dash = 'stroke-dasharray="5 3"';
    q.push(`<text x="${fx}" y="${fy - 22}" font-size="11" font-weight="700" fill="#2456b8" font-family="Arial">VISTA FRONTAL</text>`, `<rect x="${fx}" y="${fy}" width="${W * k}" height="${Hh * k}" fill="#eef3f8" stroke="#13202e" stroke-width="2"/>`, `<rect x="${fx + P.t * k}" y="${fy + P.t * k}" width="${P.hw * k}" height="${P.hh * k}" fill="#fff" stroke="#13202e" stroke-width="1.6"/>`);
    q.push(cota(fx, fy - 8, fx + W * k, fy - 8, f1(W)), cota(fx - 12, fy, fx - 12, fy + Hh * k, f1(Hh), true), cota(fx + P.t * k, fy + Hh * k - P.t * k - 6, fx + P.t * k + P.hw * k, fy + Hh * k - P.t * k - 6, f1(P.hw)), cota(fx + P.t * k + P.hw * k + 10, fy + P.t * k, fx + P.t * k + P.hw * k + 10, fy + P.t * k + P.hh * k, f1(P.hh), true));
    q.push(`<text x="${fx}" y="${sy - 22}" font-size="11" font-weight="700" fill="#2456b8" font-family="Arial">VISTA SUPERIOR</text>`, `<rect x="${fx}" y="${sy}" width="${W * k}" height="${D * k}" fill="#eef3f8" stroke="#13202e" stroke-width="2"/>`, `<line x1="${fx + P.t * k}" y1="${sy}" x2="${fx + P.t * k}" y2="${sy + D * k}" stroke="#13202e" ${dash}/><line x1="${fx + (P.t + P.hw) * k}" y1="${sy}" x2="${fx + (P.t + P.hw) * k}" y2="${sy + D * k}" stroke="#13202e" ${dash}/>`, cota(fx - 12, sy, fx - 12, sy + D * k, f1(D), true));
    q.push(`<text x="${lx}" y="${fy - 22}" font-size="11" font-weight="700" fill="#2456b8" font-family="Arial">VISTA LATERAL</text>`, `<rect x="${lx}" y="${fy}" width="${D * k}" height="${Hh * k}" fill="#eef3f8" stroke="#13202e" stroke-width="2"/>`, `<line x1="${lx}" y1="${fy + P.t * k}" x2="${lx + D * k}" y2="${fy + P.t * k}" stroke="#13202e" ${dash}/><line x1="${lx}" y1="${fy + (P.t + P.hh) * k}" x2="${lx + D * k}" y2="${fy + (P.t + P.hh) * k}" stroke="#13202e" ${dash}/>`, cota(lx + D * k + 12, fy + Hh * k - P.t * k, lx + D * k + 12, fy + Hh * k, f1(P.t), true));
    const Wt = Math.max(lx + D * k + 40, fx + W * k + 20), Ht = sy + D * k + 20;
    return `<svg viewBox="0 0 ${Wt} ${Ht}" style="width:100%;max-width:${o.w || 460}px;height:auto;display:block;margin:0 auto" xmlns="http://www.w3.org/2000/svg">${DEF}${q.join('')}<text x="${Wt - 8}" y="${Ht - 6}" text-anchor="end" font-size="10" fill="#5b6b7c" font-family="Arial">Medidas en mm</text></svg>`; }
  function soporteIso(P, comp) { const W = P.hw + 2 * P.t, Hh = P.hh + 2 * P.t, D = P.d, k = Math.min(3, 150 / (W + D), 140 / (Hh + D * 0.5)), cx = 30, cy = 30 + D * k * 0.5, a = 0.87, b = 0.5;
    const pt = (x, y, z) => [cx + x * k + z * k * a, cy + (Hh - y) * k - z * k * b]; const pg = (ps, f) => `<polygon points="${ps.map(p => p.join(',')).join(' ')}" fill="${f}" stroke="#13202e" stroke-width="1.2" stroke-linejoin="round"/>`;
    const fit = comp && P.hw >= comp.w && P.hh >= comp.h; const q = [];
    q.push(pg([pt(0, Hh, 0), pt(W, Hh, 0), pt(W, Hh, D), pt(0, Hh, D)], '#dfe7ef'), pg([pt(W, 0, 0), pt(W, Hh, 0), pt(W, Hh, D), pt(W, 0, D)], '#a9bccf'));
    q.push(`<path d="M${pt(0, 0, 0)} L${pt(W, 0, 0)} L${pt(W, Hh, 0)} L${pt(0, Hh, 0)} Z M${pt(P.t, P.t, 0)} L${pt(P.t, P.t + P.hh, 0)} L${pt(P.t + P.hw, P.t + P.hh, 0)} L${pt(P.t + P.hw, P.t, 0)} Z" fill="#f0a726" fill-rule="evenodd" stroke="#13202e" stroke-width="1.4"/>`);
    q.push(pg([pt(P.t, P.t, 0), pt(P.t, P.t, D), pt(P.t + P.hw, P.t, D), pt(P.t + P.hw, P.t, 0)], '#c9822a'));
    if (comp) { const cw = Math.min(comp.w, P.hw + 6), ch = Math.min(comp.h, P.hh + 6), ox = P.t + (P.hw - cw) / 2, oy = P.t + (P.hh - ch) / 2; q.push(`<rect x="${pt(ox, oy + ch, -2)[0]}" y="${pt(ox, oy + ch, -2)[1]}" width="${cw * k}" height="${ch * k}" fill="${comp.c}" fill-opacity="${fit ? 0.85 : 0.5}" stroke="${fit ? '#0b1220' : '#e53935'}" stroke-width="${fit ? 1 : 2.4}" ${fit ? '' : 'stroke-dasharray="4 3"'}/>`); }
    return `<svg viewBox="0 0 ${W * k + D * k * a + 60} ${Hh * k + D * k * b + 60}" style="width:100%;max-width:300px;height:auto;display:block;margin:0 auto" xmlns="http://www.w3.org/2000/svg">${q.join('')}</svg>`; }

  // ---------- SALAS ----------
  const PROY = [
    { id: 'solar', n: 'Semáforo solar', c: { n: 'Sensor UV GUVA-S12SD (módulo)', w: 24, h: 15, c: '#5e35b1' }, ej: true },
    { id: 'agua', n: 'Dispensador de agua', c: COMP[0] }, { id: 'basura', n: 'Basurero automático', c: COMP[0] }, { id: 'bano', n: 'Luz del baño', c: COMP[4] },
    { id: 'aforo', n: 'Aforo del bar', c: COMP[5] }, { id: 'ruido', n: 'Semáforo de ruido', c: COMP[6] }, { id: 'jabon', n: 'Dispensador de jabón', c: COMP[5] },
    { id: 'llave', n: 'Llave de agua inteligente', c: COMP[5] }, { id: 'papel', n: 'Dispensador de papel', c: COMP[1] }, { id: 'riego', n: 'Riego de la maceta', c: { n: 'Sensor de humedad (sonda)', w: 20, h: 60, c: '#8d6e63' } }];
  const EJ = { pid: 'solar', hw: 25, hh: 16, t: 3, d: 6 };

  const SALAS = [
    { id: 'unid', n: 'Unidades', ico: '📏', col: '#5fd0e8', hab: 'Medir en milímetros',
      apr: { t: 'En un plano técnico, todo se mide en milímetros', ps: ['La unidad del diseño técnico es el <b>milímetro (mm)</b>. 1 cm = 10 mm · 1 m = 1000 mm.', 'La <b>regla</b> mide de 1 en 1 mm. El <b>calibrador (pie de rey)</b> mide décimas: 0,1 mm o incluso 0,05 mm.', 'En los planos no se escribe la unidad en cada cota: se pone una sola vez «Medidas en mm».'] },
      ej: { t: 'El sensor ultrasónico mide 4,5 cm de largo. ¿Cuánto es en mm?', ps: ['1 cm = 10 mm.', 'Se multiplica: 4,5 × 10 = 45.', 'Respuesta: <b>45 mm</b>.'] } },
    { id: 'cal', n: 'Calibrador', ico: '🔧', col: '#f0c419', hab: 'Leer el pie de rey',
      apr: { t: 'Cómo se lee un calibrador (pie de rey)', ps: ['<b>1.</b> Mira el <b>cero del nonio</b> (la regla pequeña que se mueve). La última raya de la regla grande que quedó a su izquierda son los <b>milímetros enteros</b>.', '<b>2.</b> Busca la raya del nonio que coincide <b>exacta</b> con una raya de la regla grande. Su número son las <b>décimas</b>.', '<b>3.</b> Junta las dos: 23 mm y la raya 4 coincide → <b>23,4 mm</b>.', 'Prueben: arrastren la mandíbula móvil y miren la lupa.'] },
      ej: { t: 'Lectura resuelta', ps: ['El cero del nonio pasó la raya 17 de la regla: <b>17 mm</b> enteros.', 'La raya <b>6</b> del nonio coincide con una raya de la regla (está en rojo).', 'Lectura: 17 + 0,6 = <b>17,6 mm</b>.'], v: 17.6 } },
    { id: 'esc', n: 'Escala', ico: '🔍', col: '#ff8f6b', hab: 'Dibujar más grande o más pequeño',
      apr: { t: 'La escala dice cuántas veces se agranda o se achica', ps: ['<b>1:2</b> (reducción): el dibujo es la mitad de lo real → se <b>divide</b> para dibujar.', '<b>2:1</b> (ampliación): el dibujo es el doble → se <b>multiplica</b>. Sirve para piezas pequeñas, como un LED.', '<b>1:1</b>: tamaño real. Las cotas siempre llevan la medida <b>real</b>, aunque el dibujo esté a escala.'] },
      ej: { t: 'Arduino UNO (68,6 mm) dibujado a escala 1:2', ps: ['1:2 significa que 2 mm reales se dibujan como 1 mm.', 'Se divide: 68,6 ÷ 2 = 34,3.', 'En el papel mide <b>34,3 mm</b>, pero la cota dice <b>68,6</b>.'] } },
    { id: 'vis', n: 'Vistas', ico: '🧊', col: '#b8a4ff', hab: 'Ver una pieza desde tres lados',
      apr: { t: 'Las tres vistas de una pieza', ps: ['Cada cara de la pieza tiene un color: <b style="color:#5fd0e8">celeste = FRENTE</b>, <b style="color:#f0c419">amarillo = lado DERECHO</b>, <b style="color:#b8a4ff">violeta = ARRIBA</b>. En el piso, la línea celeste marca el frente y la amarilla la derecha.', '<b>Vista frontal</b>: te paras frente a la cara celeste y dibujas lo que ves. Cada columna llega hasta su cubo más alto.', '<b>Vista superior</b>: miras desde arriba, como un pájaro. Se pinta todo cuadro que tenga al menos un cubo. La fila de abajo del dibujo es la del frente.', '<b>Vista lateral derecha</b>: te paras frente a la cara amarilla. El frente de la pieza queda a tu izquierda y el fondo a tu derecha.', '<b>Arrastren la pieza con el mouse para girarla</b> y usen los botones 👁 para mirarla de frente, desde la derecha o desde arriba.'] },
      ej: { t: 'Pieza resuelta', ps: ['Pulsen <b>👁 Frente</b>: lo que ven es exactamente la vista frontal de abajo.', 'Pulsen <b>👁 Arriba</b>: ven la vista superior; la fila de abajo es la del frente.', 'Pulsen <b>👁 Derecha</b>: ven la vista lateral; el frente queda a la izquierda.'] } },
    { id: 'cot', n: 'Cotas', ico: '📐', col: '#7fe0a0', hab: 'Poner medidas a un boceto',
      apr: { t: 'Reglas para acotar un boceto', ps: ['Una <b>cota</b> tiene línea de cota con flechas, líneas auxiliares y el número.', 'Cada medida se escribe <b>una sola vez</b> y en la vista donde mejor se entiende.', 'La línea de cota va <b>fuera de la pieza</b> y paralela a lo que mide.', 'Si conoces las partes, la cota total se calcula: <b>W = pared + agujero + pared</b>.'] },
      ej: { t: 'Soporte del semáforo solar', ps: ['El agujero mide 25 mm y cada pared 3 mm.', 'W = 3 + 25 + 3 = <b>31 mm</b>.', 'Alto: H = 3 + 16 + 3 = <b>22 mm</b>.'] } },
    { id: 'proy', n: 'Mi soporte', ico: '🛠️', col: '#f0a726', hab: 'Diseñar el soporte de su proyecto',
      apr: { t: 'El soporte de su proyecto Smart Campus', ps: ['Cada sensor necesita un <b>soporte</b> que lo sostenga en su lugar: una placa con un agujero a su medida.', '<b>Holgura</b>: el agujero debe ser entre <b>0,5 y 2 mm</b> más grande que el componente. Menos: no entra. Más: se cae.', '<b>Pared</b>: entre 2 y 6 mm, para que no se rompa. <b>Espesor</b>: entre 3 y 10 mm.', 'Al final se genera su <b>boceto acotado en tres vistas</b>: será el plano para modelarlo en Tinkercad la próxima clase.'] },
      ej: { t: 'Soporte del semáforo solar', ps: ['Sensor UV: 24 × 15 mm.', 'Agujero con 1 mm de holgura: <b>25 × 16 mm</b>. Paredes de <b>3 mm</b>, espesor <b>6 mm</b>.', 'W = 3 + 25 + 3 = <b>31</b> · H = 3 + 16 + 3 = <b>22</b>.'] } }];

  const MC = (q, o, a, ex, fig) => ({ k: 'mc', q, o, a, ex, fig });
  const NU = (q, a, ex, u, tol, fig) => ({ k: 'num', q, a, ex, u: u || 'mm', tol: tol == null ? 0.05 : tol, fig });
  function gen(id, seed) {
    const h = H(rng(id + seed));
    if (id === 'unid') { const c = h.mez(COMP.filter(x => x.w >= 10)), a = c[0], b = c[1];
      return h.mez([NU(`El ${a.n} mide ${f1(a.w / 10)} cm. ¿Cuántos mm son?`, a.w, `1 cm = 10 mm → ${f1(a.w / 10)} × 10 = ${f1(a.w)} mm.`, 'mm', 0.06), NU(`El ${b.n} mide ${f1(b.w)} mm. ¿Cuántos cm son?`, b.w / 10, `Se divide para 10: ${f1(b.w)} ÷ 10 = ${f1(b.w / 10)} cm.`, 'cm', 0.006),
        NU(`Una mesa del laboratorio mide 1,2 m de largo. ¿Cuántos mm son?`, 1200, '1 m = 1000 mm → 1,2 × 1000 = 1200 mm.', 'mm', 0.5),
        MC('Para medir el diámetro de un LED (5 mm) con precisión de décimas, ¿qué instrumento usan?', h.mez(['Calibrador (pie de rey)', 'Regla de 30 cm', 'Flexómetro', 'Transportador']), 'Calibrador (pie de rey)', 'La regla solo mide de 1 en 1 mm; el calibrador mide décimas de mm.'),
        MC('¿Cuál medida está escrita como en un plano técnico?', h.mez(['45', '4,5 cm', '45 mm de largo', '0,045 m']), '45', 'En el plano solo va el número; la unidad (mm) se indica una vez para todo el dibujo.')]).slice(0, 5); }
    if (id === 'cal') { const it = []; for (let i = 0; i < 3; i++) { const v = h.int(52, 640) / 10; it.push({ k: 'cal', q: 'Lean el calibrador. ¿Cuántos mm marca?', v, a: v, tol: 0.05, u: 'mm', ex: `Enteros: ${Math.floor(v)} mm (antes del cero del nonio). Décimas: la raya ${Math.round((v * 10) % 10)} del nonio coincide. Lectura: ${f1(v)} mm.` }); }
      const c = h.pick(COMP.filter(x => x.w <= 70)); it.push({ k: 'mide', q: `Midan el ${c.n}: arrastren la mandíbula móvil hasta tocar la pieza y lean la medida.`, comp: c, a: c.w, tol: 0.05, u: 'mm', ex: `Al cerrar el calibrador sobre la pieza, marca ${f1(c.w)} mm.` }); return it; }
    if (id === 'esc') { const c = h.mez(COMP), a = c[0], b = c[1], d = c[2], k = h.pick([2, 5]);
      const real = h.pick([40, 60, 80, 120]), dib = real / h.pick([2, 4, 5]), e = real / dib;
      return [NU(`El ${a.n} mide ${f1(a.w)} mm. ¿Cuánto medirá en un dibujo a escala 1:${k}?`, a.w / k, `1:${k} → se divide: ${f1(a.w)} ÷ ${k} = ${f1(a.w / k)} mm (se acepta redondeado: ${f1(r1(a.w / k))}).`, 'mm', 0.06),
        NU(`El ${d.n} mide ${f1(d.h)} mm de alto. Dibujado a escala 2:1, ¿cuánto mide en el papel?`, d.h * 2, `2:1 → se multiplica: ${f1(d.h)} × 2 = ${f1(d.h * 2)} mm.`, 'mm', 0.06),
        NU(`En un plano a escala 1:2, el ${b.n} mide ${f1(b.w / 2)} mm. ¿Cuánto mide en la realidad?`, b.w, `Real = dibujo × 2: ${f1(b.w / 2)} × 2 = ${f1(b.w)} mm.`, 'mm', 0.06),
        MC(`Una pieza real de ${real} mm aparece en el dibujo con ${f1(dib)} mm. ¿Qué escala se usó?`, h.mez(['1:' + e, e + ':1', '1:' + (e + 1), '1:1']), '1:' + e, `${real} ÷ ${f1(dib)} = ${e}: el dibujo es ${e} veces más pequeño → 1:${e}.`),
        MC('En un dibujo a escala 1:2, ¿qué número se escribe en la cota de una pieza que mide 50 mm?', h.mez(['50', '25', '100', '50:2']), '50', 'Las cotas siempre llevan la medida real, sin importar la escala.')]; }
    if (id === 'vis') { const it = []; ['frontal', 'superior', 'lateral', h.pick(['frontal', 'lateral'])].forEach(cual => { const hm = genHM(h), ok = vistaKey(hm, cual), op = [hm], ks = [ok];
        const mir = [hm[2], hm[1], hm[0]], swp = [0, 1, 2].map(x => [0, 1, 2].map(z => hm[z][x])); [mir, swp].forEach(m => { const k = vistaKey(m, cual); if (!ks.includes(k)) { ks.push(k); op.push(m); } });
        let g = 0; while (op.length < 4 && g++ < 200) { const m = genHM(h), k = vistaKey(m, cual); if (!ks.includes(k)) { ks.push(k); op.push(m); } }
        const ord = h.mez(op.map((m, i) => i)); it.push({ k: 'vista', cual, hm, ops: ord.map(i => op[i]), a: ord.indexOf(0), q: `¿Cuál es la vista ${cual.toUpperCase()} de esta pieza?`, ex: cual === 'frontal' ? 'Desde el frente se ve la columna más alta de cada posición, de izquierda a derecha.' : cual === 'superior' ? 'Desde arriba se ven todos los cuadros que tienen cubos; las líneas gruesas internas marcan cambios de altura.' : 'Desde la derecha, lo que está al fondo de la pieza aparece a la derecha del dibujo.' }); }); return it; }
    if (id === 'cot') { const c = h.pick(COMP.filter(x => x.w >= 12 && x.w <= 46)), t = h.int(2, 4), hw = Math.round((c.w + 1) * 10) / 10, hh = Math.round((c.h + 1) * 10) / 10, W = hw + 2 * t, Hh = hh + 2 * t, P = { W, H: Hh, hw, hh, t };
      return [NU(`Soporte para el ${c.n}. Calculen el ancho total W.`, W, `W = pared + agujero + pared = ${t} + ${f1(hw)} + ${t} = ${f1(W)} mm.`, 'mm', 0.06, { placa: Object.assign({}, P, { qW: '?' }) }),
        NU(`En este otro soporte se conoce W y el agujero. ¿Cuánto mide cada pared?`, t, `Pared = (W − agujero) ÷ 2 = (${f1(W)} − ${f1(hw)}) ÷ 2 = ${t} mm.`, 'mm', 0.06, { placa: Object.assign({}, P, { qt: '?' }) }),
        NU(`Si el agujero mide ${f1(hh)} mm de alto y las paredes ${t} mm, ¿cuánto mide el alto total H?`, Hh, `H = ${t} + ${f1(hh)} + ${t} = ${f1(Hh)} mm.`, 'mm', 0.06, { placa: Object.assign({}, P, { qH: '?' }) }),
        MC('¿Dónde se dibuja la línea de cota?', h.mez(['Fuera de la pieza y paralela a lo que mide', 'Dentro de la pieza, en diagonal', 'Sobre el borde de la pieza', 'En cualquier lugar']), 'Fuera de la pieza y paralela a lo que mide', 'Así no se confunde con las líneas de la pieza.'),
        MC('Una misma medida, ¿cuántas veces se acota en un boceto?', h.mez(['Una sola vez', 'En cada vista', 'Dos veces para comprobar', 'Nunca']), 'Una sola vez', 'Repetir cotas confunde y, si una cambia, el plano queda contradictorio.')]; }
    return [];
  }
  const ok = (it, r, x) => { if (it.k === 'mc' || it.k === 'vista') return r === it.a; const v = num(r); if (v == null) return false; if (it.k === 'mide' && !(x && x.cerrado)) return false; const t = it.tol + 1e-9, A = it.a;
    if (Math.abs(v - A) <= t || Math.abs(v - r1(A)) <= 1e-9) return true;
    const s = String(r).toLowerCase(); if (it.u === 'mm' && /cm/.test(s) && Math.abs(v * 10 - A) <= t * 10) return true; if (it.u === 'cm' && /mm/.test(s) && Math.abs(v / 10 - A) <= t) return true; return false; };
  const reglas = (P, comp) => { const g1 = P.hw - comp.w, g2 = P.hh - comp.h, R = [];
    R.push({ ok: g1 >= 0.5 && g1 <= 2 && g2 >= 0.5 && g2 <= 2, t: 'Holgura del agujero entre 0,5 y 2 mm', d: `Ancho: ${f1(P.hw)} − ${f1(comp.w)} = ${f1(g1)} mm · Alto: ${f1(P.hh)} − ${f1(comp.h)} = ${f1(g2)} mm`, m: g1 < 0.5 || g2 < 0.5 ? 'El componente no entra o queda demasiado ajustado: agranden el agujero.' : 'El agujero es muy grande: el componente quedaría flojo y se caería.' });
    R.push({ ok: P.t >= 2 && P.t <= 6, t: 'Pared entre 2 y 6 mm', d: `Pared = ${f1(P.t)} mm`, m: P.t < 2 ? 'Una pared tan delgada se rompe al imprimir o al usarla.' : 'Una pared tan gruesa desperdicia material.' });
    R.push({ ok: P.d >= 3 && P.d <= 10, t: 'Espesor entre 3 y 10 mm', d: `Espesor = ${f1(P.d)} mm`, m: 'Con menos de 3 mm la placa se dobla; con más de 10 mm se gasta mucho filamento.' });
    const W = P.hw + 2 * P.t, Hh = P.hh + 2 * P.t; R.push({ ok: Math.abs((num(P.W) || -1) - W) <= 0.06 && Math.abs((num(P.H) || -1) - Hh) <= 0.06, t: 'Cálculo de W y H', d: 'W = pared + agujero + pared · H = pared + agujero + pared', m: 'Revisen la suma: W = pared + ancho del agujero + pared (y lo mismo para H).' });
    R.push({ ok: String(P.just || '').trim().length >= 60, t: 'Justificación (mínimo 60 letras)', d: `${String(P.just || '').trim().length} letras`, m: 'Expliquen por qué eligieron esas medidas y dónde irá el soporte en el colegio.' });
    return R; };
  window.MED = { vistaDatos, genHM, H, rng, SALAS, PROY, EJ, COMP, gen, ok, num, f1, reglas, svg: { calibre, iso, iso3, vista, placa, soporte3v, soporteIso }, mmDesdeX };
})();
