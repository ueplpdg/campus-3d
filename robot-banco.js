// Taller de Inventos · 9no · laboratorio del robot: cableado L298N, PWM con osciloscopio y seguidor de línea simulado.
// Reemplaza las máquinas 'Cables', 'Pwm' y 'Seguidor' (mismos ids: se conserva el avance).
(function () {
  function boot() {
  const INV = window.INV; if (!INV || INV.ROBOT) return;
  const hs = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = seed => { let a = hs(seed) || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const ronda = seed => { const m = String(seed).match(/r(\d)/); return m ? +m[1] : 1; };

  // ---------- seguidor: pista y simulación (sin React, se puede probar) ----------
  function pista(seed) {
    const r = rng(seed + 'pista'), a = 0.08 + r() * 0.1, b = 0.05 + r() * 0.07, p1 = r() * 6.28, p2 = r() * 6.28, cx = 330, cy = 200, RX = 230, RY = 125, pts = [];
    for (let i = 0; i < 260; i++) { const f = i / 260 * Math.PI * 2, k = 1 + a * Math.sin(2 * f + p1) + b * Math.sin(3 * f + p2); pts.push([cx + RX * k * Math.cos(f), cy + RY * k * Math.sin(f)]); }
    return pts;
  }
  function distPista(P, x, y, hint) {
    let best = 1e9, bi = 0; const n = P.length, range = hint == null ? n : 40, st = hint == null ? 0 : hint - 20;
    for (let k = 0; k < range; k++) { const i = ((st + k) % n + n) % n, A = P[i], B = P[(i + 1) % n], dx = B[0] - A[0], dy = B[1] - A[1], L = dx * dx + dy * dy, t = Math.max(0, Math.min(1, ((x - A[0]) * dx + (y - A[1]) * dy) / L)), qx = A[0] + t * dx - x, qy = A[1] + t * dy - y, d = qx * qx + qy * qy; if (d < best) { best = d; bi = i; } }
    return { d: Math.sqrt(best), i: bi };
  }
  const W_LINEA = 16, SENS_F = 20, SENS_L = 11;
  const ACC = { ad: 'Adelante', iz: 'Girar a la izquierda', de: 'Girar a la derecha', pa: 'Parar' };
  function lecturas(seed, RR) { const r = rng(seed + 'ir'), R = RR || ronda(seed); if (R >= 3) { const bl = 520 + Math.round(r() * 120), ne = 260 + Math.round(r() * 70); return { bl, ne, nota: 'Hoy el laboratorio está con poca luz: los valores cambiaron.' }; } return { bl: 820 + Math.round(r() * 120), ne: 90 + Math.round(r() * 90), nota: '' }; }
  function simSeguidor(seed, cfg, maxT, RR) {
    const P = pista(seed), L = lecturas(seed, RR), r = rng(seed + 'ruido');
    const A0 = P[0], A1 = P[3]; let x = A0[0], y = A0[1], th = Math.atan2(A1[1] - A0[1], A1[0] - A0[0]), hint = 0, prog = 0, fuera = 0, quieto = 0, t = 0; const dt = 1 / 60, trail = [];
    const leer = (sx, sy) => { const dd = distPista(P, sx, sy, hint).d, base = dd < W_LINEA / 2 ? L.ne : L.bl; return base + Math.round((r() - 0.5) * 60); };
    while (t < (maxT || 45)) {
      const lx = x + SENS_F * Math.cos(th) + SENS_L * Math.sin(th), ly = y + SENS_F * Math.sin(th) - SENS_L * Math.cos(th);
      const rx = x + SENS_F * Math.cos(th) - SENS_L * Math.sin(th), ry = y + SENS_F * Math.sin(th) + SENS_L * Math.cos(th);
      const vl = leer(lx, ly), vr = leer(rx, ry), nl = vl < cfg.umbral, nr = vr < cfg.umbral;
      // izquierda del robot = lado (-sin, cos) en coordenadas de pantalla con y hacia abajo → es su derecha visual; usamos convención: sensor "izq" = el de la izquierda del robot mirando hacia adelante
      const caso = (nl ? 'N' : 'B') + (nr ? 'N' : 'B'), act = cfg.reglas[caso] || 'pa';
      let v = 0, w = 0; if (act === 'ad') v = 70; else if (act === 'iz') { v = 30; w = -2.8; } else if (act === 'de') { v = 30; w = 2.8; }
      th += w * dt; x += v * Math.cos(th) * dt; y += v * Math.sin(th) * dt;
      const D = distPista(P, x, y, hint); const di = ((D.i - hint) % P.length + P.length) % P.length; if (di < P.length / 2) prog += di; else prog -= P.length - di; hint = D.i;
      if (D.d > 34) fuera += dt; else fuera = 0; if (v === 0) quieto += dt; else quieto = 0;
      if (trail.length === 0 || t * 60 % 3 < 1) trail.push([x, y, D.d > 34]);
      t += dt;
      if (prog >= P.length) return { ok: true, t, trail, prog: 1, vl, vr, L };
      if (fuera > 0.4) return { ok: false, por: 'fuera', t, trail, prog: prog / P.length, L, i: hint };
      if (quieto > 2.5) return { ok: false, por: 'quieto', t, trail, prog: prog / P.length, L, i: hint };
    }
    return { ok: false, por: 'lento', t, trail, prog: prog / P.length, L };
  }

  // ---------- cableado: requisitos por ronda ----------
  function cablesGen(seed, RR) {
    const r = rng(seed + 'cab'), R = RR || ronda(seed), ena = pick(r, ['5', '6', '9', '10', '11']), libres = ['2', '3', '4', '7', '8', '12', '13'].filter(x => x !== ena), in1 = pick(r, libres), in2 = pick(r, libres.filter(x => x !== in1));
    const sentido = R === 1 ? 'adelante' : pick(r, ['adelante', 'atrás']);
    const fallas = R >= 3 ? [pick(r, ['bat', 'gnd']), pick(r, ['in1', 'in2', 'ena'])] : [];
    return { R, ena, in1, in2, sentido, fallas };
  }

  function makeRobot(React) {
    const h = React.createElement, { useState, useEffect, useRef } = React;
    const D = (st, ...c) => h('div', { style: st }, ...c);
    const NAVY = '#0a1a3a', GOLD = '#f0c419', OK = '#1f9d55', BAD = '#d33b2c', MONO = "'IBM Plex Mono',Consolas,monospace";
    const Btn = (t, go, o) => { o = o || {}; return h('button', { key: o.k || t, onClick: go, disabled: o.dis, style: { background: o.bg || NAVY, color: o.c || '#fff', border: '3px solid ' + (o.bd || o.bg || NAVY), borderRadius: 14, padding: '10px 16px', fontWeight: 900, fontSize: 16, cursor: o.dis ? 'default' : 'pointer', opacity: o.dis ? 0.45 : 1, whiteSpace: 'nowrap', minHeight: 46 } }, t); };
    const Tier = (n, txt) => D({ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }, D({ background: ['', OK, '#2563c9', '#a8650a'][n], color: '#fff', fontWeight: 900, fontSize: 12, letterSpacing: '.1em', borderRadius: 999, padding: '4px 12px' }, ['', 'APRENDIZ', 'TÉCNICO', 'INGENIERO'][n]), D({ fontSize: 19, fontWeight: 900, color: '#13202e', flex: 1, minWidth: 220, lineHeight: 1.25 }, txt));
    const Msg = (fb, tip) => fb ? D({ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center' }, D({ fontSize: 17, fontWeight: 800, textAlign: 'center', color: fb.ok ? OK : BAD, lineHeight: 1.35 }, (fb.ok ? '✅ ' : '⚠️ ') + fb.t), !fb.ok && tip ? D({ fontSize: 14, color: '#5d6b7e', textAlign: 'center', fontWeight: 700 }, '💡 ' + tip) : null) : D({ minHeight: 24 });
    function useAnim(on) { const [t, setT] = useState(0); useEffect(() => { if (!on) return; let a, t0 = performance.now(); const f = n => { setT((n - t0) / 1000); a = requestAnimationFrame(f); }; a = requestAnimationFrame(f); return () => cancelAnimationFrame(a); }, [on]); return t; }
    const motorSvg = (cx, cy, ang, on, rev) => h('g', { key: 'mot' }, h('rect', { x: cx - 34, y: cy - 26, width: 52, height: 52, rx: 8, fill: '#c9cfd8', stroke: '#6f7782', strokeWidth: 2 }), h('rect', { x: cx - 40, y: cy - 20, width: 8, height: 40, rx: 2, fill: '#a7aeb8' }),
      h('g', { transform: 'translate(' + (cx + 34) + ',' + cy + ') rotate(' + ang + ')' }, h('circle', { r: 24, fill: '#f2c21b', stroke: '#a37f0a', strokeWidth: 2 }), ...[0, 60, 120, 180, 240, 300].map(a => h('rect', { key: a, x: -3, y: -28, width: 6, height: 8, fill: '#f2c21b', stroke: '#a37f0a', transform: 'rotate(' + a + ')' })), h('line', { x1: 0, y1: 0, x2: 0, y2: -18, stroke: '#7a5a00', strokeWidth: 4, strokeLinecap: 'round' }), h('circle', { r: 4, fill: '#555' })),
      on ? h('text', { x: cx + 34, y: cy + 46, textAnchor: 'middle', fontSize: 16, fontWeight: 900, fill: '#7fe0a0' }, rev ? '↺ atrás' : '↻ adelante') : null);

    // ===== 1 · CABLEADO L298N =====
    function Cables(p) {
      const G = useState(() => cablesGen(p.seed, p.nivel))[0];
      const T = { // terminales [x, y, etiqueta, grupo]
        D_ena: [150, 120 + (['5', '6', '9', '10', '11'].indexOf(G.ena)) * 0, 'D' + G.ena + ' ~', 'ard'],
        D_in1: [150, 0, 'D' + G.in1, 'ard'], D_in2: [150, 0, 'D' + G.in2, 'ard'], D_x: [150, 0, 'D3 ~', 'ard'], A_gnd: [150, 0, 'GND', 'ard'], A_5v: [150, 0, '5V', 'ard'],
        L_ena: [360, 0, 'ENA', 'l'], L_in1: [360, 0, 'IN1', 'l'], L_in2: [360, 0, 'IN2', 'l'], L_12: [360, 0, '12V', 'l'], L_gnd: [360, 0, 'GND', 'l'], L_5: [360, 0, '5V', 'l'], L_o1: [500, 0, 'OUT1', 'l'], L_o2: [500, 0, 'OUT2', 'l'],
        M_p: [640, 0, 'M +', 'm'], M_n: [640, 0, 'M −', 'm'], B_p: [500, 0, 'BAT +', 'b'], B_n: [500, 0, 'BAT −', 'b']
      };
      // posiciones
      ['D_ena', 'D_in1', 'D_in2', 'D_x', 'A_gnd', 'A_5v'].forEach((k, i) => { T[k][1] = 130 + i * 36; });
      ['L_ena', 'L_in1', 'L_in2', 'L_12', 'L_gnd', 'L_5'].forEach((k, i) => { T[k][1] = 130 + i * 36; });
      T.L_o1[1] = 150; T.L_o2[1] = 200; T.M_p[0] = 600; T.M_n[0] = 600; T.M_p[1] = 150; T.M_n[1] = 200; T.B_p[0] = 270; T.B_n[0] = 320; T.B_p[1] = 40; T.B_n[1] = 40;
      const REQ = [['D_ena', 'L_ena'], ['D_in1', 'L_in1'], ['D_in2', 'L_in2'], ['L_o1', 'M_p'], ['L_o2', 'M_n'], ['B_p', 'L_12'], ['B_n', 'L_gnd'], ['L_gnd', 'A_gnd']];
      const NOMBRE = { D_ena: 'el pin D' + G.ena, D_in1: 'el pin D' + G.in1, D_in2: 'el pin D' + G.in2 };
      const inicial = () => { if (G.R < 3) return []; let w = REQ.map(([a, b], i) => ({ a, b, c: ['#e53935', '#1e88e5', '#43a047', '#fb8c00', '#8e24aa', '#00acc1', '#fdd835', '#6d4c41'][i % 8] }));
        G.fallas.forEach(f => { if (f === 'bat') w = w.map(x => x.a === 'B_p' ? Object.assign({}, x, { b: 'L_gnd' }) : x.a === 'B_n' ? Object.assign({}, x, { b: 'L_12' }) : x); if (f === 'gnd') w = w.filter(x => !(x.a === 'L_gnd' && x.b === 'A_gnd')); if (f === 'in1') w = w.map(x => x.b === 'L_in1' ? Object.assign({}, x, { a: 'D_x' }) : x); if (f === 'in2') w = w.map(x => x.b === 'L_in2' ? Object.assign({}, x, { a: 'D_x' }) : x); if (f === 'ena') w = w.filter(x => x.b !== 'L_ena'); }); return w; };
      const [W, setW] = useState(inicial), [sel, setSel] = useState(null), [i1, setI1] = useState(false), [i2, setI2] = useState(false), [run, setRun] = useState(false), [fb, setFb] = useState(null), [hov, setHov] = useState(null);
      const t = useAnim(run), COLS = ['#e53935', '#1e88e5', '#43a047', '#fb8c00', '#8e24aa', '#00acc1', '#fdd835', '#6d4c41'];
      useEffect(() => { if (p.reg) p.reg(() => { setW(REQ.map(([a, b], i) => ({ a, b, c: COLS[i % COLS.length] }))); const adel = G.sentido === 'adelante'; setI1(adel); setI2(!adel); setFb({ ok: true, t: 'Así se conecta. Pulsen «▶ Probar».' }); }); }, []);
      const key = (a, b) => [a, b].sort().join('|'), tiene = (a, b) => W.some(w => key(w.a, w.b) === key(a, b));
      const toque = k => { setRun(false); setFb(null); if (!sel) return setSel(k); if (sel === k) return setSel(null); if (T[sel][3] === T[k][3]) { setSel(k); return; }
        if (tiene(sel, k)) { setSel(null); return; } setW(W.concat([{ a: sel, b: k, c: COLS[W.length % COLS.length] }])); setSel(null); };
      const evalua = () => {
        for (const [a, b] of REQ) if (!tiene(a, b)) {
          if (a === 'L_gnd' && b === 'A_gnd') return 'Falta la TIERRA COMÚN: unan GND del L298N con GND del Arduino. Sin ella, el L298N no entiende las señales.';
          if (a === 'B_p' || a === 'B_n') return W.some(w => key(w.a, w.b) === key('B_p', 'L_gnd') || key(w.a, w.b) === key('B_n', 'L_12')) ? '¡Batería al revés! BAT + va a 12V y BAT − va a GND.' : 'Falta conectar la batería al L298N: BAT + → 12V y BAT − → GND.';
          if (a.startsWith('D_')) { const mal = W.find(w => (w.a === b || w.b === b)); return mal ? (T[b][2] + ' está conectado al pin equivocado. El código dice ' + T[b][2] + ' = ' + NOMBRE[a].replace('el pin ', '') + '.') : 'Falta conectar ' + T[b][2] + ' del L298N a ' + NOMBRE[a] + ' del Arduino.'; }
          return 'Falta conectar ' + T[a][2] + ' con ' + T[b][2] + '.';
        }
        const extra = W.find(w => !REQ.some(([a, b]) => key(a, b) === key(w.a, w.b)));
        if (extra) return 'Sobra un cable: ' + T[extra.a][2] + ' ↔ ' + T[extra.b][2] + '. Tóquenlo para quitarlo.';
        return null;
      };
      const ok = evalua() == null, girando = ok && i1 !== i2, rev = i2 && !i1, ang = girando && run ? (rev ? -1 : 1) * t * 360 : 0;
      const probar = () => { setRun(true); const e = evalua(); if (e) { setFb({ ok: false, t: e }); return p.onTry(false); }
        if (i1 === i2) { setFb({ ok: false, t: 'Cables perfectos, pero con IN1 = IN2 el motor se detiene. Cambien uno de los dos.' }); return p.onTry(false); }
        const s = rev ? 'atrás' : 'adelante'; if (s !== G.sentido) { setFb({ ok: false, t: 'El motor gira hacia ' + s + ', pero el reto pide hacia ' + G.sentido + '. Inviertan IN1 e IN2.' }); return p.onTry(false); }
        setFb({ ok: true, t: '¡Conexión correcta! El motor gira hacia ' + s + '.' }); p.onTry(true); };
      const els = [h('rect', { key: 'bg', width: 720, height: 360, rx: 14, fill: '#e9eef5' })];
      els.push(h('g', { key: 'ard' }, h('rect', { x: 30, y: 72, width: 140, height: 270, rx: 10, fill: '#1a7f8e', stroke: '#0f5560', strokeWidth: 3 }), h('text', { x: 85, y: 98, textAnchor: 'middle', fontSize: 15, fontWeight: 900, fill: '#fff' }, 'ARDUINO'), h('rect', { x: 18, y: 80, width: 26, height: 22, fill: '#9aa1ab' })));
      els.push(h('g', { key: 'l298' }, h('rect', { x: 340, y: 72, width: 180, height: 270, rx: 10, fill: '#c62828', stroke: '#7f1515', strokeWidth: 3 }), h('rect', { x: 430, y: 262, width: 56, height: 46, rx: 4, fill: '#222' }), ...[0, 1, 2, 3, 4].map(i => h('rect', { key: i, x: 434 + i * 10, y: 252, width: 6, height: 14, fill: '#888' })), h('text', { x: 430, y: 98, textAnchor: 'middle', fontSize: 15, fontWeight: 900, fill: '#fff' }, 'L298N')));
      els.push(h('g', { key: 'bat' }, h('rect', { x: 250, y: 6, width: 90, height: 24, rx: 5, fill: '#333' }), h('text', { x: 295, y: 23, textAnchor: 'middle', fontSize: 13, fontWeight: 900, fill: GOLD }, 'BATERÍA 9V')));
      els.push(motorSvg(600, 280, ang, girando && run, rev), h('line', { key: 'mw1', x1: 600, y1: 163, x2: 590, y2: 256, stroke: '#9aa1ab', strokeWidth: 3 }), h('line', { key: 'mw2', x1: 600, y1: 213, x2: 600, y2: 256, stroke: '#9aa1ab', strokeWidth: 3 }));
      W.forEach((w, i) => { const A = T[w.a], B = T[w.b], mx = (A[0] + B[0]) / 2; els.push(h('path', { key: 'w' + i, d: 'M' + A[0] + ' ' + A[1] + ' C' + mx + ' ' + A[1] + ' ' + mx + ' ' + B[1] + ' ' + B[0] + ' ' + B[1], fill: 'none', stroke: w.c, strokeWidth: 6, strokeLinecap: 'round', style: { cursor: 'pointer', filter: 'drop-shadow(0 2px 1px rgba(0,0,0,.3))' }, onClick: () => { setW(W.filter((_, j) => j !== i)); setRun(false); setFb(null); } })); });
      if (sel && hov) { const A = T[sel]; els.push(h('line', { key: 'pre', x1: A[0], y1: A[1], x2: hov[0], y2: hov[1], stroke: GOLD, strokeWidth: 4, strokeDasharray: '6 5', style: { pointerEvents: 'none' } })); }
      Object.keys(T).forEach(k => { const [x, y, lab, g] = T[k], left = g === 'ard' ? true : g === 'l' && x < 400 ? false : g === 'm' ? false : g === 'b' ? null : true, on = sel === k;
        els.push(h('g', { key: 't' + k, style: { cursor: 'pointer' }, onClick: () => toque(k) }, h('circle', { cx: x, cy: y, r: 13, fill: on ? GOLD : '#f5f5f5', stroke: on ? '#a37f0a' : '#333', strokeWidth: 3 }), h('circle', { cx: x, cy: y, r: 4, fill: '#333' }),
          h('text', { x: g === 'ard' ? x - 18 : g === 'b' ? x : (x === 360 ? x + 18 : x === 500 ? x - 18 : x + 18), y: g === 'b' ? y + 30 : y + 5, textAnchor: g === 'ard' ? 'end' : g === 'b' ? 'middle' : (x === 500 ? 'end' : 'start'), fontSize: 13, fontWeight: 900, fill: g === 'ard' || g === 'l' ? '#fff' : '#13202e', fontFamily: MONO, style: { pointerEvents: 'none' } }, lab))); });
      const ev = { onPointerMove: e => { const r = e.currentTarget.getBoundingClientRect(); setHov([(e.clientX - r.left) / r.width * 720, (e.clientY - r.top) / r.height * 360]); }, onPointerLeave: () => setHov(null) };
      const code = ['const int ENA = ' + G.ena + ';   // velocidad (pin ~ PWM)', 'const int IN1 = ' + G.in1 + ';', 'const int IN2 = ' + G.in2 + ';', '', 'digitalWrite(IN1, ' + (i1 ? 'HIGH' : 'LOW') + ');', 'digitalWrite(IN2, ' + (i2 ? 'HIGH' : 'LOW') + ');', 'analogWrite(ENA, 255);'];
      return D({ display: 'flex', flexDirection: 'column', gap: 10 },
        Tier(G.R === 1 ? 1 : G.R === 2 ? 2 : 3, G.R >= 3 ? '🔧 Este robot no funciona: alguien lo conectó mal. Encuentren y reparen los 2 errores, y hagan girar el motor hacia ' + G.sentido.toUpperCase() + '.' : 'Conecten el Arduino, el L298N, el motor y la batería según el código. Después hagan girar el motor hacia ' + G.sentido.toUpperCase() + '.'),
        D({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,260px),1fr))', gap: 10 },
          D({ background: '#0f1720', color: '#dfe8f5', borderRadius: 12, padding: '10px 12px', fontFamily: MONO, fontSize: 13, lineHeight: 1.6, whiteSpace: 'pre', overflowX: 'auto' }, code.join('\n')),
          D({ background: '#fff', borderRadius: 12, padding: '10px 12px', border: '2px solid #dde3f0', display: 'flex', flexDirection: 'column', gap: 6 }, D({ fontWeight: 900, fontSize: 13, letterSpacing: '.08em', color: '#2563c9' }, 'TABLA DEL L298N'),
            h('table', { style: { borderCollapse: 'collapse', fontSize: 14, fontFamily: MONO } }, ...[['IN1', 'IN2', 'Motor'], ['HIGH', 'LOW', '↻ adelante'], ['LOW', 'HIGH', '↺ atrás'], ['LOW', 'LOW', '■ parado']].map((r, i) => h('tr', { key: i }, ...r.map((c, j) => h(i ? 'td' : 'th', { key: j, style: { border: '1px solid #c3cdd9', padding: '3px 8px', background: i ? '#fff' : '#eef3fb' } }, c))))))),
        D({ background: '#0a1a3a', borderRadius: 18, padding: 6 }, h('svg', Object.assign({ viewBox: '0 0 720 360', style: { width: '100%', height: 'auto', display: 'block', touchAction: 'none', userSelect: 'none' } }, ev), ...els)),
        D({ fontSize: 15, fontWeight: 800, color: '#2c3e57', textAlign: 'center' }, sel ? '🔌 Ahora toquen el otro extremo del cable.' : '👆 Toquen un borne y luego otro para unirlos con un cable. Toquen un cable para quitarlo.'),
        D({ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }, Btn('IN1: ' + (i1 ? 'HIGH' : 'LOW'), () => { setI1(!i1); setFb(null); }, { bg: i1 ? '#2563c9' : '#fff', c: i1 ? '#fff' : NAVY }), Btn('IN2: ' + (i2 ? 'HIGH' : 'LOW'), () => { setI2(!i2); setFb(null); }, { bg: i2 ? '#2563c9' : '#fff', c: i2 ? '#fff' : NAVY }), Btn('▶ Probar', probar, { bg: OK }), Btn('↺ Quitar cables', () => { setW([]); setRun(false); setFb(null); }, { bg: '#fff', c: NAVY })),
        Msg(fb, 'Cada pin del código va a su pin del L298N. OUT1 y OUT2 van al motor. La batería va a 12V y GND. Y siempre: GND del L298N con GND del Arduino.'));
    }

    // ===== 2 · PWM con osciloscopio y multímetro =====
    function Pwm(p) {
      const G = useState(() => { const r = rng(p.seed + 'pwm'), R = p.nivel || ronda(p.seed), max = pick(r, [200, 240, 300]);
        if (R === 1) { const pc = pick(r, [25, 50, 75]); return { R, max, tipo: 'pc', val: pc, obj: 'Que el motor funcione al ' + pc + ' % de su potencia.', ans: Math.round(pc / 100 * 255) }; }
        if (R === 2) { const v = pick(r, [3, 4.5, 6, 7.5, 9]); return { R, max, tipo: 'v', val: v, obj: 'La batería es de 12 V. Que el motor reciba ' + String(v).replace('.', ',') + ' V en promedio.', ans: Math.round(v / 12 * 255) }; }
        const rp = Math.round(max * pick(r, [0.4, 0.6, 0.8]) / 10) * 10; return { R, max, tipo: 'rpm', val: rp, obj: 'El motor da ' + max + ' rpm al máximo (255). Que gire a ' + rp + ' rpm.', ans: Math.round(rp / max * 255) }; })[0];
      const [v, setV] = useState(255), [fb, setFb] = useState(null), t = useAnim(true), duty = v / 255, arr = duty >= 0.22, rpm = arr ? Math.round(G.max * duty) : 0;
      useEffect(() => { if (p.reg) p.reg(() => { setV(G.ans); setFb({ ok: true, t: 'Valor = ' + G.ans + '. Pulsen «Comprobar».' }); }); }, []);
      // osciloscopio
      const OW = 600, OH = 150, per = 120, pts = []; const off = (t * 60) % per;
      if (duty >= 0.995) pts.push('0,25', OW + ',25'); else if (duty <= 0.005) pts.push('0,' + (OH - 25), OW + ',' + (OH - 25)); else for (let x = -per; x < OW + per; x += per) { const x0 = x - off, x1 = x0 + per * duty; pts.push(x0 + ',' + (OH - 25), x0 + ',25', x1 + ',25', x1 + ',' + (OH - 25), (x0 + per) + ',' + (OH - 25)); }
      const ang = (t * rpm / 60 * 360) % 360, volt = 12 * duty;
      const comprobar = () => { const okk = Math.abs(v - G.ans) <= 4; setFb(okk ? { ok: true, t: '¡Correcto! analogWrite(ENA, ' + v + ') ≈ ' + Math.round(duty * 100) + ' % → ' + volt.toFixed(1).replace('.', ',') + ' V promedio.' } : { ok: false, t: v < G.ans ? 'Les falta: el valor es bajo.' : 'Se pasaron: el valor es alto.' }); p.onTry(okk); };
      return D({ display: 'flex', flexDirection: 'column', gap: 10 },
        Tier(G.R, G.obj),
        D({ background: '#04110a', borderRadius: 16, padding: 8, border: '3px solid #1f3a2a' }, D({ color: '#7fe0a0', fontFamily: MONO, fontSize: 12, fontWeight: 700, padding: '2px 6px' }, 'OSCILOSCOPIO · pin ENA · ciclo útil ' + Math.round(duty * 100) + ' %'),
          h('svg', { viewBox: '0 0 ' + OW + ' ' + OH, style: { width: '100%', height: 'auto', display: 'block' } }, ...[1, 2, 3, 4].map(i => h('line', { key: 'g' + i, x1: 0, y1: i * OH / 5, x2: OW, y2: i * OH / 5, stroke: '#123222' })), ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => h('line', { key: 'v' + i, x1: i * OW / 10, y1: 0, x2: i * OW / 10, y2: OH, stroke: '#123222' })),
            h('polyline', { points: pts.join(' '), fill: 'none', stroke: '#39ff88', strokeWidth: 3, style: { filter: 'drop-shadow(0 0 4px #39ff88)' } }), h('line', { x1: 0, y1: OH - 25 - (OH - 50) * duty, x2: OW, y2: OH - 25 - (OH - 50) * duty, stroke: GOLD, strokeWidth: 2, strokeDasharray: '8 6' }),
            h('text', { x: OW - 8, y: OH - 30 - (OH - 50) * duty, textAnchor: 'end', fontSize: 13, fontWeight: 900, fill: GOLD }, 'promedio ' + volt.toFixed(1).replace('.', ',') + ' V'), h('text', { x: 8, y: 20, fontSize: 12, fill: '#7fe0a0', fontWeight: 800 }, '12 V'), h('text', { x: 8, y: OH - 8, fontSize: 12, fill: '#7fe0a0', fontWeight: 800 }, '0 V'))),
        D({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,200px),1fr))', gap: 10, alignItems: 'stretch' },
          D({ background: '#ffd23f', borderRadius: 14, padding: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, border: '3px solid #b8920a' }, D({ fontWeight: 900, fontSize: 12, letterSpacing: '.08em' }, 'MULTÍMETRO'), D({ background: '#c9d6c3', fontFamily: MONO, fontSize: 32, fontWeight: 900, padding: '4px 14px', borderRadius: 6, minWidth: 130, textAlign: 'center' }, volt.toFixed(1).replace('.', ',') + ' V')),
          D({ background: '#fff', borderRadius: 14, padding: 6, border: '2px solid #dde3f0' }, h('svg', { viewBox: '0 0 240 130', style: { width: '100%', height: 'auto', display: 'block' } }, motorSvg(90, 62, ang, rpm > 0, false), h('text', { x: 120, y: 124, textAnchor: 'middle', fontSize: 15, fontWeight: 900, fill: rpm ? OK : BAD }, rpm ? rpm + ' rpm' : 'zumba pero NO arranca'))),
          D({ background: '#0f1720', color: '#dfe8f5', borderRadius: 14, padding: '10px 12px', fontFamily: MONO, fontSize: 15, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 4 }, D({}, 'analogWrite(ENA,'), D({ fontSize: 26, color: GOLD, fontWeight: 900 }, v + ');'), D({ fontSize: 12, color: '#8a98ab' }, '0 = apagado · 255 = 100 %'))),
        D({ display: 'flex', alignItems: 'center', gap: 10, background: '#eef3fb', borderRadius: 12, padding: '10px 14px', flexWrap: 'wrap' }, D({ fontWeight: 900 }, 'Valor PWM'), h('input', { type: 'range', min: 0, max: 255, step: 1, value: v, onChange: e => { setV(+e.target.value); setFb(null); }, style: { flex: 1, minWidth: 200 } }), Btn('−', () => setV(Math.max(0, v - 1)), { bg: '#fff', c: NAVY, k: 'm' }), Btn('+', () => setV(Math.min(255, v + 1)), { bg: '#fff', c: NAVY, k: 'p' }), Btn('✔ Comprobar', comprobar, { bg: OK })),
        !arr ? D({ fontSize: 14, color: '#a8650a', fontWeight: 800, textAlign: 'center' }, '⚠ Con menos del 22 % el motor recibe tan poca energía que no logra arrancar: solo zumba.') : null,
        Msg(fb, 'valor = porcentaje × 255 ÷ 100. El voltaje promedio = 12 V × valor ÷ 255. Las rpm = rpm máximas × valor ÷ 255.'));
    }

    // ===== 3 · SEGUIDOR DE LÍNEA =====
    function Seguidor(p) {
      const R = p.nivel || ronda(p.seed), P = useState(() => pista(p.seed))[0], L = useState(() => lecturas(p.seed, R))[0];
      const CASOS = [['BB', '⬜ ⬜', 'Los dos ven blanco (la línea está entre ellos)'], ['NB', '⬛ ⬜', 'Solo el IZQUIERDO ve negro'], ['BN', '⬜ ⬛', 'Solo el DERECHO ve negro'], ['NN', '⬛ ⬛', 'Los dos ven negro']];
      const [um, setUm] = useState(R >= 3 ? 700 : 500), [rg, setRg] = useState(R === 1 ? { BB: 'ad', NN: 'ad' } : {}), [res, setRes] = useState(null), [k, setK] = useState(0), [fb, setFb] = useState(null), [probe, setProbe] = useState(null);
      const playing = res && k < res.trail.length; useAnim(playing);
      useEffect(() => { if (!res) return; let a; const f = () => { setK(x => Math.min(res.trail.length, x + 2)); a = requestAnimationFrame(f); }; a = requestAnimationFrame(f); return () => cancelAnimationFrame(a); }, [res]);
      useEffect(() => { if (res && k >= res.trail.length) { const rr = res; if (rr.ok) setFb({ ok: true, t: '¡Vuelta completa en ' + rr.t.toFixed(1).replace('.', ',') + ' s! El robot sigue la línea.' }); else setFb({ ok: false, t: rr.por === 'fuera' ? 'El robot se salió de la pista (llegó al ' + Math.round(rr.prog * 100) + ' %). Revisen hacia dónde gira cuando un sensor ve negro, o el umbral.' : rr.por === 'quieto' ? 'El robot se quedó parado. ¿Qué regla le dijo «Parar»?' : 'El robot no avanzó lo suficiente.' }); p.onTry(!!rr.ok); } }, [k, res]);
      useEffect(() => { if (p.reg) p.reg(() => { setUm(Math.round((L.bl + L.ne) / 2)); setRg({ BB: 'ad', NB: 'iz', BN: 'de', NN: 'ad' }); setRes(null); setFb({ ok: true, t: 'Así se programa. Pulsen «▶ Probar en la pista».' }); }); }, []);
      const listo = CASOS.every(c => rg[c[0]]);
      const correr = () => { setFb(null); if (!listo) return setFb({ ok: false, t: 'Elijan una acción para los 4 casos.' }); const r = simSeguidor(p.seed, { umbral: um, reglas: rg }, 40, R); setRes(r); setK(0); };
      const tr = res ? res.trail.slice(0, Math.max(1, k)) : [], cur = tr[tr.length - 1], prev = tr[tr.length - 2] || cur;
      const th = cur && prev ? Math.atan2(cur[1] - prev[1], cur[0] - prev[0]) : Math.atan2(P[3][1] - P[0][1], P[3][0] - P[0][0]), rx = cur ? cur[0] : P[0][0], ry = cur ? cur[1] : P[0][1];
      const d = 'M' + P.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' L') + ' Z';
      return D({ display: 'flex', flexDirection: 'column', gap: 10 },
        Tier(R, R === 1 ? 'Programen el seguidor: elijan qué hace el robot cuando un sensor ve la línea negra.' : R === 2 ? 'Nueva pista: programen las 4 reglas y ajusten el umbral.' : 'Poca luz en el laboratorio: midan los sensores y ajusten el UMBRAL.'),
        D({ background: '#0a1a3a', borderRadius: 18, padding: 6 }, h('svg', { viewBox: '0 0 660 400', style: { width: '100%', height: 'auto', display: 'block' }, onClick: e => { const r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 660, y = (e.clientY - r.top) / r.height * 400; const dd = distPista(P, x, y).d; setProbe({ x, y, v: dd < W_LINEA / 2 ? L.ne : L.bl }); } },
          h('rect', { width: 660, height: 400, rx: 12, fill: R >= 3 ? '#cfcfc6' : '#f6f6f0' }), h('path', { d, fill: 'none', stroke: '#141414', strokeWidth: W_LINEA, strokeLinejoin: 'round' }),
          h('line', { x1: P[0][0], y1: P[0][1] - 18, x2: P[0][0], y2: P[0][1] + 18, stroke: OK, strokeWidth: 4 }), h('text', { x: P[0][0] + 6, y: P[0][1] - 22, fontSize: 12, fontWeight: 900, fill: OK }, 'SALIDA'),
          tr.length > 1 ? h('polyline', { points: tr.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' '), fill: 'none', stroke: res && !res.ok && k >= res.trail.length ? BAD : '#2563c9', strokeWidth: 3, opacity: 0.7 }) : null,
          h('g', { transform: 'translate(' + rx + ',' + ry + ') rotate(' + (th * 180 / Math.PI) + ')' }, h('rect', { x: -16, y: -14, width: 34, height: 28, rx: 6, fill: '#2563c9', stroke: '#0a1a3a', strokeWidth: 2 }), h('rect', { x: -12, y: -18, width: 14, height: 6, rx: 2, fill: '#222' }), h('rect', { x: -12, y: 12, width: 14, height: 6, rx: 2, fill: '#222' }), h('circle', { cx: SENS_F, cy: -SENS_L, r: 4, fill: '#ff5252' }), h('circle', { cx: SENS_F, cy: SENS_L, r: 4, fill: '#ff5252' })),
          probe ? h('g', { key: 'pr' }, h('circle', { cx: probe.x, cy: probe.y, r: 6, fill: 'none', stroke: '#e53935', strokeWidth: 3 }), h('rect', { x: probe.x + 10, y: probe.y - 26, width: 120, height: 24, rx: 6, fill: '#0a1a3a' }), h('text', { x: probe.x + 70, y: probe.y - 9, textAnchor: 'middle', fontSize: 13, fontWeight: 900, fill: '#fff' }, 'sensor lee ' + probe.v)) : null)),
        D({ fontSize: 14, fontWeight: 800, color: '#2c3e57', textAlign: 'center' }, '🔍 Toquen la pista para medir con el sensor: en la línea negra y en el piso blanco. ' + (L.nota || '')),
        D({ display: 'flex', alignItems: 'center', gap: 10, background: '#eef3fb', borderRadius: 12, padding: '10px 14px', flexWrap: 'wrap' }, D({ fontWeight: 900, whiteSpace: 'nowrap' }, 'if (sensor < ' + um + ') → NEGRO'), h('input', { type: 'range', min: 0, max: 1023, step: 10, value: um, onChange: e => { setUm(+e.target.value); setFb(null); }, style: { flex: 1, minWidth: 200 } })),
        D({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,280px),1fr))', gap: 8 }, ...CASOS.map(([c, ic, txt]) => D({ key: c, background: '#fff', border: '2px solid ' + (rg[c] ? '#2563c9' : '#dde3f0'), borderRadius: 12, padding: 10, display: 'flex', flexDirection: 'column', gap: 6 },
          D({ display: 'flex', gap: 8, alignItems: 'center' }, D({ fontSize: 22, whiteSpace: 'nowrap' }, ic), D({ fontWeight: 800, fontSize: 14, lineHeight: 1.25 }, txt)),
          D({ display: 'flex', gap: 4, flexWrap: 'wrap' }, ...Object.keys(ACC).map(a => h('button', { key: a, onClick: () => { setRg(Object.assign({}, rg, { [c]: a })); setFb(null); }, style: { flex: '1 1 auto', borderRadius: 8, border: '2px solid ' + (rg[c] === a ? '#2563c9' : '#c3cdd9'), background: rg[c] === a ? '#2563c9' : '#fff', color: rg[c] === a ? '#fff' : '#13202e', fontWeight: 800, fontSize: 13, padding: '6px 6px', cursor: 'pointer' } }, ({ ad: '⬆ Adelante', iz: '↰ Izquierda', de: '↱ Derecha', pa: '■ Parar' })[a])))))),
        D({ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }, Btn('▶ Probar en la pista', correr, { bg: OK, dis: playing }), Btn('↺ Reiniciar', () => { setRes(null); setK(0); setFb(null); }, { bg: '#fff', c: NAVY })),
        Msg(fb, 'Si el sensor IZQUIERDO ve negro, la línea se fue a la izquierda: giren a la IZQUIERDA. El umbral debe quedar entre lo que mide el negro y lo que mide el blanco.'));
    }
    const V = (C, n) => q => h(C, Object.assign({}, q, { nivel: n }));
    return { Cables: V(Cables, 1), C2: V(Cables, 2), C3: V(Cables, 3), Pwm: V(Pwm, 1), P2: V(Pwm, 2), P3: V(Pwm, 3), Seguidor: V(Seguidor, 1), S2: V(Seguidor, 2), S3: V(Seguidor, 3) };
  }
  const make0 = INV.make;
  INV.make = function (React) { const c = make0(React); if (!INV.make._r) INV.make._r = makeRobot(React); return Object.assign(c, INV.make._r); };
  const C9 = '#2563c9', M = INV.MAQ['9no'], f = id => (M.find(q => q[0] === id) || [id, id, '•', C9]);
  INV.MAQ['9no'] = [
    ['Cables', 'Conecta el L298N', '🔌', C9, 'cab'], ['C2', 'Conecta y elige el sentido', '🔁', C9, 'cab'], ['C3', 'Repara el robot', '🔧', C9, 'cab'],
    ['Pwm', 'PWM en porcentaje', '📶', C9, 'pwm'], ['P2', 'PWM y voltaje', '🔋', C9, 'pwm'], ['P3', 'PWM y rpm', '⏱️', C9, 'pwm'],
    f('Mando').slice(0, 4).concat(['ctl']), f('Garaje').slice(0, 4).concat(['ctl']), f('Carrera').slice(0, 4).concat(['ctl']),
    ['Seguidor', 'Programa el seguidor', '〰️', C9, 'seg'], ['S2', 'Nueva pista', '🛣️', C9, 'seg'], ['S3', 'Poca luz: calibra', '🌗', C9, 'seg'],
    f('R1').slice(0, 4).concat(['mec']), f('R2').slice(0, 4).concat(['mec']), f('R3').slice(0, 4).concat(['mec']), f('R4').slice(0, 4).concat(['mec'])];
  INV.SEC = Object.assign(INV.SEC || {}, { '9no': [['cab', '⚡ Cableado del L298N', 'Conectar Arduino, driver, motor y batería'], ['pwm', '📶 Velocidad con PWM', 'analogWrite, voltaje y rpm'], ['ctl', '🎮 Control del robot', 'Mover, estacionar y llegar exacto'], ['seg', '〰️ Seguidor de línea', 'Sensores, umbral y reglas'], ['mec', '⚙️ Mecánica: engranajes del robot', 'Caja reductora, fuerza y velocidad']] });
  INV.ROBOT = { pista, simSeguidor, lecturas, cablesGen };
}
  (function espera() { const w = window; if (w.INV && w.INV.BANCO && w.INV.MEDIR) boot(); else setTimeout(espera, 25); })();
})();
