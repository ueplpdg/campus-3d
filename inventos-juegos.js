// Taller de Inventos · 18 máquinas interactivas (8vo mecanismos · 9no motores L298N · 10mo medidas)
(function () {
  if (window.INV) return;
  const hs = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = seed => { let a = hs(seed) || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const HH = r => ({ int: (a, b) => a + Math.floor(r() * (b - a + 1)), pick: a => a[Math.floor(r() * a.length)], mez: a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; } });
  const NAVY = '#0a1a3a', GOLD = '#f0c419', OK = '#1f9d55', BAD = '#d33b2c', INK = '#13202e', BLUE = '#2563c9', CYAN = '#11a5c9', MUTE = '#5d6b7e';

  function make(React) {
    const h = React.createElement, { useState, useEffect, useRef } = React;
    const D = (st, ...c) => h('div', { style: st }, ...c);
    const Svg = (vb, st, ...c) => h('svg', { viewBox: vb, style: Object.assign({ width: '100%', height: 'auto', display: 'block', userSelect: 'none', touchAction: 'none' }, st || {}) }, ...c);
    const Btn = (t, go, o) => { o = o || {}; return h('button', { key: o.k || t, onClick: go, disabled: o.dis, style: { background: o.bg || NAVY, color: o.c || '#fff', colorScheme: 'light', border: '3px solid ' + (o.bd || o.bg || NAVY), borderRadius: 14, padding: o.pad || '12px 18px', fontWeight: 900, fontSize: o.fs || 17, cursor: o.dis ? 'default' : 'pointer', opacity: o.dis ? 0.4 : 1, whiteSpace: 'nowrap', minHeight: 48, boxShadow: o.sh || 'none', transition: 'transform .1s' } }, t); };
    const Row = (st, ...c) => D(Object.assign({ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center' }, st || {}), ...c);
    const Card = (...c) => D({ background: '#f4f7fb', borderRadius: 18, padding: 10 }, ...c);
    const Big = (t, c) => D({ fontSize: 'clamp(20px,2.4vw,30px)', fontWeight: 900, color: c || INK, textAlign: 'center' }, t);
    const Msg = fb => fb ? D({ fontSize: 18, fontWeight: 800, textAlign: 'center', color: fb.ok ? OK : BAD, minHeight: 26 }, (fb.ok ? '✅ ' : '⚠️ ') + fb.t) : D({ minHeight: 26 });
    function useTick(on) { const [t, setT] = useState(0), r = useRef(0); useEffect(() => { if (!on) return; let a, t0 = performance.now() - r.current * 1000; const f = n => { r.current = (n - t0) / 1000; setT(r.current); a = requestAnimationFrame(f); }; a = requestAnimationFrame(f); return () => cancelAnimationFrame(a); }, [on]); return t; }
    const useGen = (p, fn) => useState(() => fn(HH(rng(p.seed)), p))[0];
    const useReg = (p, fn) => { const r = useRef(fn); r.current = fn; useEffect(() => { if (p.reg) p.reg(() => r.current()); }, []); };
    // geometría
    const gearPath = (cx, cy, r, z, rot) => { const ad = Math.max(2.2, r * 0.09), ro = r + ad, ri = r - ad * 1.25, pts = []; for (let i = 0; i < z; i++) { const a = rot + i * 2 * Math.PI / z, s = Math.PI / z; [[ri, a - s * 0.62], [r * 0.985, a - s * 0.42], [ro, a - s * 0.24], [ro, a + s * 0.24], [r * 0.985, a + s * 0.42], [ri, a + s * 0.62], [ri, a + s * 1.38]].forEach(([rr, aa]) => pts.push((cx + rr * Math.cos(aa)).toFixed(1) + ',' + (cy + rr * Math.sin(aa)).toFixed(1))); } return pts.join(' '); };
    const GCOL = { 8: ['#4a4f57', '#2a2d33'], 16: ['#7d8794', '#565e69'], 24: ['#b8c0ca', '#8d97a3'], 40: ['#dde2e8', '#aab3bd'] };
    const Gear = (k, cx, cy, z, rot, o) => { o = o || {}; const r = o.r || z * 1.6, c = GCOL[z] || GCOL[24], gid = 'gg' + z + (o.fill || '').replace('#', ''), holes = z >= 40 ? 6 : z >= 24 ? 4 : 0;
      return h('g', { key: k, onClick: o.go, style: { cursor: o.go ? 'pointer' : 'default' } },
        h('defs', null, h('radialGradient', { id: gid, cx: '38%', cy: '32%', r: '75%' }, h('stop', { offset: '0%', stopColor: o.fill ? '#ffffff' : c[0], stopOpacity: o.fill ? 0.55 : 1 }), h('stop', { offset: '100%', stopColor: o.fill || c[1] }))),
        h('polygon', { points: gearPath(cx + 1.5, cy + 2.5, r, z, rot), fill: 'rgba(0,0,0,.22)' }),
        h('polygon', { points: gearPath(cx, cy, r, z, rot), fill: o.fill || c[1], stroke: o.st || '#1b1d20', strokeWidth: o.sw || 1.4, strokeLinejoin: 'round' }),
        h('circle', { cx, cy, r: r * 0.86, fill: 'url(#' + gid + ')' }),
        h('circle', { cx, cy, r: r * 0.86, fill: 'none', stroke: 'rgba(0,0,0,.25)', strokeWidth: 1 }),
        ...[...Array(holes)].map((_, i) => { const a = rot + i * 2 * Math.PI / holes + Math.PI / holes, rr = r * 0.52; return h('circle', { key: 'h' + i, cx: cx + rr * Math.cos(a), cy: cy + rr * Math.sin(a), r: r * (holes === 6 ? 0.16 : 0.15), fill: '#eef2f7', stroke: 'rgba(0,0,0,.3)', strokeWidth: 1 }); }),
        h('circle', { cx, cy, r: Math.max(4.5, r * 0.22), fill: '#2a2d33' }), h('rect', { x: cx - Math.max(1.6, r * 0.07), y: cy - Math.max(3.6, r * 0.17), width: Math.max(3.2, r * 0.14), height: Math.max(7.2, r * 0.34), fill: '#c9ccd1', transform: 'rotate(' + (rot * 57.3) + ' ' + cx + ' ' + cy + ')' }),
        h('line', { x1: cx + r * 0.3 * Math.cos(rot), y1: cy + r * 0.3 * Math.sin(rot), x2: cx + r * 0.78 * Math.cos(rot), y2: cy + r * 0.78 * Math.sin(rot), stroke: o.mk || GOLD, strokeWidth: Math.max(2.5, r * 0.07), strokeLinecap: 'round' }),
        o.lab ? h('text', { x: cx, y: cy + r + 20, textAnchor: 'middle', fontSize: 14, fontWeight: 900, fill: INK }, o.lab) : null); };
    const mesh = (thA, zA, zB, al) => al + Math.PI + Math.PI / zB - (zA / zB) * (thA - al);
    const arrow = (k, cx, cy, r, cw, col) => { const a0 = cw ? -2.4 : -0.7, a1 = cw ? -0.7 : -2.4, p = a => [cx + r * Math.cos(a), cy + r * Math.sin(a)], A = p(a0), Bp = p(a1), dir = cw ? 1 : -1, t = [Bp[0] - dir * 9 * Math.sin(a1) * -1, Bp[1]];
      return h('g', { key: k }, h('path', { d: 'M' + A[0] + ' ' + A[1] + ' A' + r + ' ' + r + ' 0 0 ' + (cw ? 1 : 0) + ' ' + Bp[0] + ' ' + Bp[1], fill: 'none', stroke: col, strokeWidth: 5, strokeLinecap: 'round' }), h('circle', { cx: Bp[0], cy: Bp[1], r: 7, fill: col })); };
    const ok1 = (p, setFb, ok, t, fin) => { setFb({ ok, t }); if (p.onTry && (!ok || fin !== false)) p.onTry(ok); };

    // ===================== 8vo · MECANISMOS =====================
    function Tren(p) {
      const PX = 28, NX = 13, NY = 7, PAD = 76, OX = 26 + PAD, OY = 22 + PAD, R = z => z / 2 * PX / 8, HX = i => OX + i * PX, HY = j => OY + j * PX;
      const VEC = { 2: [[2, 0], [0, 2], [-2, 0], [0, -2]], 3: [[3, 0], [0, 3], [-3, 0], [0, -3]], 4: [[4, 0], [0, 4], [-4, 0], [0, -4]], 5: [[5, 0], [0, 5], [-5, 0], [0, -5], [3, 4], [4, 3], [-3, 4], [-4, 3], [3, -4], [4, -3], [-3, -4], [-4, -3]] };
      const choca = (gs, a) => gs.some(b => b !== a && Math.hypot(HX(a.x) - HX(b.x), HY(a.y) - HY(b.y)) < R(a.z) + R(b.z) - PX * 0.12);
      const G = useGen(p, (H, p) => { for (let it = 0; it < 400; it++) { const m = { x: 1, y: H.int(1, 5), z: H.pick([8, 24]), fijo: 'm' }, gs = [m], n = p.apoyo ? 1 : H.int(2, 3); let cur = m, ok = true;
        for (let k = 0; k < n + 1; k++) { const z = k === n ? H.pick([24, 40]) : H.pick([8, 24, 40]), d = (cur.z + z) / 16, vs = H.mez(VEC[d] || []).filter(v => { const nx = cur.x + v[0], ny = cur.y + v[1]; return nx > 0 && ny >= 0 && nx < NX && ny < NY && nx > cur.x - 1; }); let pl = null;
          for (const v of vs) { const c = { x: cur.x + v[0], y: cur.y + v[1], z }; if (!choca(gs.concat([c]), c) && !gs.some(g => g.x === c.x && g.y === c.y)) { pl = c; break; } } if (!pl) { ok = false; break; } gs.push(pl); cur = pl; }
        if (ok && cur.x >= 8) { cur.fijo = 'o'; return { m, o: cur, sol: gs.slice(1, -1), cw: H.pick([true, false]) }; } } return { m: { x: 1, y: 3, z: 24, fijo: 'm' }, o: { x: 7, y: 3, z: 24, fijo: 'o' }, sol: [{ x: 4, y: 3, z: 24 }], cw: true }; });
      const [gs, setGs] = useState([]), [pal, setPal] = useState(24), [hov, setHov] = useState(null), [run, setRun] = useState(false), [fb, setFb] = useState(null), t = useTick(run);
      useReg(p, () => { setGs(G.sol.map(g => ({ x: g.x, y: g.y, z: g.z }))); setRun(false); setFb(null); });
      const all = [G.m, ...gs, G.o];
      const sim = () => { const n = all.length, th = Array(n).fill(null), sg = Array(n).fill(0), E = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const d = Math.hypot(all[a].x - all[b].x, all[a].y - all[b].y) * 8; if (Math.abs(d - (all[a].z + all[b].z) / 2) <= 0.6) E.push([a, b]); }
        th[0] = 0; sg[0] = 1; const Q = [0]; while (Q.length) { const i = Q.shift(); E.forEach(([a, b]) => { const o = a === i ? b : b === i ? a : -1; if (o < 0 || sg[o]) return; sg[o] = -sg[i]; th[o] = { from: i, al: Math.atan2(HY(all[o].y) - HY(all[i].y), HX(all[o].x) - HX(all[i].x)) }; Q.push(o); }); }
        return { th, lock: E.some(([a, b]) => sg[a] && sg[a] === sg[b]) }; };
      const S = sim(), turns = S.th[all.length - 1] != null && !S.lock, theta = i => { if (!run) return 0; const w0 = S.lock ? Math.sin(t * 34) * 0.02 : t * 1.3 * (G.cw ? 1 : -1); const chain = []; let k = i; while (k) { const q = S.th[k]; if (!q || typeof q !== 'object') return 0; chain.unshift([k, q]); k = q.from; } let w = w0; chain.forEach(([kk, q]) => { w = mesh(w, all[q.from].z, all[kk].z, q.al); }); return w; };
      const ghost = hov ? { x: hov[0], y: hov[1], z: pal } : null, gBad = ghost && (choca(all.concat([ghost]), ghost) || all.some(g => g.x === ghost.x && g.y === ghost.y));
      const put = (x, y) => { setRun(false); setFb(null); const ex = gs.findIndex(g => g.x === x && g.y === y); if (ex >= 0) return setGs(gs.filter((_, i) => i !== ex)); if ((x === G.m.x && y === G.m.y) || (x === G.o.x && y === G.o.y)) return; const c = { x, y, z: pal }; if (choca(all.concat([c]), c)) return setFb({ ok: false, t: 'No cabe: los dientes se montarían. Prueba otro agujero.' }); setGs(gs.concat([c])); };
      const W = OX * 2 + (NX - 1) * PX, Hh = OY * 2 + (NY - 1) * PX + 20;
      return D({ display: 'flex', flexDirection: 'column', gap: 10 }, Big('⚙ Lleva el giro del motor a la rueda 🎯'),
        Card(Svg('0 0 ' + W + ' ' + Hh, { cursor: 'crosshair' }, h('rect', { x: PAD + 4, y: PAD + 4, width: W - 8 - 2 * PAD, height: Hh - 28 - 2 * PAD, rx: 14, fill: '#1d4fc4' }), h('rect', { x: PAD + 4, y: PAD + 4, width: W - 8 - 2 * PAD, height: Hh - 28 - 2 * PAD, rx: 14, fill: 'none', stroke: '#173f9e', strokeWidth: 4 }),
          ...[...Array(NX * NY)].map((_, i) => { const x = i % NX, y = Math.floor(i / NX); return h('g', { key: 'hl' + i, onPointerEnter: () => setHov([x, y]), onPointerLeave: () => setHov(null), onClick: () => put(x, y), style: { cursor: 'pointer' } }, h('circle', { cx: HX(x), cy: HY(y), r: PX / 2, fill: 'transparent' }), h('circle', { cx: HX(x), cy: HY(y), r: 5.5, fill: '#0e2a6e', stroke: '#3d6fe0', strokeWidth: 1.5 })); }),
          h('g', { style: { pointerEvents: 'none' } }, h('rect', { x: HX(G.m.x) - 46, y: HY(G.m.y) - 15, width: 40, height: 30, rx: 5, fill: '#f2c418', stroke: INK, strokeWidth: 1.5 }), h('text', { x: HX(G.m.x) - 26, y: HY(G.m.y) + 5, textAnchor: 'middle', fontSize: 12, fontWeight: 900 }, 'M'),
            ...all.map((g, i) => Gear('g' + i + '-' + g.x + '-' + g.y, HX(g.x), HY(g.y), g.z, theta(i), { r: R(g.z), st: run && S.lock ? BAD : '#1b1d20', sw: run && S.lock ? 3 : 1.4, mk: i === 0 ? '#f2a23a' : i === all.length - 1 ? '#11a5c9' : GOLD })),
            h('text', { x: HX(G.o.x), y: Math.max(22, HY(G.o.y) - R(G.o.z) - 8), textAnchor: 'middle', fontSize: 20 }, '🎯'),
            ghost && !gs.some(g => g.x === ghost.x && g.y === ghost.y) ? h('g', { opacity: 0.55 }, h('circle', { cx: HX(ghost.x), cy: HY(ghost.y), r: R(pal) + 3, fill: gBad ? 'rgba(211,59,44,.45)' : 'rgba(240,196,25,.45)', stroke: gBad ? BAD : GOLD, strokeWidth: 3, strokeDasharray: '6 4' })) : null))),
        Row({}, D({ fontWeight: 900, color: MUTE }, 'Engranaje:'), ...[8, 24, 40].map(z => h('button', { key: 'p' + z, onClick: () => setPal(z), style: { border: '3px solid ' + (pal === z ? GOLD : '#c3cdd9'), background: pal === z ? '#fff6d1' : '#fff', borderRadius: 14, padding: 4, width: 86, cursor: 'pointer', color: INK } }, Svg('0 0 80 60', {}, Gear('pg', 40, 30, z, 0, { r: Math.min(26, R(z) * 0.9) })), D({ fontWeight: 900, fontSize: 14 }, z + ' dientes'))),
          D({ fontSize: 14, color: MUTE, fontWeight: 700, maxWidth: 220 }, 'Toca un agujero para poner el engranaje. Tócalo otra vez para quitarlo.')),
        Row({}, Btn('▶ Encender motor', () => { setRun(true); ok1(p, setFb, turns, turns ? '¡La rueda gira! Los dientes encajan justo.' : S.lock ? 'Se trabaron: hay engranajes que se empujan al revés.' : 'La rueda no recibe el giro: algún engranaje no toca al siguiente.'); }, { bg: OK }), Btn('🗑 Quitar todos', () => { setGs([]); setRun(false); setFb(null); }, { bg: '#fff', c: INK, bd: '#c3cdd9' })), Msg(fb));
    }
    function Sentido(p) {
      const G = useGen(p, (H, p) => { const n = p.apoyo ? 3 : 5, zs = [...Array(n)].map(() => H.pick([8, 16, 24])), xs = [50]; for (let i = 1; i < n; i++) xs.push(xs[i - 1] + (zs[i - 1] + zs[i]) * 1.6); return { n, zs, xs, cw0: H.pick([true, false]) }; });
      const sol = G.zs.map((_, i) => i % 2 ? !G.cw0 : G.cw0), [dir, setDir] = useState(G.zs.map((_, i) => i ? null : G.cw0)), [run, setRun] = useState(false), [fb, setFb] = useState(null), t = useTick(run);
      useReg(p, () => { setDir(sol.slice()); setRun(false); setFb(null); });
      const W = G.xs[G.n - 1] + 70, bad = dir.findIndex((d, i) => d !== sol[i]);
      const rot = i => { const w0 = !run ? 0 : bad >= 0 ? Math.sin(t * 30) * 0.03 : t * 1.4 * (G.cw0 ? 1 : -1); let w = w0; for (let k = 1; k <= i; k++) w = mesh(w, G.zs[k - 1], G.zs[k], 0); return w; };
      return D({ display: 'flex', flexDirection: 'column', gap: 12 }, Big('👆 Toca cada engranaje: ¿hacia dónde gira?'),
        Card(Svg('0 0 ' + W + ' 190', {}, ...G.zs.map((z, i) => Gear('g' + i, G.xs[i], 95, z, rot(i), { fill: i ? '#c9d3de' : '#f2a23a', st: run && bad === i ? BAD : INK, sw: run && bad === i ? 4 : 2, go: i ? () => { const q = dir.slice(); q[i] = q[i] === null ? true : q[i] ? false : null; setDir(q); setRun(false); setFb(null); } : null })),
          ...dir.map((d, i) => d === null ? h('text', { key: 'q' + i, x: G.xs[i], y: 40, textAnchor: 'middle', fontSize: 26, fontWeight: 900, fill: MUTE }, '?') : arrow('a' + i, G.xs[i], 95, G.zs[i] * 1.6 + 16, d, i ? BLUE : '#c25b00')))),
        Row({}, D({ fontSize: 15, color: MUTE, fontWeight: 700 }, 'Un toque = ↻ · dos = ↺ · tres = borrar'), Btn('▶ Encender', () => { setRun(true); ok1(p, setFb, bad < 0, bad < 0 ? '¡Engranajes vecinos giran al revés!' : 'El engranaje marcado en rojo gira al revés: se traba.'); }, { dis: dir.some(d => d === null), bg: OK })), Msg(fb));
    }
    function Vueltas(p) {
      const G = useGen(p, (H) => { const pr = H.pick([[8, 24], [8, 40], [16, 40], [24, 8], [40, 8], [8, 16], [16, 8], [40, 16]]); const v = pr[0] < pr[1] ? H.pick([1, 2]) * pr[1] / pr[0] / (pr[1] % pr[0] ? 1 : 1) * (pr[1] % pr[0] ? 2 : 1) : H.int(1, 3); const out = v * pr[0] / pr[1]; const c = [out, v * pr[1] / pr[0], v, out + 1, out * 2].map(x => Math.round(x * 10) / 10); return { z1: pr[0], z2: pr[1], v, out, op: H.mez([...new Set(c)].slice(0, 4)) }; });
      const [ang, setAng] = useState(0), [fb, setFb] = useState(null), [sel, setSel] = useState(null), x1 = 120, r1 = G.z1 * 1.6, r2 = G.z2 * 1.6, x2 = x1 + r1 + r2, v1 = ang / 360, v2 = v1 * G.z1 / G.z2;
      useReg(p, () => setSel(G.out));
      const opts = G.op.includes(G.out) ? G.op : [G.out, ...G.op.slice(0, 3)];
      return D({ display: 'flex', flexDirection: 'column', gap: 12 }, Big('🖐 Gira la manivela y cuenta las vueltas'),
        Card(Svg('0 0 ' + (x2 + r2 + 60) + ' 230', {}, Gear('a', x1, 110, G.z1, ang * Math.PI / 180, { fill: '#f2a23a', lab: G.z1 + ' dientes' }), Gear('b', x2, 110, G.z2, mesh(ang * Math.PI / 180, G.z1, G.z2, 0), { fill: '#7cc4ff', lab: G.z2 + ' dientes' }),
          h('line', { x1, y1: 110, x2: x1 + 40 * Math.cos(ang * Math.PI / 180 - 1.2), y2: 110 + 40 * Math.sin(ang * Math.PI / 180 - 1.2), stroke: NAVY, strokeWidth: 7, strokeLinecap: 'round' }), h('circle', { cx: x1 + 40 * Math.cos(ang * Math.PI / 180 - 1.2), cy: 110 + 40 * Math.sin(ang * Math.PI / 180 - 1.2), r: 9, fill: BAD }),
          h('text', { x: x1, y: 26, textAnchor: 'middle', fontSize: 22, fontWeight: 900, fill: '#c25b00' }, v1.toFixed(1) + ' vueltas'), h('text', { x: x2, y: 26, textAnchor: 'middle', fontSize: 22, fontWeight: 900, fill: BLUE }, v2.toFixed(1) + ' vueltas'))),
        h('input', { type: 'range', min: 0, max: 360 * 10, step: 5, value: ang, onChange: e => setAng(Number(e.target.value)), style: { width: '100%', height: 36 } }),
        Big('Si el naranja da ' + G.v + ' vueltas, el azul da…', NAVY), Row({}, ...opts.map(o => Btn(String(o).replace('.', ','), () => { setSel(o); ok1(p, setFb, o === G.out, o === G.out ? G.v + ' × ' + G.z1 + ' ÷ ' + G.z2 + ' = ' + String(G.out).replace('.', ',') : 'Giren la manivela ' + G.v + ' vueltas y miren el contador azul.'); }, { k: 'o' + o, bg: sel === o ? GOLD : '#fff', c: INK, bd: '#c3cdd9' }))), Msg(fb));
    }
    function Fuerza(p) {
      const G = useGen(p, H => ({ orden: H.mez(['rampa', 'ventilador']) }));
      const [ronda, setRonda] = useState(0), [sel, setSel] = useState(null), [run, setRun] = useState(false), [fb, setFb] = useState(null), t = useTick(run), caso = G.orden[ronda];
      const PARES = [[8, 40, 'Pequeño mueve a grande'], [24, 24, 'Iguales'], [40, 8, 'Grande mueve a pequeño']], correcto = caso === 'rampa' ? 0 : 2;
      useReg(p, () => { setRonda(1); setSel(G.orden[1] === 'rampa' ? 0 : 2); setRun(false); setFb(null); });
      const P = sel != null ? PARES[sel] : null, ratio = P ? P[0] / P[1] : 1, ok = sel === correcto;
      const carX = run ? (caso === 'rampa' ? (ok ? Math.min(1, t / 3) : Math.min(0.25, t / 3) - (t > 0.9 ? Math.min(0.25, (t - 0.9) / 2) : 0)) : 0) : 0, fan = run ? t * 8 * ratio : 0;
      const escena = caso === 'rampa' ? Svg('0 0 400 200', {}, h('polygon', { points: '20,180 380,180 380,60', fill: '#d8c7a8' }), h('g', { transform: 'translate(' + (40 + carX * 290) + ',' + (170 - carX * 110) + ') rotate(-18)' }, h('rect', { x: -30, y: -28, width: 60, height: 22, rx: 6, fill: run && !ok && t > 0.9 ? BAD : GOLD, stroke: INK, strokeWidth: 2 }), h('circle', { cx: -18, cy: -4, r: 8, fill: INK }), h('circle', { cx: 18, cy: -4, r: 8, fill: INK })), h('text', { x: 360, y: 50, fontSize: 26, textAnchor: 'middle' }, '🏁'))
        : Svg('0 0 400 200', {}, h('g', { transform: 'translate(200,100) rotate(' + (fan * 57) + ')' }, ...[0, 90, 180, 270].map(a => h('ellipse', { key: a, cx: 0, cy: -38, rx: 14, ry: 36, fill: '#7cc4ff', stroke: INK, strokeWidth: 2, transform: 'rotate(' + a + ')' })), h('circle', { r: 10, fill: INK })), run ? h('text', { x: 200, y: 190, textAnchor: 'middle', fontSize: 18, fontWeight: 900, fill: ok ? OK : BAD }, ok ? '🌬🌬🌬 ¡Muy rápido!' : '🐢 Muy lento') : null);
      return D({ display: 'flex', flexDirection: 'column', gap: 12 }, Big(caso === 'rampa' ? '🚗 El carrito debe subir la rampa (' + (ronda + 1) + '/2)' : '🌀 El ventilador debe girar rápido (' + (ronda + 1) + '/2)'), Card(escena),
        Row({}, ...PARES.map((q, i) => h('button', { key: i, onClick: () => { setSel(i); setRun(false); setFb(null); }, style: { border: '3px solid ' + (sel === i ? GOLD : '#c3cdd9'), background: '#fff', borderRadius: 14, padding: 6, cursor: 'pointer', color: INK, width: 150 } }, Svg('0 0 150 90', {}, Gear('a', 40, 45, q[0] / 1.4, 0, { fill: '#f2a23a' }), Gear('b', 40 + (q[0] + q[1]) * 1.6 / 1.4 / 1, 45, q[1] / 1.4, 0, { fill: '#7cc4ff' })), D({ fontSize: 13, fontWeight: 800 }, q[2])))),
        Row({}, Btn('▶ Probar', () => { setRun(true); ok1(p, setFb, ok, ok ? (caso === 'rampa' ? 'Pequeño mueve a grande = más FUERZA.' : 'Grande mueve a pequeño = más RAPIDEZ.') : (caso === 'rampa' ? 'No tiene fuerza: se regresa.' : 'Gira lento.'), ronda === 1); }, { dis: sel == null, bg: OK }), fb && fb.ok && ronda === 0 ? Btn('Siguiente ➜', () => { setRonda(1); setSel(null); setRun(false); setFb(null); }) : null), Msg(fb));
    }
    function Poleas(p) {
      const G = useGen(p, H => ({ cw: H.pick([true, false]), rap: H.pick([true, false]) }));
      const [cruz, setCruz] = useState(null), [gr, setGr] = useState(null), [run, setRun] = useState(false), [fb, setFb] = useState(null), t = useTick(run);
      const solC = !G.cw, solG = !G.rap; useReg(p, () => { setCruz(solC); setGr(solG); setRun(false); });
      const R1 = 40, R2 = gr ? 62 : 26, x1 = 90, x2 = 300, w1 = t * 2, w2 = (cruz ? -1 : 1) * w1 * R1 / R2, ok = cruz === solC && gr === solG;
      const belt = cruz ? [h('line', { key: 1, x1, y1: 100 - R1, x2, y2: 100 + R2, stroke: INK, strokeWidth: 5 }), h('line', { key: 2, x1, y1: 100 + R1, x2, y2: 100 - R2, stroke: INK, strokeWidth: 5 })] : [h('line', { key: 1, x1, y1: 100 - R1, x2, y2: 100 - R2, stroke: INK, strokeWidth: 5 }), h('line', { key: 2, x1, y1: 100 + R1, x2, y2: 100 + R2, stroke: INK, strokeWidth: 5 })];
      const pul = (k, x, R, w, c) => h('g', { key: k, transform: 'translate(' + x + ',100) rotate(' + (w * 57) + ')' }, h('circle', { r: R, fill: c, stroke: INK, strokeWidth: 3 }), h('line', { x1: 0, y1: 0, x2: R - 6, y2: 0, stroke: INK, strokeWidth: 5 }), h('circle', { r: 6, fill: INK }));
      return D({ display: 'flex', flexDirection: 'column', gap: 12 }, Big('🎯 La polea azul: ' + (G.cw ? '↺' : '↻') + ' y ' + (G.rap ? 'MÁS RÁPIDA 🐇' : 'MÁS LENTA 🐢')),
        Card(Svg('0 0 400 210', {}, cruz != null ? belt : null, pul('a', x1, R1, run ? w1 : 0, '#f2a23a'), gr != null ? pul('b', x2, R2, run ? w2 : 0, '#7cc4ff') : h('circle', { cx: x2, cy: 100, r: 40, fill: '#fff', stroke: MUTE, strokeWidth: 3, strokeDasharray: '6 5' }), arrow('i', x1, 100, R1 + 14, true, '#c25b00'), h('text', { x: x2, y: 22, textAnchor: 'middle', fontSize: 30, fill: BLUE }, G.cw ? '↺' : '↻'))),
        Row({}, Btn('= Correa normal', () => { setCruz(false); setRun(false); setFb(null); }, { bg: cruz === false ? GOLD : '#fff', c: INK, bd: '#c3cdd9' }), Btn('✕ Correa cruzada', () => { setCruz(true); setRun(false); setFb(null); }, { bg: cruz === true ? GOLD : '#fff', c: INK, bd: '#c3cdd9' })),
        Row({}, Btn('⬤ Polea grande', () => { setGr(true); setRun(false); setFb(null); }, { bg: gr === true ? GOLD : '#fff', c: INK, bd: '#c3cdd9' }), Btn('• Polea pequeña', () => { setGr(false); setRun(false); setFb(null); }, { bg: gr === false ? GOLD : '#fff', c: INK, bd: '#c3cdd9' })),
        Row({}, Btn('▶ Encender', () => { setRun(true); ok1(p, setFb, ok, ok ? '¡Exacto! Cruzada invierte; pequeña = más rápida.' : cruz !== solC ? 'Mira hacia dónde gira la azul.' : 'Mira si va rápida o lenta.'); }, { dis: cruz == null || gr == null, bg: OK })), Msg(fb));
    }
    function Palanca(p) {
            const G2 = useGen(p, H => { const c = H.pick([[2, 8], [3, 2], [4, 1], [1, 4], [3, 7], [6, 4], [2, 3], [7, 3]]); return c; });
      const [Wk, Fk, sol0] = [G2[0], G2[1], 0], pos = useState(5), [f, setF] = pos, [run, setRun] = useState(false), [fb, setFb] = useState(null), t = useTick(run);
      const solF = 10 * Fk / (Wk + Fk), solI = Math.round(solF); useReg(p, () => { setF(solI); setRun(false); });
      const tq = Wk * f - Fk * (10 - f), ang = Math.max(-14, Math.min(14, -tq * 1.6)), X = i => 40 + i * 32, lift = run && Math.abs(tq) < 0.01;
      return D({ display: 'flex', flexDirection: 'column', gap: 12 }, Big('⚖ Mueve el apoyo ▲ hasta que la barra quede recta'),
        Card(Svg('0 0 400 230', {}, h('rect', { x: 0, y: 200, width: 400, height: 30, fill: '#c3cdd9' }), h('polygon', { points: X(f) + ',170 ' + (X(f) - 20) + ',200 ' + (X(f) + 20) + ',200', fill: GOLD, stroke: INK, strokeWidth: 3 }),
          h('g', { transform: 'rotate(' + (lift ? -6 * Math.min(1, t) : ang) + ' ' + X(f) + ' 166)' }, h('rect', { x: X(0) - 8, y: 160, width: 336, height: 12, rx: 4, fill: '#8a6f55', stroke: INK, strokeWidth: 2 }), ...[...Array(11)].map((_, i) => h('circle', { key: i, cx: X(i), cy: 166, r: 3, fill: '#f4f7fb' })),
            h('rect', { x: X(0) - 22, y: 160 - 14 * Wk - 4, width: 44, height: 14 * Wk, fill: '#7a8696', stroke: INK, strokeWidth: 2 }), h('text', { x: X(0), y: 160 - 14 * Wk / 2, textAnchor: 'middle', fontSize: 16, fontWeight: 900, fill: '#fff' }, Wk + ' kg'),
            h('rect', { x: X(10) - 18, y: 160 - 14 * Fk - 4, width: 36, height: 14 * Fk, fill: '#2563c9', stroke: INK, strokeWidth: 2 }), h('text', { x: X(10), y: 160 - 14 * Fk / 2, textAnchor: 'middle', fontSize: 15, fontWeight: 900, fill: '#fff' }, Fk + ' kg')),
          h('text', { x: 200, y: 30, textAnchor: 'middle', fontSize: 18, fontWeight: 900, fill: Math.abs(tq) < 0.01 ? OK : MUTE }, Wk + ' × ' + f + ' = ' + (Wk * f) + '   |   ' + Fk + ' × ' + (10 - f) + ' = ' + (Fk * (10 - f))))),
        h('input', { type: 'range', min: 1, max: 9, step: 1, value: f, onChange: e => { setF(Number(e.target.value)); setRun(false); setFb(null); }, style: { width: '100%', height: 36 } }),
        Row({}, Btn('⬆ Levantar', () => { setRun(true); ok1(p, setFb, Math.abs(tq) < 0.01, Math.abs(tq) < 0.01 ? 'Peso × distancia igual a los dos lados.' : 'Todavía se inclina: mueve el apoyo.'); }, { bg: OK })), Msg(fb));
    }

    // ===================== 9no · MOTORES Y L298N =====================
    function Cables(p) {
      const T = { bp: [40, 190, 'BAT +', BAD], bn: [40, 230, 'BAT −', INK], v: [190, 205, '12V', BAD], g: [190, 245, 'GND', INK], o1: [330, 90, 'OUT1', CYAN], o2: [330, 130, 'OUT2', CYAN], mp: [470, 80, 'M +', '#c25b00'], mn: [470, 140, 'M −', '#c25b00'] };
      const SOL = [['bp', 'v'], ['bn', 'g'], ['o1', 'mp'], ['o2', 'mn']], key = (a, b) => [a, b].sort().join('-');
      const [w, setW] = useState([]), [a, setA] = useState(null), [run, setRun] = useState(false), [fb, setFb] = useState(null), t = useTick(run);
      useReg(p, () => { setW(SOL.map(x => x.slice())); setA(null); setRun(false); });
      const tap = k => { setRun(false); setFb(null); if (!a) return setA(k); if (a === k) return setA(null); const kk = key(a, k), ex = w.findIndex(x => key(x[0], x[1]) === kk); setW(ex >= 0 ? w.filter((_, i) => i !== ex) : w.filter(x => x[0] !== a && x[1] !== a && x[0] !== k && x[1] !== k).concat([[a, k]])); setA(null); };
      const has = (x, y) => w.some(q => key(q[0], q[1]) === key(x, y)), corto = has('bp', 'g') || has('bn', 'v') || has('bp', 'bn'), pw = has('bp', 'v') && has('bn', 'g'), fwd = has('o1', 'mp') && has('o2', 'mn'), rev = has('o1', 'mn') && has('o2', 'mp');
      const estado = corto ? 'corto' : !pw ? 'sin' : fwd ? 'ok' : rev ? 'rev' : 'sinm', ang = run ? (estado === 'ok' ? t * 6 : estado === 'rev' ? -t * 6 : 0) : 0;
      return D({ display: 'flex', flexDirection: 'column', gap: 12 }, Big('🔌 Toca dos puntos para unirlos con un cable'),
        Card(Svg('0 0 560 290', {}, h('rect', { x: 10, y: 170, width: 70, height: 90, rx: 8, fill: '#2a2d33' }), h('text', { x: 45, y: 166, textAnchor: 'middle', fontSize: 14, fontWeight: 800 }, '🔋 Batería'), h('rect', { x: 150, y: 60, width: 200, height: 210, rx: 10, fill: '#c0392b' }), h('rect', { x: 210, y: 120, width: 70, height: 70, rx: 6, fill: '#1b1d20' }), h('text', { x: 245, y: 160, textAnchor: 'middle', fontSize: 13, fill: '#fff', fontWeight: 800 }, 'L298N'),
          h('g', { transform: 'translate(490,110)' }, h('rect', { x: -20, y: -40, width: 40, height: 80, rx: 8, fill: GOLD, stroke: INK, strokeWidth: 2 }), h('g', { transform: 'translate(40,0) rotate(' + (ang * 57) + ')' }, h('circle', { r: 30, fill: '#1b1d20' }), h('line', { x1: 0, y1: 0, x2: 26, y2: 0, stroke: GOLD, strokeWidth: 5 }))),
          ...w.map((q, i) => { const A = T[q[0]], Bq = T[q[1]], col = q.includes('bp') || q.includes('v') ? BAD : q.includes('bn') || q.includes('g') ? INK : CYAN; return h('path', { key: 'w' + i, d: 'M' + A[0] + ' ' + A[1] + ' C' + ((A[0] + Bq[0]) / 2) + ' ' + (A[1] + 40) + ',' + ((A[0] + Bq[0]) / 2) + ' ' + (Bq[1] + 40) + ',' + Bq[0] + ' ' + Bq[1], fill: 'none', stroke: col, strokeWidth: 6, strokeLinecap: 'round', opacity: 0.85 }); }),
          ...Object.entries(T).map(([k, q]) => h('g', { key: k, onClick: () => tap(k), style: { cursor: 'pointer', color: INK } }, h('circle', { cx: q[0], cy: q[1], r: a === k ? 15 : 12, fill: a === k ? GOLD : '#fff', stroke: p.apoyo ? q[3] : INK, strokeWidth: 4 }), h('text', { x: q[0] + (k[0] === 'm' ? -14 : 18), y: q[1] + 5, textAnchor: k[0] === 'm' ? 'end' : 'start', fontSize: 13, fontWeight: 900, fill: INK }, q[2]))),
          run && estado === 'corto' ? h('text', { x: 100, y: 140, fontSize: 34 }, '⚡💥') : null)),
        Row({}, Btn('▶ Probar: AVANZAR', () => { setRun(true); const ok = estado === 'ok'; ok1(p, setFb, ok, ok ? '¡El motor gira hacia adelante!' : estado === 'corto' ? '¡Cortocircuito! + y − juntos.' : estado === 'rev' ? 'Gira al revés: cambia los cables del motor.' : estado === 'sin' ? 'El L298N no tiene energía.' : 'El motor no está conectado.'); }, { bg: OK }), Btn('🗑 Borrar cables', () => { setW([]); setRun(false); setFb(null); }, { bg: '#fff', c: INK, bd: '#c3cdd9' })), Msg(fb));
    }
    const MOV = { av: ['⬆ Avanzar', [1, 0, 1, 0]], re: ['⬇ Retroceder', [0, 1, 0, 1]], iz: ['↰ Girar a la izquierda', [0, 1, 1, 0]], de: ['↱ Girar a la derecha', [1, 0, 0, 1]], pa: ['⏹ Parar', [0, 0, 0, 0]] };
    const Robot = (k, x, y, a, wl, wr) => h('g', { key: k, transform: 'translate(' + x + ',' + y + ') rotate(' + a + ')' }, h('rect', { x: -26, y: -32, width: 52, height: 64, rx: 10, fill: GOLD, stroke: INK, strokeWidth: 3 }), h('rect', { x: -38, y: -18, width: 12, height: 36, rx: 4, fill: wl ? (wl > 0 ? OK : BAD) : '#1b1d20' }), h('rect', { x: 26, y: -18, width: 12, height: 36, rx: 4, fill: wr ? (wr > 0 ? OK : BAD) : '#1b1d20' }), h('polygon', { points: '0,-44 -10,-30 10,-30', fill: NAVY }));
    function Mando(p) {
      const G = useGen(p, H => ({ seq: H.mez(['av', 're', 'iz', 'de']).slice(0, p.apoyo ? 2 : 3) }));
      const [r, setR] = useState(0), [io, setIo] = useState([0, 0, 0, 0]), [run, setRun] = useState(false), [fb, setFb] = useState(null), t = useTick(run), meta = G.seq[r];
      useReg(p, () => { const L = G.seq.length - 1; setR(L); setIo(MOV[G.seq[L]][1].slice()); setRun(false); setFb(null); });
      const mA = io[0] === io[1] ? 0 : io[0] ? 1 : -1, mB = io[2] === io[3] ? 0 : io[2] ? 1 : -1, tt = run ? Math.min(t, 1.5) : 0, ang = (mA - mB) * 50 * tt, v = (mA + mB) * 40 * tt;
      const ok = io.join('') === MOV[meta][1].join('');
      return D({ display: 'flex', flexDirection: 'column', gap: 12 }, Big('🎯 ' + MOV[meta][0] + '  (' + (r + 1) + '/' + G.seq.length + ')'),
        D({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,260px),1fr))', gap: 12 },
          Card(Svg('0 0 300 260', {}, h('rect', { width: 300, height: 260, fill: '#e6ecf3' }), Robot('r', 150 + v * Math.sin(ang * Math.PI / 180), 140 - v * Math.cos(ang * Math.PI / 180), ang, mA, mB))),
          Card(D({ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }, ...['IN1', 'IN2', 'IN3', 'IN4'].map((n, i) => h('button', { key: n, onClick: () => { const q = io.slice(); q[i] = q[i] ? 0 : 1; setIo(q); setRun(false); setFb(null); }, style: { border: '3px solid ' + (io[i] ? OK : '#c3cdd9'), background: io[i] ? '#e3f6ea' : '#fff', borderRadius: 14, padding: '14px 6px', fontWeight: 900, fontSize: 18, cursor: 'pointer', color: INK } }, n, h('div', { style: { fontSize: 26, color: io[i] ? OK : MUTE } }, io[i] ? 'HIGH' : 'LOW')))),
            D({ display: 'flex', justifyContent: 'space-around', marginTop: 8, fontWeight: 900, fontSize: 15 }, D({}, 'Motor izq: ' + (mA > 0 ? '⬆' : mA < 0 ? '⬇' : '⏹')), D({}, 'Motor der: ' + (mB > 0 ? '⬆' : mB < 0 ? '⬇' : '⏹'))))),
        Row({}, Btn('▶ Ejecutar', () => { setRun(true); ok1(p, setFb, ok, ok ? (r < G.seq.length - 1 ? '¡Bien! Pulsa Siguiente.' : '¡Lo lograste!') : 'Mira las ruedas: verde ⬆, rojo ⬇.', r === G.seq.length - 1); }, { bg: OK }), fb && fb.ok && r < G.seq.length - 1 ? Btn('Siguiente ➜', () => { setR(r + 1); setIo([0, 0, 0, 0]); setRun(false); setFb(null); }) : null), Msg(fb));
    }
    function Pwm(p) {
      const G = useGen(p, H => ({ pct: H.mez([25, 50, 75]).slice(0, 2) }));
      const [r, setR] = useState(0), [v, setV] = useState(0), [fb, setFb] = useState(null), t = useTick(true), pc = G.pct[r], meta = Math.round(255 * pc / 100), ok = Math.abs(v - meta) <= 8, duty = v / 255;
      useReg(p, () => { setR(1); setV(Math.round(255 * G.pct[1] / 100)); setFb(null); });
      const wave = []; for (let i = 0; i < 6; i++) { const x = 20 + i * 60; wave.push('M' + x + ' 90 V30 H' + (x + 60 * duty) + ' V90 H' + (x + 60)); }
      return D({ display: 'flex', flexDirection: 'column', gap: 12 }, Big('🎯 Pon el motor al ' + pc + ' % de velocidad (' + (r + 1) + '/2)'),
        Card(Svg('0 0 400 220', {}, h('rect', { x: 10, y: 20, width: 380, height: 80, rx: 8, fill: '#0f1720' }), h('path', { d: wave.join(' '), fill: 'none', stroke: '#7fe0a0', strokeWidth: 3 }), h('text', { x: 20, y: 120, fontSize: 15, fontWeight: 800, fill: INK }, 'Encendido ' + Math.round(duty * 100) + ' % del tiempo'),
          h('g', { transform: 'translate(300,170) rotate(' + (t * 900 * duty) + ')' }, h('circle', { r: 40, fill: '#1b1d20' }), ...[0, 60, 120].map(a => h('line', { key: a, x1: -36, y1: 0, x2: 36, y2: 0, stroke: GOLD, strokeWidth: 4, transform: 'rotate(' + a + ')' }))), h('text', { x: 90, y: 180, fontSize: 30, fontWeight: 900, fill: BLUE }, 'analogWrite(ENA, ' + v + ')'))),
        h('input', { type: 'range', min: 0, max: 255, step: 1, value: v, onChange: e => { setV(Number(e.target.value)); setFb(null); }, style: { width: '100%', height: 36 } }),
        Row({}, Btn('✔ Listo', () => ok1(p, setFb, ok, ok ? pc + ' % de 255 ≈ ' + meta + '.' : (v < meta ? 'Muy lento: sube el valor.' : 'Muy rápido: baja el valor.'), r === 1), { bg: OK }), fb && fb.ok && r === 0 ? Btn('Siguiente ➜', () => { setR(1); setFb(null); }) : null), Msg(fb));
    }
    function Garaje(p) {
      const N = 5, G = useGen(p, H => { for (;;) { const g = [H.int(0, 4), H.int(0, 2)], ob = [...Array(p.apoyo ? 1 : 3)].map(() => [H.int(0, 4), H.int(1, 3)]); if (ob.some(o => o[0] === g[0] && o[1] === g[1]) || ob.some(o => o[0] === 2 && o[1] === 4) || (g[0] === 2 && g[1] === 4)) continue; const seen = { '2,4': 1 }, Q = [[2, 4]]; while (Q.length) { const [x, y] = Q.shift(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx > 4 || ny > 4 || seen[nx + ',' + ny] || ob.some(o => o[0] === nx && o[1] === ny)) return; seen[nx + ',' + ny] = 1; Q.push([nx, ny]); }); } if (!seen[g[0] + ',' + g[1]] || Math.abs(g[0] - 2) + Math.abs(g[1] - 4) < 3) continue; return { g, ob }; } });
      const [prog, setProg] = useState([]), [k, setK] = useState(-1), [fb, setFb] = useState(null);
      const sim = pr => { let x = 2, y = 4, d = 0; const path = [[x, y, d]]; for (const c of pr) { if (c === 'F') { const nx = x + [0, 1, 0, -1][d], ny = y + [-1, 0, 1, 0][d]; if (nx < 0 || ny < 0 || nx >= N || ny >= N || G.ob.some(o => o[0] === nx && o[1] === ny)) { path.push([x, y, d, 'x']); return path; } x = nx; y = ny; } else d = (d + (c === 'R' ? 1 : 3)) % 4; path.push([x, y, d]); } return path; };
      const solve = () => { const Q = [[2, 4, 0, []]], seen = {}; while (Q.length) { const [x, y, d, pr] = Q.shift(); if (x === G.g[0] && y === G.g[1]) return pr; const s = x + ',' + y + ',' + d; if (seen[s] || pr.length > 18) continue; seen[s] = 1; ['F', 'L', 'R'].forEach(c => { const pa = sim(pr.concat([c])), l = pa[pa.length - 1]; if (!l[3]) Q.push([l[0], l[1], l[2], pr.concat([c])]); }); } return []; };
      useReg(p, () => { setProg(solve()); setK(-1); });
      useEffect(() => { if (k < 0) return; const pa = sim(prog); if (k >= pa.length - 1) { const l = pa[pa.length - 1], ok = !l[3] && l[0] === G.g[0] && l[1] === G.g[1]; ok1(p, setFb, ok, ok ? '¡Estacionado!' : l[3] ? '💥 Chocó: revisa el bloque marcado.' : 'No llegó al garaje.'); return; } const id = setTimeout(() => setK(k + 1), 450); return () => clearTimeout(id); }, [k]);
      const pa = sim(prog), cur = k >= 0 ? pa[Math.min(k, pa.length - 1)] : [2, 4, 0], C = 56;
      const ic = { F: '⬆', L: '↰', R: '↱' };
      return D({ display: 'flex', flexDirection: 'column', gap: 12 }, Big('🅿 Arma el programa para llegar al garaje'),
        D({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,260px),1fr))', gap: 12 },
          Card(Svg('0 0 ' + (N * C) + ' ' + (N * C), {}, ...[...Array(N * N)].map((_, i) => h('rect', { key: i, x: (i % N) * C, y: Math.floor(i / N) * C, width: C, height: C, fill: (i % N + Math.floor(i / N)) % 2 ? '#dfe6ee' : '#eef2f7' })),
            h('rect', { x: G.g[0] * C + 4, y: G.g[1] * C + 4, width: C - 8, height: C - 8, rx: 8, fill: '#bfeec9', stroke: OK, strokeWidth: 3, strokeDasharray: '6 4' }), h('text', { x: G.g[0] * C + C / 2, y: G.g[1] * C + C / 2 + 8, textAnchor: 'middle', fontSize: 24 }, '🅿'),
            ...G.ob.map((o, i) => h('text', { key: 'o' + i, x: o[0] * C + C / 2, y: o[1] * C + C / 2 + 10, textAnchor: 'middle', fontSize: 30 }, '📦')),
            h('g', { transform: 'translate(' + (cur[0] * C + C / 2) + ',' + (cur[1] * C + C / 2) + ') scale(0.6)' }, Robot('r', 0, 0, cur[2] * 90, 0, 0)), cur[3] ? h('text', { x: cur[0] * C + C / 2, y: cur[1] * C + 14, textAnchor: 'middle', fontSize: 22 }, '💥') : null)),
          Card(D({ display: 'flex', flexWrap: 'wrap', gap: 6, minHeight: 60, background: '#fff', borderRadius: 12, padding: 8, border: '2px dashed #c3cdd9' }, prog.length ? null : D({ color: MUTE, fontWeight: 800 }, 'Tu programa…'), ...prog.map((c, i) => h('button', { key: i, onClick: () => { setProg(prog.filter((_, j) => j !== i)); setK(-1); setFb(null); }, style: { width: 44, height: 44, borderRadius: 10, border: 'none', fontSize: 22, fontWeight: 900, background: k - 1 === i ? GOLD : NAVY, color: k - 1 === i ? INK : '#fff', cursor: 'pointer', color: INK } }, ic[c]))),
            Row({ marginTop: 10 }, ...['F', 'L', 'R'].map(c => Btn(ic[c] + (c === 'F' ? ' Avanzar' : c === 'L' ? ' Izquierda' : ' Derecha'), () => { if (prog.length < 20) setProg(prog.concat([c])); setK(-1); setFb(null); }, { k: c, bg: '#fff', c: INK, bd: '#c3cdd9', pad: '8px 12px', fs: 15 }))))),
        Row({}, Btn('▶ Ejecutar', () => { setFb(null); setK(0); }, { dis: !prog.length, bg: OK }), Btn('🗑 Borrar', () => { setProg([]); setK(-1); setFb(null); }, { bg: '#fff', c: INK, bd: '#c3cdd9' })), Msg(fb));
    }
    function Seguidor(p) {
      const CASOS = [['B', 'B'], ['N', 'B'], ['B', 'N'], ['N', 'N']], OPS = [['av', '⬆'], ['iz', '↰'], ['de', '↱'], ['pa', '⏹']], SOL = ['av', 'iz', 'de', 'pa'];
      const [t2, setT2] = useState({}), [run, setRun] = useState(false), [fb, setFb] = useState(null), t = useTick(run);
      useReg(p, () => { setT2({ 0: 'av', 1: 'iz', 2: 'de', 3: 'pa' }); setRun(false); });
      const bad = CASOS.findIndex((_, i) => !(t2[i] === SOL[i] || (i === 3 && t2[i] === 'av'))), ok = bad < 0, s = run ? Math.min(1, t / 4) : 0;
      const path = 'M60 220 C 60 120, 150 60, 220 110 S 340 200, 340 40', exitT = 0.35;
      const pos = (() => { if (!run) return [60, 220, 0]; const tt = ok ? s : Math.min(s, exitT); const pts = [[60, 220], [60, 140], [150, 60], [220, 110], [300, 170], [340, 120], [340, 40]], u = tt * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(u)), f = u - i, A = pts[i], Bq = pts[i + 1], x = A[0] + (Bq[0] - A[0]) * f, y = A[1] + (Bq[1] - A[1]) * f, ang = Math.atan2(Bq[0] - A[0], A[1] - Bq[1]) * 57; return !ok && s > exitT ? [x + (s - exitT) * 160, y, ang] : [x, y, ang]; })();
      return D({ display: 'flex', flexDirection: 'column', gap: 12 }, Big('〰 ¿Qué hace el robot en cada caso?'),
        D({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,260px),1fr))', gap: 12 },
          Card(Svg('0 0 400 260', {}, h('rect', { width: 400, height: 260, fill: '#fff' }), h('path', { d: path, fill: 'none', stroke: '#111', strokeWidth: 16, strokeLinecap: 'round' }), h('g', { transform: 'scale(0.55) translate(' + (pos[0] / 0.55) + ',' + (pos[1] / 0.55) + ')' }, Robot('r', 0, 0, pos[2], 0, 0)))),
          Card(...CASOS.map((c, i) => D({ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 0', borderBottom: '1px solid #dde3f0' }, D({ display: 'flex', gap: 4 }, ...c.map((x, j) => D({ key: j, width: 34, height: 34, borderRadius: 17, background: x === 'N' ? '#111' : '#fff', border: '3px solid ' + (run && bad === i ? BAD : '#9aa6b8') }))), D({ fontSize: 13, color: MUTE, width: 70 }, ['ninguno ve', 'izq. ve', 'der. ve', 'los dos'][i] + ' negro'),
            ...OPS.map(([k, ic]) => h('button', { key: k, onClick: () => { setT2(Object.assign({}, t2, { [i]: k })); setRun(false); setFb(null); }, style: { width: 42, height: 42, borderRadius: 10, border: '3px solid ' + (t2[i] === k ? GOLD : '#c3cdd9'), background: t2[i] === k ? '#fff6d1' : '#fff', fontSize: 20, cursor: 'pointer', color: INK } }, ic)))))),
        Row({}, Btn('▶ Probar en la pista', () => { setRun(true); ok1(p, setFb, ok, ok ? '¡Sigue la línea!' : 'Se salió: revisa el caso marcado en rojo.'); }, { dis: Object.keys(t2).length < 4, bg: OK })), Msg(fb));
    }
    function Carrera(p) {
      const G = useGen(p, H => ({ vmax: H.pick([20, 25, 30, 40]), D: H.pick([60, 75, 90, 120]) }));
      const [pw, setPw] = useState(128), [tm, setTm] = useState(2), [run, setRun] = useState(false), [fb, setFb] = useState(null), t = useTick(run);
      useReg(p, () => { const tt = Math.max(1, Math.min(6, Math.round(G.D / G.vmax))); setTm(tt); setPw(Math.round(G.D / tt / G.vmax * 255)); });
      const d = G.vmax * pw / 255 * tm, ok = Math.abs(d - G.D) <= 6, cur = run ? Math.min(d, G.vmax * pw / 255 * t) : 0, X = cm => 30 + cm * 2.6;
      return D({ display: 'flex', flexDirection: 'column', gap: 12 }, Big('🏁 Detén el robot en la zona verde'),
        Card(Svg('0 0 420 170', {}, h('rect', { x: 20, y: 70, width: 390, height: 60, fill: '#3a3f47' }), h('rect', { x: X(G.D - 6), y: 70, width: X(G.D + 6) - X(G.D - 6), height: 60, fill: OK, opacity: 0.6 }), ...[0, 50, 100, 150].map(c => h('text', { key: c, x: X(c), y: 150, textAnchor: 'middle', fontSize: 13, fontWeight: 800 }, c + ' cm')),
          h('g', { transform: 'translate(' + X(cur) + ',100) rotate(90) scale(0.5)' }, Robot('r', 0, 0, 0, run ? 1 : 0, run ? 1 : 0)), h('text', { x: 20, y: 40, fontSize: 15, fontWeight: 800, fill: INK }, 'A 255 el robot recorre ' + G.vmax + ' cm por segundo'))),
        D({ fontWeight: 900 }, '⚡ Velocidad (PWM): ' + pw), h('input', { type: 'range', min: 0, max: 255, value: pw, onChange: e => { setPw(Number(e.target.value)); setRun(false); setFb(null); }, style: { width: '100%', height: 32 } }),
        D({ fontWeight: 900 }, '⏱ Tiempo: ' + tm + ' s'), h('input', { type: 'range', min: 1, max: 6, step: 0.5, value: tm, onChange: e => { setTm(Number(e.target.value)); setRun(false); setFb(null); }, style: { width: '100%', height: 32 } }),
        Row({}, Btn('▶ Arrancar', () => { setRun(true); ok1(p, setFb, ok, ok ? 'Recorrió ' + d.toFixed(0) + ' cm.' : 'Recorrió ' + d.toFixed(0) + ' cm: ' + (d < G.D ? 'le faltó.' : 'se pasó.')); }, { bg: OK })), Msg(fb));
    }

    // ===================== 10mo · MEDIDAS =====================
    function Calib(p) {
      const G = useGen(p, H => ({ w: H.int(12, 48) + H.int(0, 9) / 10 }));
      const ent = Math.floor(G.w + 1e-6), dec = Math.round((G.w - ent) * 10);
      const [jaw, setJaw] = useState(60), [paso, setPaso] = useState(0), [sE, setSE] = useState(null), [sD, setSD] = useState(null), [fb, setFb] = useState(null), cerrado = Math.abs(jaw - G.w) < 0.01;
      useReg(p, () => { setJaw(G.w); setSE(ent); setSD(dec); setPaso(2); });
      const S = 9, x0 = 60;
      return D({ display: 'flex', flexDirection: 'column', gap: 12 }, Big(paso === 0 ? '① Cierra el calibrador sobre la pieza' : paso === 1 ? '② Toca la raya de ARRIBA antes del 0' : '③ Toca la raya de ABAJO que está en línea'),
        Card(Svg('0 0 600 140', {}, h('rect', { x: 20, y: 40, width: 560, height: 26, fill: '#c9d3de', stroke: INK }), ...[...Array(61)].map((_, i) => h('line', { key: i, x1: x0 + i * S, y1: 40, x2: x0 + i * S, y2: i % 10 ? 50 : 58, stroke: INK, strokeWidth: 1.4 })), ...[0, 10, 20, 30, 40, 50, 60].map(c => h('text', { key: 't' + c, x: x0 + c * S, y: 34, textAnchor: 'middle', fontSize: 12, fontWeight: 800 }, c)),
          h('rect', { x: x0 - 12, y: 40, width: 12, height: 80, fill: '#7a8696' }), h('rect', { x: x0, y: 78, width: G.w * S, height: 34, fill: '#f2a23a', stroke: INK, strokeWidth: 2 }), h('rect', { x: x0 + jaw * S, y: 40, width: 12, height: 80, fill: BLUE, opacity: 0.9 }), h('rect', { x: x0 + jaw * S, y: 66, width: 100, height: 14, fill: BLUE, opacity: 0.5 }))),
        paso === 0 ? h('input', { type: 'range', min: 0, max: 60, step: 0.1, value: jaw, onChange: e => { const v = Math.max(G.w, Number(e.target.value)); setJaw(v); }, style: { width: '100%', height: 36 } }) : null,
        paso === 0 ? Row({}, Btn('✔ Ya está cerrado', () => { if (cerrado) { setPaso(1); setFb(null); } else setFb({ ok: false, t: 'Todavía hay espacio: sigue cerrando.' }); }, { bg: OK })) : null,
        paso >= 1 ? Card(Svg('0 0 600 200', {}, h('rect', { x: 0, y: 0, width: 600, height: 200, fill: '#fff' }),
          ...[...Array(15)].map((_, i) => { const m = ent - 2 + i, x = 60 + (m - (ent - 2)) * 40, on = sE === m; return m < 0 ? null : h('g', { key: 'm' + i, onClick: () => { if (paso === 1) { setSE(m); setFb(null); } }, style: { cursor: paso === 1 ? 'pointer' : 'default' } }, h('rect', { x: x - 14, y: 10, width: 28, height: 80, fill: 'transparent' }), h('line', { x1: x, y1: 30, x2: x, y2: 90, stroke: on ? GOLD : INK, strokeWidth: on ? 6 : 3 }), h('text', { x, y: 24, textAnchor: 'middle', fontSize: 15, fontWeight: 900 }, m)); }),
          ...[...Array(11)].map((_, k) => { const x = 60 + (G.w - (ent - 2)) * 40 + k * 0.9 * 40, on = sD === k; return h('g', { key: 'n' + k, onClick: () => { if (paso === 2) { setSD(k); setFb(null); } }, style: { cursor: paso === 2 ? 'pointer' : 'default' } }, h('rect', { x: x - 12, y: 95, width: 24, height: 95, fill: 'transparent' }), h('line', { x1: x, y1: 95, x2: x, y2: 150, stroke: on ? GOLD : BLUE, strokeWidth: on ? 6 : 3 }), h('text', { x, y: 172, textAnchor: 'middle', fontSize: 15, fontWeight: 900, fill: BLUE }, k)); }),
          h('line', { x1: 0, y1: 92, x2: 600, y2: 92, stroke: MUTE, strokeDasharray: '4 4' }))) : null,
        paso === 1 ? Row({}, Btn('✔ Elegido', () => { if (sE === ent) { setPaso(2); setFb({ ok: true, t: ent + ' milímetros enteros.' }); } else ok1(p, setFb, false, 'Debe ser la última raya ANTES del 0 azul.'); }, { dis: sE == null, bg: OK })) : null,
        paso === 2 ? Row({}, Big(ent + ' + 0,' + (sD == null ? '?' : sD) + ' = ' + (sD == null ? '?' : (ent + sD / 10).toFixed(1).replace('.', ',')) + ' mm', NAVY), Btn('✔ Medir', () => ok1(p, setFb, sD === dec, sD === dec ? 'La pieza mide ' + G.w.toFixed(1).replace('.', ',') + ' mm.' : 'Busca la raya azul que queda en línea recta con una negra.'), { dis: sD == null, bg: OK })) : null, Msg(fb));
    }
    function Regla(p) {
      const G = useGen(p, H => ({ L: H.int(25, 95), off: H.int(8, 30) }));
      const [x, setX] = useState(G.off), [sel, setSel] = useState(null), [fb, setFb] = useState(null), S = 5;
      useReg(p, () => { setX(0); setSel(G.L); });
      return D({ display: 'flex', flexDirection: 'column', gap: 12 }, Big(x !== 0 ? '① Arrastra la pieza hasta el 0' : '② Toca la raya donde termina la pieza'),
        Card(Svg('0 0 620 150', {}, h('rect', { x: 20, y: 60, width: 580, height: 50, fill: '#f6e7b4', stroke: INK }), ...[...Array(111)].map((_, i) => h('g', { key: i, onClick: () => { if (x === 0) { setSel(i); setFb(null); } }, style: { cursor: x === 0 ? 'pointer' : 'default' } }, h('rect', { x: 30 + i * S - 2.5, y: 60, width: 5, height: 50, fill: 'transparent' }), h('line', { x1: 30 + i * S, y1: 60, x2: 30 + i * S, y2: 60 + (i % 10 ? i % 5 ? 10 : 16 : 24), stroke: sel === i ? BAD : INK, strokeWidth: sel === i ? 3 : 1.2 }))), ...[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110].map(c => h('text', { key: 't' + c, x: 30 + c * S, y: 100, textAnchor: 'middle', fontSize: 12, fontWeight: 800 }, c)),
          h('rect', { x: 30 + x * S, y: 22, width: G.L * S, height: 34, rx: 4, fill: '#7cc4ff', stroke: INK, strokeWidth: 2 }))),
        x !== 0 ? h('input', { type: 'range', min: 0, max: 40, step: 1, value: x, onChange: e => setX(Number(e.target.value)), style: { width: '100%', height: 36 } }) : null,
        x === 0 ? Row({}, Big((sel == null ? '?' : sel) + ' mm', NAVY), Btn('✔ Medir', () => ok1(p, setFb, sel === G.L, sel === G.L ? 'Mide ' + G.L + ' mm = ' + (G.L / 10).toString().replace('.', ',') + ' cm.' : 'Toca exactamente donde termina la pieza azul.'), { dis: sel == null, bg: OK })) : null, Msg(fb));
    }
    function Escala(p) {
      const G = useGen(p, H => { const e = H.pick([[1, 2], [2, 1], [1, 5], [1, 4]]); return { e, L: e[0] > e[1] ? H.pick([20, 25, 30, 40]) : H.pick([80, 100, 120, 160, 200]) }; });
      const meta = G.L * G.e[0] / G.e[1], [v, setV] = useState(Math.round(meta * (0.4 + 0.1 * (G.L % 3)) + 10)), [fb, setFb] = useState(null);
      useReg(p, () => setV(meta));
      return D({ display: 'flex', flexDirection: 'column', gap: 12 }, Big('📐 Dibuja la pieza a escala ' + G.e[0] + ':' + G.e[1]),
        D({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,260px),1fr))', gap: 12 },
          Card(D({ fontWeight: 900, color: MUTE, textAlign: 'center' }, 'Pieza real'), Svg('0 0 260 90', {}, h('rect', { x: 20, y: 30, width: 220, height: 30, rx: 6, fill: '#f2a23a', stroke: INK, strokeWidth: 2 }), h('text', { x: 130, y: 22, textAnchor: 'middle', fontSize: 18, fontWeight: 900 }, G.L + ' mm'))),
          Card(D({ fontWeight: 900, color: MUTE, textAlign: 'center' }, 'Tu dibujo en el papel'), Svg('0 0 260 90', {}, h('rect', { x: 0, y: 0, width: 260, height: 90, fill: '#fff' }), ...[...Array(26)].map((_, i) => h('line', { key: i, x1: i * 10, y1: 0, x2: i * 10, y2: 90, stroke: '#e3e9f0' })), h('rect', { x: 20, y: 30, width: Math.min(230, v * 220 / Math.max(G.L, meta)), height: 30, rx: 6, fill: '#7cc4ff', stroke: INK, strokeWidth: 2 }), h('text', { x: 130, y: 22, textAnchor: 'middle', fontSize: 18, fontWeight: 900, fill: BLUE }, v + ' mm')))),
        h('input', { type: 'range', min: 1, max: Math.max(G.L, meta) * 1.2, step: 1, value: v, onChange: e => { setV(Number(e.target.value)); setFb(null); }, style: { width: '100%', height: 36 } }),
        Row({}, Btn('✔ Listo', () => ok1(p, setFb, Math.abs(v - meta) < 0.6, Math.abs(v - meta) < 0.6 ? G.L + ' × ' + G.e[0] + ' ÷ ' + G.e[1] + ' = ' + meta + ' mm' : G.e[0] < G.e[1] ? 'Escala ' + G.e[0] + ':' + G.e[1] + ' = el dibujo es ' + G.e[1] + ' veces más PEQUEÑO.' : 'Escala ' + G.e[0] + ':' + G.e[1] + ' = el dibujo es ' + G.e[0] + ' veces más GRANDE.'), { bg: OK })), Msg(fb));
    }
    function Vistas(p) {
      const M = window.MED, G = useGen(p, H => { const mk = () => [0, 1, 2].map(() => [0, 1, 2].map(() => H.int(0, 3))); let hm; do { hm = mk(); } while (hm.flat().filter(x => x).length < 4); return { hm, orden: H.mez(['frontal', 'superior', 'lateral']), d: [mk(), mk()] }; });
      const [r, setR] = useState(0), [rot, setRot] = useState(-35), [pit, setPit] = useState(28), [sel, setSel] = useState(null), [fb, setFb] = useState(null), c = G.orden[r];
      const ops = useState(() => { const o = {}; ['frontal', 'superior', 'lateral'].forEach((k, i) => { o[k] = HH(rng(p.seed + k)).mez([{ hm: G.hm, ok: true }, { hm: G.d[0], ok: false }, { hm: G.hm, ok: false, otra: k === 'frontal' ? 'lateral' : 'frontal' }]); }); return o; })[0][c];
      useReg(p, () => { setR(2); setSel(null); setFb(null); setTimeout(() => setSel('auto'), 0); });
      useEffect(() => { if (sel === 'auto') setSel(ops.findIndex(o => o.ok)); }, [sel, r]);
      const COL = { frontal: '#bfeef7', superior: '#e2d8ff', lateral: '#fff0b8' }, VW = { frontal: [0, 0], lateral: [-90, 0], superior: [0, 90] };
      if (!M || !M.svg || !M.svg.iso3) return Big('Cargando…');
      return D({ display: 'flex', flexDirection: 'column', gap: 12 }, Big('👁 ¿Cuál es la VISTA ' + c.toUpperCase() + '? (' + (r + 1) + '/3)'),
        D({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,280px),1fr))', gap: 12 },
          Card(h('div', { dangerouslySetInnerHTML: { __html: M.svg.iso3(G.hm, rot, pit) } }), Row({}, Btn('↺', () => setRot(rot - 30), { bg: '#fff', c: INK, bd: '#c3cdd9', pad: '6px 14px' }), Btn('↻', () => setRot(rot + 30), { bg: '#fff', c: INK, bd: '#c3cdd9', pad: '6px 14px' }), (p.apoyo || p.doc) ? Btn('👁 Mirar así', () => { setRot(VW[c][0]); setPit(VW[c][1]); }, { bg: GOLD, c: INK }) : null, Btn('3D', () => { setRot(-35); setPit(28); }, { bg: '#fff', c: INK, bd: '#c3cdd9', pad: '6px 14px' }))),
          Card(Row({}, ...ops.map((o, i) => h('button', { key: i, onClick: () => { setSel(i); setFb(null); }, style: { border: '4px solid ' + (sel === i ? GOLD : '#c3cdd9'), borderRadius: 14, background: '#fff', padding: 6, width: 110, cursor: 'pointer', color: INK }, dangerouslySetInnerHTML: { __html: M.svg.vista(o.hm, o.otra || c, { w: 92, col: COL[c] }) } }))))),
        Row({}, Btn('✔ Comprobar', () => { const ok = sel != null && ops[sel].ok; ok1(p, setFb, ok, ok ? (r < 2 ? '¡Correcto! Pulsa Siguiente.' : '¡Correcto!') : 'Gira la pieza y mírala desde ese lado.', r === 2); }, { dis: sel == null, bg: OK }), fb && fb.ok && r < 2 ? Btn('Siguiente ➜', () => { setR(r + 1); setSel(null); setFb(null); }) : null), Msg(fb));
    }
    function Cotas(p) {
      const G = useGen(p, H => { const A = H.int(4, 9) * 10, Bh = H.int(3, 6) * 10, c = H.int(2, Math.floor(A / 10) - 2) * 10, d = H.int(1, Math.floor(Bh / 10) - 1) * 10; return { A, Bh, c, d, chips: H.mez([A, Bh, c, d]) }; });
      const SL = [['A', 'largo total', G.A], ['B', 'alto total', G.Bh], ['C', 'largo del escalón', G.c], ['D', 'alto del escalón', G.d]];
      const [as, setAs] = useState({}), [chip, setChip] = useState(null), [fb, setFb] = useState(null);
      useReg(p, () => { const o = {}; SL.forEach(s => { o[s[0]] = s[2]; }); setAs(o); });
      const val = k => as[k], s = 3, ox = 60, oy = 220, A = val('A') || G.A, Bh = val('B') || G.Bh, c = val('C') || G.c, d = val('D') || G.d;
      const ghost = [[0, 0], [G.A, 0], [G.A, G.d], [G.c, G.d], [G.c, G.Bh], [0, G.Bh]], shp = [[0, 0], [A, 0], [A, d], [c, d], [c, Bh], [0, Bh]], pt = q => q.map(([x, y]) => (ox + x * s * 0.9) + ',' + (oy - y * s * 0.9)).join(' ');
      const slot = (k, x, y) => h('g', { key: k, onClick: () => { if (chip != null) { setAs(Object.assign({}, as, { [k]: chip })); setChip(null); setFb(null); } }, style: { cursor: chip != null ? 'pointer' : 'default' } }, h('rect', { x: x - 28, y: y - 16, width: 56, height: 30, rx: 8, fill: as[k] ? '#fff6d1' : '#fff', stroke: chip != null ? GOLD : MUTE, strokeWidth: 3, strokeDasharray: as[k] ? 'none' : '5 4' }), h('text', { x, y: y + 6, textAnchor: 'middle', fontSize: 15, fontWeight: 900 }, as[k] || k));
      const X = v => ox + v * s * 0.9, Y = v => oy - v * s * 0.9;
      return D({ display: 'flex', flexDirection: 'column', gap: 12 }, Big('🏷 Toca un número y luego su lugar en el plano'),
        Card(Svg('0 0 460 290', {}, h('polygon', { points: pt(ghost), fill: 'none', stroke: '#9aa6b8', strokeWidth: 2, strokeDasharray: '6 5' }), h('polygon', { points: pt(shp), fill: 'rgba(124,196,255,.45)', stroke: INK, strokeWidth: 3 }),
          slot('A', (X(0) + X(G.A)) / 2, oy + 30), slot('B', ox - 34, (Y(0) + Y(G.Bh)) / 2), slot('C', (X(0) + X(G.c)) / 2, Y(G.Bh) - 22), slot('D', X(G.A) + 36, (Y(0) + Y(G.d)) / 2))),
        Row({}, ...G.chips.map((n, i) => Btn(n + ' mm', () => setChip(n), { k: 'c' + i, bg: chip === n ? GOLD : NAVY, c: chip === n ? INK : '#fff' }))),
        Row({}, Btn('✔ Comprobar', () => { const bad = SL.filter(q => as[q[0]] !== q[2]); ok1(p, setFb, !bad.length, !bad.length ? '¡El plano coincide con la pieza!' : 'La pieza celeste no coincide con la línea punteada: revisa ' + bad.map(q => q[0]).join(', ') + '.'); }, { dis: Object.keys(as).length < 4, bg: OK })), Msg(fb));
    }
    function Encaje(p) {
      const G = useGen(p, H => ({ ds: H.mez([3, 4, 5, 6, 8]).slice(0, 2) }));
      const [r, setR] = useState(0), d = G.ds[r], [v, setV] = useState(d - 0.6), [run, setRun] = useState(false), [fb, setFb] = useState(null), t = useTick(run);
      useReg(p, () => { setR(1); setV(Math.round((G.ds[1] + 0.2) * 10) / 10); setRun(false); setFb(null); });
      const hol = Math.round((v - d) * 10) / 10, res = hol < 0.1 ? 'chico' : hol > 0.4 ? 'grande' : 'ok', K = 16;
      const pinY = run ? (res === 'chico' ? 40 + Math.min(30, t * 60) - (t > 0.5 ? Math.min(30, (t - 0.5) * 60) : 0) : 40 + Math.min(70, t * 80)) : 40, wob = run && res === 'grande' && t > 0.9 ? Math.sin(t * 20) * 6 : 0;
      return D({ display: 'flex', flexDirection: 'column', gap: 12 }, Big('🔩 El eje mide ' + d + ' mm: ¿de cuánto haces el agujero? (' + (r + 1) + '/2)'),
        Card(Svg('0 0 300 240', {}, h('rect', { x: 40, y: 120, width: 220, height: 90, fill: '#9aa6b8', stroke: INK, strokeWidth: 2 }), h('rect', { x: 150 - v * K / 2, y: 120, width: v * K, height: 90, fill: '#f4f7fb', stroke: INK, strokeWidth: 2 }),
          h('g', { transform: 'translate(' + wob + ',0)' }, h('rect', { x: 150 - d * K / 2, y: pinY - 60, width: d * K, height: 100, rx: 4, fill: '#f2a23a', stroke: INK, strokeWidth: 2 })), h('text', { x: 150, y: 232, textAnchor: 'middle', fontSize: 16, fontWeight: 900, fill: BLUE }, 'Agujero: ' + v.toFixed(1).replace('.', ',') + ' mm'),
          run ? h('text', { x: 150, y: 24, textAnchor: 'middle', fontSize: 20, fontWeight: 900, fill: res === 'ok' ? OK : BAD }, res === 'ok' ? '¡Clic! Encaja' : res === 'chico' ? '✋ No entra' : '〰 Baila') : null)),
        h('input', { type: 'range', min: d - 1, max: d + 1.5, step: 0.1, value: v, onChange: e => { setV(Number(e.target.value)); setRun(false); setFb(null); }, style: { width: '100%', height: 36 } }),
        Row({}, Btn('▶ Encajar', () => { setRun(true); ok1(p, setFb, res === 'ok', res === 'ok' ? 'Holgura de ' + hol.toFixed(1).replace('.', ',') + ' mm: perfecto para imprimir en 3D.' : res === 'chico' ? 'El agujero es más pequeño que el eje.' : 'Sobra mucho espacio: se mueve.', r === 1); }, { bg: OK }), fb && fb.ok && r === 0 ? Btn('Siguiente ➜', () => { setR(1); setV(G.ds[1] - 0.6); setRun(false); setFb(null); }) : null), Msg(fb));
    }

    make.c = { Tren, Sentido, Vueltas, Fuerza, Poleas, Palanca, Cables, Mando, Pwm, Garaje, Seguidor, Carrera, Calib, Regla, Escala, Vistas, Cotas, Encaje };
    return make.c;
  }
  const M8 = [['Tren', 'Conecta los engranajes', '⚙️', '#f2a23a'], ['Sentido', '¿Hacia dónde gira?', '🔄', '#f2a23a'], ['Vueltas', 'Cuenta las vueltas', '🔢', '#f2a23a'], ['Fuerza', '¿Fuerza o rapidez?', '💪', '#f2a23a'], ['Poleas', 'Poleas y correa', '🎡', '#f2a23a'], ['Palanca', 'Equilibra la palanca', '⚖️', '#f2a23a']];
  const M9 = [['Cables', 'Conecta el L298N', '🔌', '#2563c9'], ['Mando', 'Controla el robot', '🎮', '#2563c9'], ['Pwm', 'Velocidad PWM', '📶', '#2563c9'], ['Garaje', 'Estaciona el robot', '🅿️', '#2563c9'], ['Seguidor', 'Seguidor de línea', '〰️', '#2563c9'], ['Carrera', 'Carrera exacta', '🏁', '#2563c9']];
  const M10 = [['Regla', 'Mide con la regla', '📏', '#11a5c9'], ['Calib', 'Usa el calibrador', '🔧', '#11a5c9'], ['Escala', 'Dibuja a escala', '📐', '#11a5c9'], ['Vistas', 'Vistas de la pieza', '🧊', '#11a5c9'], ['Cotas', 'Pon las cotas', '🏷️', '#11a5c9'], ['Encaje', 'Encaje perfecto', '🔩', '#11a5c9']];
  window.INV = { make, MAQ: { '8vo': M8, '9no': M9, '10mo': M10 }, TIT: { '8vo': 'Fábrica de juguetes', '9no': 'Pista de robots', '10mo': 'Taller de precisión' } };
})();
