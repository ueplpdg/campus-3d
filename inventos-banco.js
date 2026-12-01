// Taller de Inventos · BANCO DE TRABAJO (8vo mecánica · 9no caja reductora del robot)
// Piezas reales del kit sobre una placa con agujeros cada 8 mm. Los engranajes (módulo 1) engranan
// solo a la distancia exacta (z1+z2)/2 mm; si quedan más cerca chocan. Mismo eje = giran juntos.
(function () {
  function boot() {
  const INV = window.INV; if (!INV || INV.BANCO) return;
  const PX = 30, MM = PX / 8, NX = 14, NY = 8, PAD = 84, W = PAD * 2 + (NX - 1) * PX, H = PAD * 2 + (NY - 1) * PX;
  const HX = i => PAD + i * PX, HY = j => PAD + j * PX;
  const GCOL = { 8: '#f2c21b', 16: '#f08a24', 24: '#d9412b', 40: '#2f6fd8' };
  const PIEZA = {
    g8: { t: 'g', z: 8, n: 'Engranaje 8' }, g16: { t: 'g', z: 16, n: 'Engranaje 16' }, g24: { t: 'g', z: 24, n: 'Engranaje 24' }, g40: { t: 'g', z: 40, n: 'Engranaje 40' },
    pc: { t: 'p', r: 6, n: 'Polea chica' }, pg: { t: 'p', r: 12, n: 'Polea grande' }
  };
  const rad = q => q.t === 'g' ? q.z / 2 : q.r;          // radio de paso (mm)
  const ext = q => q.t === 'g' ? q.z / 2 + 1 : q.r + 1;  // radio exterior (mm)

  // ---------- simulación ----------
  // P: [{k, x, y, l}] piezas (l = capa 0 atrás, 1 adelante). F: ejes fijos {motor, targets}. belts: [{a, b, cruz}] índices de piezas
  function sim(lv, P, belts, pwm) {
    const ax = {}, key = (x, y) => x + ',' + y;
    const axis = (x, y) => { const k = key(x, y); return ax[k] || (ax[k] = { x, y, w: null, parts: [] }); };
    const parts = P.map((p, i) => Object.assign({ i }, PIEZA[p.k], p));
    parts.forEach(p => axis(p.x, p.y).parts.push(p));
    const M = lv.motor, rpm0 = Math.round((lv.rpm || 60) * (lv.pwm ? (pwm == null ? 255 : pwm) / 255 : 1));
    axis(M.x, M.y); (lv.targets || []).forEach(t => axis(t.x, t.y));
    // choques y engranes
    const choques = [], edges = [];
    for (let a = 0; a < parts.length; a++) for (let b = a + 1; b < parts.length; b++) {
      const A = parts[a], Bq = parts[b]; if (A.l !== Bq.l) continue; if (A.x === Bq.x && A.y === Bq.y) { choques.push([a, b]); continue; }
      const d = Math.hypot(A.x - Bq.x, A.y - Bq.y) * 8;
      if (A.t === 'g' && Bq.t === 'g' && Math.abs(d - (A.z + Bq.z) / 2) <= 0.35) { edges.push({ a, b, ty: 'g' }); continue; }
      if (d < ext(A) + ext(Bq) - 0.4) choques.push([a, b]);
    }
    // piezas que tapan otro eje (atraviesan un eje ocupado en la misma capa)
    parts.forEach((A, a) => Object.values(ax).forEach(X => { if (X.x === A.x && X.y === A.y) return; const occ = X.parts.length > 0 || (X.x === M.x && X.y === M.y) || (lv.targets || []).some(t => t.x === X.x && t.y === X.y); if (!occ) return; const d = Math.hypot(A.x - X.x, A.y - X.y) * 8; if (d < ext(A) - 0.2 && !choques.some(c => c.includes(a))) choques.push([a, -1]); }));
    (belts || []).forEach(bl => { const A = parts[bl.a], Bq = parts[bl.b]; if (A && Bq && A.t === 'p' && Bq.t === 'p' && A.l === Bq.l) edges.push({ a: bl.a, b: bl.b, ty: bl.cruz ? 'x' : 'b' }); });
    const bad = new Set(); choques.forEach(([a, b]) => { bad.add(a); if (b >= 0) bad.add(b); });
    // propagación de velocidad (rpm con signo: + horario)
    const w = Array(parts.length).fill(null), th = Array(parts.length).fill(null); let lock = false;
    const mAx = ax[key(M.x, M.y)]; const Q = [];
    mAx.parts.forEach(p => { if (!bad.has(p.i)) { w[p.i] = rpm0; th[p.i] = { ph: 0 }; Q.push(p.i); } });
    let it = 0;
    while (Q.length && it++ < 500) {
      const i = Q.shift(), A = parts[i];
      ax[key(A.x, A.y)].parts.forEach(q => { if (bad.has(q.i) || q.i === i) return; if (w[q.i] == null) { w[q.i] = w[i]; th[q.i] = { co: i }; Q.push(q.i); } else if (Math.abs(w[q.i] - w[i]) > 1e-6) lock = true; });
      edges.forEach(e => { const o = e.a === i ? e.b : e.b === i ? e.a : -1; if (o < 0 || bad.has(o)) return; const Bq = parts[o];
        const nw = e.ty === 'g' ? -w[i] * A.z / Bq.z : (e.ty === 'x' ? -1 : 1) * w[i] * A.r / Bq.r;
        if (w[o] == null) { w[o] = nw; th[o] = { from: i, ty: e.ty, al: Math.atan2(Bq.y - A.y, Bq.x - A.x) }; Q.push(o); } else if (Math.abs(w[o] - nw) > 1e-6) lock = true; });
    }
    // etapas hasta cada eje (pérdidas 5 % por etapa)
    const stages = Array(parts.length).fill(0); { const seen = new Set(); const q2 = []; mAx.parts.forEach(p => { if (w[p.i] != null) { q2.push(p.i); seen.add(p.i); } });
      while (q2.length) { const i = q2.shift(), A = parts[i]; ax[key(A.x, A.y)].parts.forEach(q => { if (!seen.has(q.i) && w[q.i] != null) { stages[q.i] = stages[i]; seen.add(q.i); q2.push(q.i); } }); edges.forEach(e => { const o = e.a === i ? e.b : e.b === i ? e.a : -1; if (o >= 0 && !seen.has(o) && w[o] != null) { stages[o] = stages[i] + 1; seen.add(o); q2.push(o); } }); } }
    const tgt = (lv.targets || []).map(t => { const X = ax[key(t.x, t.y)], ps = X.parts.filter(p => w[p.i] != null); const p = ps[0]; const ww = p ? w[p.i] : 0, st = p ? stages[p.i] : 0;
      const torque = ww ? (lv.tm || 1) * Math.abs(rpm0 / ww) * Math.pow(0.95, st) : 0; return Object.assign({}, t, { w: ww, torque, pi: p ? p.i : -1 }); });
    let stall = false; tgt.forEach(t => { if (t.carga && t.w && t.torque < t.carga) stall = true; });
    if (lock || stall) for (let i = 0; i < w.length; i++) w[i] = w[i] == null ? null : 0;
    if (lock || stall) tgt.forEach(t => { t.wReal = 0; }); else tgt.forEach(t => { t.wReal = t.w; });
    return { parts, w, th, edges, bad, lock, stall, tgt, rpm0, choques };
  }
  // ¿cumple el nivel?
  function check(lv, S, n) {
    if (S.choques.length) return { ok: false, t: 'Hay piezas que chocan (en rojo). Sepárenlas o cámbienlas de agujero.' };
    if (S.lock) return { ok: false, t: 'La máquina se trabó: dos engranajes se obligan a girar en sentidos opuestos. Quiten uno.' };
    if (S.stall) return { ok: false, t: 'El motor no tiene fuerza para la carga. Necesitan más reducción: piñón chico mueve engranaje grande.' };
    if (lv.max && n > lv.max) return { ok: false, t: 'Usaron ' + n + ' piezas. El reto pide máximo ' + lv.max + '.' };
    for (const t of S.tgt) {
      if (!t.wReal) return { ok: false, t: 'La rueda ' + (t.n || '🎯') + ' no gira. Revisen que cada engranaje toque al siguiente (distancia exacta).' };
      if (t.sentido && Math.sign(t.wReal) !== (t.sentido === 'h' ? 1 : -1)) return { ok: false, t: 'La rueda ' + (t.n || '🎯') + ' gira ' + (t.wReal > 0 ? 'horario ↻' : 'antihorario ↺') + '. Necesitan el otro sentido: agreguen o quiten un engranaje.' };
      const a = Math.abs(t.wReal);
      if (t.min != null && a < t.min - 0.5) return { ok: false, t: 'La rueda ' + (t.n || '🎯') + ' va a ' + Math.round(a) + ' rpm: muy lenta. Necesita ' + t.min + (t.max !== t.min ? '–' + t.max : '') + ' rpm.' };
      if (t.max != null && a > t.max + 0.5) return { ok: false, t: 'La rueda ' + (t.n || '🎯') + ' va a ' + Math.round(a) + ' rpm: muy rápida. Necesita ' + (t.min != null ? t.min + '–' : 'máximo ') + t.max + ' rpm.' };
    }
    return { ok: true, t: lv.okT || '¡Funciona! La máquina cumple el reto.' };
  }

  // ---------- niveles ----------
  const L8 = {
    B1: { tier: 1, obj: 'Haz girar la rueda 🎯 con un engranaje entre el motor y la rueda.', motor: { x: 2, y: 4, g: 24 }, targets: [{ x: 8, y: 4, g: 24 }], inv: { g8: 2, g24: 2, g40: 1 }, tip: 'Dos engranajes de 24 dientes engranan a 3 agujeros de distancia.' },
    B2: { tier: 2, obj: 'Ahora la rueda 🎯 debe girar AL REVÉS del motor (antihorario ↺).', motor: { x: 2, y: 3, g: 24 }, targets: [{ x: 9, y: 3, g: 24, sentido: 'a' }], inv: { g8: 2, g16: 2, g24: 2, g40: 1 }, tip: 'Cada engranaje invierte el sentido. Con un número par de engranajes intermedios, la rueda gira al revés.' },
    B3: { tier: 3, obj: 'La rueda 🎯 debe girar al TRIPLE del motor: 180 rpm.', motor: { x: 2, y: 4, g: 24 }, targets: [{ x: 9, y: 4, min: 180, max: 180 }], inv: { g8: 2, g16: 2, g24: 1, g40: 1 }, tip: 'Pongan un engranaje en el eje de la rueda. Rapidez = dientes del motor ÷ dientes de la rueda (24 ÷ 8 = 3). Los del medio no cambian la rapidez.' },
    B4: { tier: 1, obj: 'Sube la caja pesada 📦: el motor necesita fuerza. Reduce la velocidad 3 veces o más.', motor: { x: 2, y: 4, g: 8 }, rpm: 90, targets: [{ x: 9, y: 4, carga: 2.5, n: '📦' }], inv: { g8: 1, g16: 1, g24: 2, g40: 2 }, tip: 'Piñón chico (8) moviendo uno grande (24 o 40) = menos velocidad pero mucha más fuerza.' },
    B5: { tier: 3, obj: 'Caja MUY pesada 📦: necesitan una reducción de 10 veces o más. Usen dos engranajes en el mismo eje.', motor: { x: 2, y: 2, g: 8 }, rpm: 120, targets: [{ x: 9, y: 5, carga: 8.5, n: '📦' }], inv: { g8: 2, g24: 2, g40: 2 }, tip: 'Pongan un engranaje de 40 y, en el MISMO agujero, un piñón de 8 delante: así se multiplica la reducción (40/8 × …).' },
    B6: { tier: 1, obj: 'Une las dos poleas con la banda 🔗 para que gire la rueda 🎯.', motor: { x: 2, y: 2, p: 'pc' }, targets: [{ x: 10, y: 5, p: 'pg' }], inv: {}, banda: 1, tip: 'Toquen «Banda», luego la polea del motor y después la otra polea.' },
    B7: { tier: 2, obj: 'Con la banda, haz que la rueda 🎯 gire AL REVÉS del motor.', motor: { x: 2, y: 3, p: 'pg' }, targets: [{ x: 10, y: 3, p: 'pg', sentido: 'a' }], inv: {}, banda: 1, cruz: true, tip: 'Una banda normal mantiene el sentido. Una banda CRUZADA (en X) lo invierte.' },
    B8: { tier: 2, obj: 'Con poleas, la rueda 🎯 debe girar a 30 rpm (la mitad del motor).', motor: { x: 2, y: 4 }, targets: [{ x: 10, y: 4, min: 30, max: 30 }], inv: { pc: 1, pg: 1 }, banda: 1, tip: 'Polea chica en el motor y grande en la rueda: la grande gira más lento (6 ÷ 12 = la mitad).' },
    B9: { tier: 2, obj: 'Dos ruedas: la 🅰 horario ↻ y la 🅱 antihorario ↺, las dos girando a la vez.', motor: { x: 6, y: 4, g: 24 }, targets: [{ x: 2, y: 4, g: 24, sentido: 'h', n: '🅰' }, { x: 11, y: 4, g: 24, sentido: 'a', n: '🅱' }], inv: { g8: 3, g16: 2, g24: 1, g40: 1 }, tip: 'La rueda que gira igual que el motor necesita un engranaje intermedio; la que gira al revés, ninguno o dos.' },
    B10: { tier: 3, obj: 'Reto ingeniero: la rueda 🎯 a exactamente 12 rpm usando máximo 4 piezas.', motor: { x: 2, y: 3, g: 8 }, rpm: 60, max: 4, targets: [{ x: 10, y: 5, min: 12, max: 12 }], inv: { g8: 2, g16: 2, g24: 2, g40: 2 }, tip: '60 ÷ 12 = 5 veces más lento. Un piñón de 8 moviendo uno de 40 reduce 5 veces (40 ÷ 8).' },
    B11: { tier: 3, libre: true, obj: '⭐ Reto libre: hagan girar las TRES ruedas a la vez con las piezas que quieran.', motor: { x: 6, y: 4, g: 16 }, targets: [{ x: 1, y: 1, n: '1' }, { x: 12, y: 1, n: '2' }, { x: 11, y: 7, n: '3' }], inv: { g8: 3, g16: 3, g24: 3, g40: 2, pc: 2, pg: 2 }, banda: 2, cruz: true, tip: 'Pueden mezclar engranajes y bandas. Pongan una pieza en el eje de cada rueda.' }
  };
  const L9 = {
    R1: { tier: 1, pwm: true, obj: 'El robot no sube la rampa ⛰: pongan una caja reductora para que la rueda tenga fuerza (3 veces o más).', motor: { x: 2, y: 4, g: 8 }, rpm: 200, targets: [{ x: 9, y: 4, carga: 2.7, n: '🛞' }], inv: { g8: 1, g24: 2, g40: 2 }, tip: 'Motor rápido + piñón de 8 → engranaje de 24 o 40 = la rueda va más lento pero con mucha fuerza.' },
    R2: { tier: 2, pwm: true, obj: 'La rueda 🛞 debe girar entre 45 y 55 rpm. Ajusten el PWM y los engranajes.', motor: { x: 2, y: 4, g: 8 }, rpm: 200, targets: [{ x: 9, y: 4, min: 45, max: 55, n: '🛞' }], inv: { g8: 1, g24: 2, g40: 2 }, tip: 'rpm de la rueda = rpm del motor × (8 ÷ dientes de la rueda). El PWM baja las rpm del motor (255 = máximo).' },
    R3: { tier: 2, pwm: true, obj: 'Tracción: las dos ruedas 🛞 del robot deben girar en el MISMO sentido (horario ↻).', motor: { x: 6, y: 4, g: 24 }, rpm: 150, targets: [{ x: 2, y: 4, g: 24, sentido: 'h', n: 'izq' }, { x: 10, y: 4, g: 24, sentido: 'h', n: 'der' }], inv: { g8: 2, g16: 2, g24: 2 }, tip: 'Para que una rueda gire igual que el motor necesita un número impar de engranajes intermedios.' },
    R4: { tier: 3, pwm: true, obj: 'Reto ingeniero: subir la rampa (fuerza ≥ 6) y llegar a 15–25 rpm.', motor: { x: 2, y: 2, g: 8 }, rpm: 200, targets: [{ x: 9, y: 5, carga: 6, min: 15, max: 25, n: '🛞' }], inv: { g8: 2, g24: 2, g40: 2 }, tip: 'Reducción compuesta: engranaje de 40 y, en el mismo eje, un piñón de 8 adelante. Luego ajusten el PWM.' }
  };

  function makeBanco(React) {
    const h = React.createElement, { useState, useEffect, useRef } = React;
    const D = (st, ...c) => h('div', { style: st }, ...c);
    const NAVY = '#0a1a3a', GOLD = '#f0c419', OK = '#1f9d55', BAD = '#d33b2c';
    const gearPath = (cx, cy, r, z, rot) => { const ad = Math.max(2, r * 0.085), ro = r + ad, ri = r - ad * 1.25, pts = [];
      for (let i = 0; i < z; i++) { const a = rot + i * 2 * Math.PI / z, s = Math.PI / z; [[ri, a - s * 0.6], [r * 0.98, a - s * 0.4], [ro, a - s * 0.22], [ro, a + s * 0.22], [r * 0.98, a + s * 0.4], [ri, a + s * 0.6]].forEach(([rr, aa]) => pts.push((cx + rr * Math.cos(aa)).toFixed(1) + ',' + (cy + rr * Math.sin(aa)).toFixed(1))); }
      return 'M' + pts.join('L') + 'Z'; };
    const Btn = (t, go, o) => { o = o || {}; return h('button', { key: o.k || t, onClick: go, disabled: o.dis, style: { background: o.bg || NAVY, color: o.c || '#fff', border: '3px solid ' + (o.bd || o.bg || NAVY), borderRadius: 14, padding: o.pad || '10px 16px', fontWeight: 900, fontSize: o.fs || 16, cursor: o.dis ? 'default' : 'pointer', opacity: o.dis ? 0.45 : 1, whiteSpace: 'nowrap', minHeight: 46, boxShadow: o.sh || 'none' } }, t); };

    function Banco(p) {
      const lv = p.lv, fijas = [];
      // piezas fijas del motor y ruedas
      if (lv.motor.g) fijas.push({ k: 'g' + lv.motor.g, x: lv.motor.x, y: lv.motor.y, l: 0, fijo: 1 }); if (lv.motor.p) fijas.push({ k: lv.motor.p, x: lv.motor.x, y: lv.motor.y, l: 0, fijo: 1 });
      lv.targets.forEach(t => { if (t.g) fijas.push({ k: 'g' + t.g, x: t.x, y: t.y, l: 0, fijo: 1 }); if (t.p) fijas.push({ k: t.p, x: t.x, y: t.y, l: 0, fijo: 1 }); });
      const [P, setP] = useState([]), [bl, setBl] = useState([]), [sel, setSel] = useState(null), [hov, setHov] = useState(null), [run, setRun] = useState(false), [fb, setFb] = useState(null), [lento, setLento] = useState(false), [pwm, setPwm] = useState(255), [bandaA, setBandaA] = useState(null), [toc, setToc] = useState(false), [t, setT] = useState(0), [shake, setShake] = useState(0);
      const [pred, setPred] = useState(null), svg = useRef(null), raf = useRef(0), t0 = useRef(0), tAcc = useRef(0), chk = useRef(0);
      const all = fijas.concat(P), S = sim(lv, all, bl, pwm), nUsed = P.length;
      useEffect(() => { let last = performance.now(); const f = n => { const dt = (n - last) / 1000; last = n; tAcc.current += dt * (run ? (lento ? 0.12 : 1) : 0); setT(tAcc.current); if (!toc) t0.current += dt; raf.current = requestAnimationFrame(f); }; raf.current = requestAnimationFrame(f); return () => cancelAnimationFrame(raf.current); }, [run, lento, toc]);
      useEffect(() => { if (!run) return; clearTimeout(chk.current); chk.current = setTimeout(() => { const r = check(lv, S, nUsed); if (r.ok && pred && S.tgt[0]) { const okp = Math.sign(S.tgt[0].wReal) === pred; r.t += okp ? '  🔮 ¡Predijeron bien el sentido!' : '  🔮 Predijeron ' + (pred > 0 ? '↻' : '↺') + ' pero giró ' + (S.tgt[0].wReal > 0 ? '↻' : '↺') + '.'; if (okp && p.onBonus) p.onBonus('pred', '¡Predicción correcta!'); }
        if (r.ok && p.onBonus && lv.sol && !lv.libre) { if (nUsed <= lv.sol.P.length) p.onBonus('min', 'Mínimas piezas (' + nUsed + ')'); if (costo <= costoSol + 1e-6) p.onBonus('eco', 'Ahorrador ($' + costo.toFixed(2) + ')'); }
        setFb(r); if (!r.ok) setShake(x => x + 1); p.onTry(r.ok); setPred(null); }, 1400); return () => clearTimeout(chk.current); }, [run]);
      // demostración: armar la solución
      const p_reg = p.reg; useEffect(() => { if (p_reg) p_reg(() => { if (!lv.sol) { setFb({ ok: true, t: 'Este reto no tiene una sola respuesta: ¡inventen la suya!' }); return; } if (lv.sol) { setP(lv.sol.P.map(q => Object.assign({}, q))); setBl((lv.sol.bl || []).map(b => Object.assign({}, b, { a: b.a + fijas.length, b: b.b + fijas.length }))); if (lv.sol.pwm) setPwm(lv.sol.pwm); setRun(false); setFb({ ok: true, t: 'Así se arma. Enciendan el motor para verlo.' }); setToc(true); } }); }, []);
      const inv = Object.assign({}, lv.inv); P.forEach(q => { inv[q.k] = (inv[q.k] || 0) - 1; });
      const PRE = { g8: 0.5, g16: 0.8, g24: 1.2, g40: 2, pc: 0.6, pg: 1 }, costo = P.reduce((a, q) => a + (PRE[q.k] || 0), 0) + bl.length * 0.4, costoSol = lv.sol ? lv.sol.P.reduce((a, q) => a + (PRE[q.k] || 0), 0) + (lv.sol.bl || []).length * 0.4 : 0;
      const bandasLibres = (lv.banda || 0) - bl.length;
      const capa = (x, y) => all.filter(q => q.x === x && q.y === y).length;
      const evalL = (k, x, y, l) => { const S2 = sim(lv, all.concat([{ k, x, y, l }]), bl, pwm), i = all.length; return { bad: S2.bad.has(i), mesh: S2.edges.some(e => (e.a === i || e.b === i) && e.ty === 'g') || S2.w[i] != null, l }; };
      const capaMejor = (k, x, y) => { const here = all.filter(q => q.x === x && q.y === y); if (here.length > 1) return -1; if (here.length === 1) return 1 - here[0].l; const a = evalL(k, x, y, 0), c = evalL(k, x, y, 1), sc = r => (r.bad ? 0 : 1) + (r.mesh && !r.bad ? 2 : 0); return sc(c) > sc(a) ? 1 : 0; };
      const prueba = (k, x, y) => { if (!k) return null; const l = capaMejor(k, x, y); if (l < 0) return { bad: true }; return evalL(k, x, y, l); };
      const poner = (x, y) => { if (run) setRun(false); setFb(null); setToc(true);
        if (!sel) { // quitar pieza del frente
          const idx = P.map((q, i) => [q, i]).filter(([q]) => q.x === x && q.y === y).sort((a, b) => b[0].l - a[0].l)[0]; if (!idx) return;
          const gi = fijas.length + idx[1]; setBl(bl.filter(b => b.a !== gi && b.b !== gi).map(b => ({ a: b.a > gi ? b.a - 1 : b.a, b: b.b > gi ? b.b - 1 : b.b, cruz: b.cruz }))); setP(P.filter((_, i) => i !== idx[1])); return; }
        if (sel === 'banda') { const pi = all.map((q, i) => [q, i]).filter(([q]) => q.x === x && q.y === y && PIEZA[q.k].t === 'p').sort((a, b) => b[0].l - a[0].l)[0]; if (!pi) return setFb({ ok: false, t: 'La banda va sobre una POLEA. Toquen una polea.' });
          if (bandaA == null) return setBandaA(pi[1]); if (bandaA === pi[1]) return setBandaA(null);
          const A = all[bandaA], Bq = all[pi[1]]; if (A.l !== Bq.l) { setBandaA(null); return setFb({ ok: false, t: 'Las dos poleas deben estar en la misma capa.' }); }
          setBl(bl.concat([{ a: bandaA, b: pi[1], cruz: false }])); setBandaA(null); if (bandasLibres <= 1) setSel(null); return; }
        if ((inv[sel] || 0) <= 0) return; const l = capaMejor(sel, x, y); if (l < 0) return setFb({ ok: false, t: 'En un eje caben máximo 2 piezas (una atrás y una adelante).' });
        setP(P.concat([{ k: sel, x, y, l }])); if ((inv[sel] || 0) <= 1) setSel(null); };
      const pt = e => { const s = svg.current; if (!s) return null; const r = s.getBoundingClientRect(), sx = (e.clientX - r.left) / r.width * W, sy = (e.clientY - r.top) / r.height * (H + 30); const x = Math.round((sx - PAD) / PX), y = Math.round((sy - PAD) / PX); if (x < 0 || y < 0 || x >= NX || y >= NY) return null; if (Math.hypot(sx - HX(x), sy - HY(y)) > PX * 0.48) return null; return [x, y]; };
      const drag = useRef(false);
      // ---------- dibujo ----------
      const els = [];
      els.push(h('rect', { key: 'bd', x: PAD - 30, y: PAD - 30, width: (NX - 1) * PX + 60, height: (NY - 1) * PX + 60, rx: 16, fill: '#1d4fc4', stroke: '#14378c', strokeWidth: 5 }));
      els.push(h('rect', { key: 'bd2', x: PAD - 24, y: PAD - 24, width: (NX - 1) * PX + 48, height: (NY - 1) * PX + 48, rx: 12, fill: 'none', stroke: 'rgba(255,255,255,.12)', strokeWidth: 2 }));
      for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) els.push(h('circle', { key: 'h' + i + j, cx: HX(i), cy: HY(j), r: 6.5, fill: '#0e2d78', stroke: '#3c6ee0', strokeWidth: 1.2 }));
      // regla de agujeros
      for (let i = 0; i < NX; i += 1) els.push(h('text', { key: 'rx' + i, x: HX(i), y: PAD - 36, textAnchor: 'middle', fontSize: 10, fill: '#9fb4dc', fontWeight: 700 }, String(i)));
      // ejes especiales
      const M = lv.motor;
      els.push(h('g', { key: 'mot', transform: 'translate(' + HX(M.x) + ',' + (HY(M.y) + (shake % 2 && S.stall ? 2 : 0)) + ')' }, h('rect', { x: -26, y: -26, width: 52, height: 52, rx: 8, fill: '#2b2f36', stroke: '#111', strokeWidth: 2, opacity: 0.9 })));
      lv.targets.forEach((tg, k) => { const st = S.tgt[k]; const on = run && st && st.wReal; els.push(h('g', { key: 'tg' + k, transform: 'translate(' + HX(tg.x) + ',' + HY(tg.y) + ')' }, h('circle', { r: 24, fill: 'none', stroke: on ? '#7fe0a0' : GOLD, strokeWidth: 3, strokeDasharray: '6 4' }))); });
      // fase de cada pieza
      const phase = i => { const T = S.th[i], ww = S.w[i]; if (ww == null) return 0; const base = t * ww / 60 * 2 * Math.PI; if (!T) return 0; if (T.ph != null) return base;
        if (T.co != null) return phase(T.co); const A = all[T.from], Bq = all[i]; if (T.ty !== 'g') return base; const pa = phase(T.from); return T.al + Math.PI + Math.PI / PIEZA[Bq.k].z - (pa - T.al) * PIEZA[A.k].z / PIEZA[Bq.k].z; };
      const ph = all.map((_, i) => { try { return phase(i); } catch (e) { return 0; } });
      // bandas (debajo)
      bl.forEach((b, k) => { const A = all[b.a], Bq = all[b.b]; if (!A || !Bq) return; const ra = PIEZA[A.k].r * MM, rb = PIEZA[Bq.k].r * MM, ax = HX(A.x), ay = HY(A.y), bx = HX(Bq.x), by = HY(Bq.y), d = Math.hypot(bx - ax, by - ay), al = Math.atan2(by - ay, bx - ax);
        let lines; if (!b.cruz) { const be = Math.acos(Math.max(-1, Math.min(1, (ra - rb) / d))); lines = [1, -1].map(s => [ax + ra * Math.cos(al + s * be), ay + ra * Math.sin(al + s * be), bx + rb * Math.cos(al + s * be), by + rb * Math.sin(al + s * be)]); }
        else { const be = Math.acos(Math.max(-1, Math.min(1, (ra + rb) / d))); lines = [1, -1].map(s => [ax + ra * Math.cos(al + s * be), ay + ra * Math.sin(al + s * be), bx - rb * Math.cos(al + s * be), by - rb * Math.sin(al + s * be)]); }
        lines.forEach((L, j) => els.push(h('line', { key: 'bl' + k + j, x1: L[0], y1: L[1], x2: L[2], y2: L[3], stroke: '#1a1a1a', strokeWidth: 5, strokeLinecap: 'round', strokeDasharray: run && S.w[b.a] ? '10 6' : 'none', strokeDashoffset: -t * 60 }))); });
      // piezas por capa
      [0, 1].forEach(L => all.forEach((q, i) => { if (q.l !== L) return; const Pq = PIEZA[q.k], cx = HX(q.x), cy = HY(q.y), bad = S.bad.has(i), fill = Pq.t === 'g' ? GCOL[Pq.z] : '#b8bec8';
        const g = []; if (Pq.t === 'g') { const r = Pq.z / 2 * MM; g.push(h('path', { key: 'p', d: gearPath(0, 0, r, Pq.z, 0), fill, stroke: bad ? BAD : 'rgba(0,0,0,.45)', strokeWidth: bad ? 3 : 1.2, opacity: L ? 0.93 : 1 }));
          if (Pq.z >= 24) g.push(h('circle', { key: 'c', r: r * 0.6, fill: 'none', stroke: 'rgba(0,0,0,.18)', strokeWidth: 2 })); if (Pq.z >= 16) [0, 1, 2, 3].forEach(k => g.push(h('circle', { key: 'o' + k, cx: r * 0.42 * Math.cos(k * Math.PI / 2), cy: r * 0.42 * Math.sin(k * Math.PI / 2), r: Math.min(5, r * 0.12), fill: 'rgba(0,0,0,.28)' })));
          g.push(h('line', { key: 'mk', x1: 0, y1: 0, x2: r * 0.78, y2: 0, stroke: '#fff', strokeWidth: 2.4, opacity: 0.8 })); }
        else { const r = Pq.r * MM; g.push(h('circle', { key: 'p', r: r + 2, fill: '#80868f', stroke: bad ? BAD : '#3a3f47', strokeWidth: bad ? 3 : 1.5 }), h('circle', { key: 'q', r: r - 2, fill, stroke: '#5a606a', strokeWidth: 2 }), h('line', { key: 'mk', x1: 0, y1: 0, x2: r - 3, y2: 0, stroke: '#fff', strokeWidth: 2.4 })); }
        g.push(h('circle', { key: 'e', r: 4.2, fill: '#d9dde3', stroke: '#555', strokeWidth: 1.2 }));
        els.push(h('g', { key: 'pz' + i, transform: 'translate(' + cx + ',' + cy + ') rotate(' + (ph[i] * 180 / Math.PI) + ')', style: { filter: L ? 'drop-shadow(0 3px 3px rgba(0,0,0,.45))' : 'drop-shadow(0 1px 1px rgba(0,0,0,.35))', cursor: 'pointer' } }, ...g)); }));
      // indicadores de rpm y sentido
      if (run) all.forEach((q, i) => { const ww = S.w[i]; if (!ww || all.findIndex(o => o.x === q.x && o.y === q.y) !== i) return; const r = ext(PIEZA[q.k]) * MM; els.push(h('text', { key: 'rp' + i, x: HX(q.x), y: HY(q.y) - r - 6, textAnchor: 'middle', fontSize: 11, fontWeight: 900, fill: '#fff', stroke: '#0a1a3a', strokeWidth: 3, paintOrder: 'stroke' }, (ww > 0 ? '↻ ' : '↺ ') + Math.round(Math.abs(ww)) + ' rpm')); });
      // etiquetas encima de todo (no quedan tapadas por los engranajes)
      const rMax = (x, y, d0) => Math.max(d0, ...all.filter(q => q.x === x && q.y === y).map(q => ext(PIEZA[q.k]) * MM));
      const pill = (key, x, y, txt, bg) => { const w = txt.length * 6.6 + 16; els.push(h('g', { key, style: { pointerEvents: 'none' } }, h('rect', { x: x - w / 2, y: y - 11, width: w, height: 20, rx: 10, fill: bg, stroke: 'rgba(255,255,255,.7)', strokeWidth: 1.2 }), h('text', { x, y: y + 4, textAnchor: 'middle', fontSize: 11.5, fontWeight: 900, fill: '#fff' }, txt))); };
      { const r = rMax(M.x, M.y, 26), y = HY(M.y) + r + 14 > H - 4 ? HY(M.y) - r - (run ? 30 : 14) : HY(M.y) + r + 14; pill('ml', HX(M.x), y, '⚡ MOTOR ' + S.rpm0 + ' rpm', '#2b2f36'); }
      lv.targets.forEach((tg, k) => { const r = rMax(tg.x, tg.y, 26), y = HY(tg.y) + r + 14 > H - 4 ? HY(tg.y) - r - (run ? 30 : 14) : HY(tg.y) + r + 14; pill('tl' + k, HX(tg.x), y, (tg.n || '🎯') + (tg.carga ? '  carga ' + tg.carga : ' rueda'), '#a8650a'); });
      // fantasma de colocación
      if (hov && sel && sel !== 'banda') { const pr = prueba(sel, hov[0], hov[1]); const Pq = PIEZA[sel], r = rad(Pq) * MM; els.push(h('g', { key: 'gh', transform: 'translate(' + HX(hov[0]) + ',' + HY(hov[1]) + ')', style: { pointerEvents: 'none' } }, Pq.t === 'g' ? h('path', { d: gearPath(0, 0, r, Pq.z, 0), fill: pr && !pr.bad ? 'rgba(127,224,160,.55)' : 'rgba(211,59,44,.55)', stroke: '#fff', strokeWidth: 1.5 }) : h('circle', { r: r + 2, fill: pr && !pr.bad ? 'rgba(127,224,160,.55)' : 'rgba(211,59,44,.55)', stroke: '#fff', strokeWidth: 1.5 }), h('text', { y: r + 16, textAnchor: 'middle', fontSize: 11, fontWeight: 900, fill: '#fff', stroke: '#0a1a3a', strokeWidth: 3, paintOrder: 'stroke' }, (pr && pr.bad ? '✗ choca' : pr && pr.mesh ? '✓ engrana' : '· no toca') + (pr && pr.l === 1 ? ' (adelante)' : '')))); }
      if (bandaA != null) { const A = all[bandaA]; els.push(h('circle', { key: 'ba', cx: HX(A.x), cy: HY(A.y), r: PIEZA[A.k].r * MM + 8, fill: 'none', stroke: GOLD, strokeWidth: 3, strokeDasharray: '5 4' })); }
      // mano guía
      if (!toc && lv.sol && lv.sol.P[0]) { const q = lv.sol.P[0], k = (t0.current % 3) / 3, x0 = W / 2, y0 = H + 10, x1 = HX(q.x), y1 = HY(q.y), e = k < 0.7 ? k / 0.7 : 1; els.push(h('text', { key: 'mano', x: x0 + (x1 - x0) * e, y: y0 + (y1 - y0) * e + 14, fontSize: 30, textAnchor: 'middle', opacity: k > 0.9 ? 0 : 1, style: { pointerEvents: 'none' } }, '👆')); }
      const ev = {
        onPointerMove: e => { const q = pt(e); setHov(q); },
        onPointerLeave: () => setHov(null),
        onPointerUp: e => { const q = pt(e); if (q) poner(q[0], q[1]); drag.current = false; }
      };
      // ---------- bandeja ----------
      const tray = Object.keys(lv.inv).filter(k => lv.inv[k] > 0).map(k => { const Pq = PIEZA[k], n = inv[k] || 0, on = sel === k, r = Pq.t === 'g' ? Math.min(26, Pq.z / 2 * MM * 0.6 + 6) : Pq.r * MM * 0.8 + 4;
        return h('button', { key: k, onPointerDown: () => { if (n > 0) { setSel(k); setToc(true); setBandaA(null); } }, disabled: n <= 0, style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, padding: '6px 8px', minWidth: 74, borderRadius: 12, border: '3px solid ' + (on ? GOLD : '#c3cdd9'), background: on ? '#fff6d1' : '#fff', cursor: n > 0 ? 'grab' : 'default', opacity: n > 0 ? 1 : 0.35, touchAction: 'none' } },
          h('svg', { viewBox: '-30 -30 60 60', style: { width: 54, height: 54 } }, Pq.t === 'g' ? h('path', { d: gearPath(0, 0, r, Pq.z, 0), fill: GCOL[Pq.z], stroke: 'rgba(0,0,0,.4)' }) : h('circle', { r, fill: '#b8bec8', stroke: '#5a606a', strokeWidth: 3 }), h('circle', { r: 3.5, fill: '#ddd', stroke: '#555' })),
          D({ fontSize: 12, fontWeight: 900, color: '#13202e', whiteSpace: 'nowrap' }, Pq.t === 'g' ? Pq.z + ' dientes' : Pq.n), D({ fontSize: 12, fontWeight: 800, color: n ? '#2563c9' : '#999' }, '× ' + n)); });
      if (lv.banda) tray.push(h('button', { key: 'banda', onClick: () => { setSel(sel === 'banda' ? null : 'banda'); setBandaA(null); setToc(true); }, disabled: bandasLibres <= 0, style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, padding: '6px 8px', minWidth: 74, borderRadius: 12, border: '3px solid ' + (sel === 'banda' ? GOLD : '#c3cdd9'), background: sel === 'banda' ? '#fff6d1' : '#fff', cursor: 'pointer', opacity: bandasLibres > 0 ? 1 : 0.35 } }, D({ fontSize: 30, lineHeight: '54px' }, '🔗'), D({ fontSize: 12, fontWeight: 900 }, 'Banda'), D({ fontSize: 12, fontWeight: 800, color: '#2563c9' }, '× ' + bandasLibres)));
      const tier = ['', 'APRENDIZ', 'TÉCNICO', 'INGENIERO'][lv.tier] || '', tc = ['', '#1f9d55', '#2563c9', '#a8650a'][lv.tier];
      const msg = sel === 'banda' ? (bandaA == null ? '🔗 Toquen la primera polea.' : '🔗 Ahora toquen la segunda polea.') : sel ? '👉 Toquen un agujero de la placa para poner la pieza. Verde = encaja.' : nUsed ? 'Toquen una pieza de la placa para quitarla.' : '👇 Elijan una pieza de la bandeja.';
      return D({ display: 'flex', flexDirection: 'column', gap: 10 },
        D({ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }, D({ background: tc, color: '#fff', fontWeight: 900, fontSize: 12, letterSpacing: '.1em', borderRadius: 999, padding: '4px 12px', whiteSpace: 'nowrap' }, tier), D({ fontSize: 19, fontWeight: 900, color: '#13202e', flex: 1, minWidth: 220, lineHeight: 1.25 }, lv.obj)),
        D({ background: '#0a1a3a', borderRadius: 18, padding: 6 }, h('svg', Object.assign({ ref: svg, viewBox: '0 0 ' + W + ' ' + (H + 30), style: { width: '100%', height: 'auto', display: 'block', touchAction: 'none', userSelect: 'none' } }, ev), ...els)),
        D({ fontSize: 15, fontWeight: 800, color: '#2c3e57', textAlign: 'center' }, msg),
        D({ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }, ...tray),
        lv.pwm ? D({ display: 'flex', alignItems: 'center', gap: 10, background: '#eef3fb', borderRadius: 12, padding: '8px 12px', flexWrap: 'wrap' }, D({ fontWeight: 900, whiteSpace: 'nowrap' }, 'analogWrite(ENA, ' + pwm + ')'), h('input', { type: 'range', min: 60, max: 255, step: 5, value: pwm, onChange: e => { setPwm(Number(e.target.value)); setFb(null); }, style: { flex: 1, minWidth: 160 } }), D({ fontWeight: 800, color: '#2563c9', whiteSpace: 'nowrap' }, 'motor ' + S.rpm0 + ' rpm')) : null,
        D({ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center', fontWeight: 900, fontSize: 14, color: '#2c3e57' }, D({}, '🧩 Piezas: ' + nUsed + (lv.sol && !lv.libre ? ' (récord: ' + lv.sol.P.length + ')' : '')), D({}, '💰 Costo: $' + costo.toFixed(2) + (lv.sol && !lv.libre ? ' (mínimo: $' + costoSol.toFixed(2) + ')' : '')), lv.max ? D({ color: '#a8650a' }, '⚠ máximo ' + lv.max + ' piezas') : null),
        D({ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' },
          !run && lv.targets.length ? Btn('🔮 Predigo ↻', () => { setPred(1); setFb(null); setRun(true); setToc(true); }, { bg: '#5b3cc4', k: 'p1' }) : null, !run && lv.targets.length ? Btn('🔮 Predigo ↺', () => { setPred(-1); setFb(null); setRun(true); setToc(true); }, { bg: '#5b3cc4', k: 'p2' }) : null,
          Btn(run ? '■ Apagar' : '▶ Encender motor', () => { setFb(null); setRun(!run); setToc(true); }, { bg: run ? BAD : OK }),
          bl.length && lv.cruz ? Btn(bl[bl.length - 1].cruz ? '⟷ Banda normal' : '✕ Cruzar banda', () => { setBl(bl.map((b, i) => i === bl.length - 1 ? Object.assign({}, b, { cruz: !b.cruz }) : b)); setRun(false); setFb(null); }, { bg: '#fff', c: NAVY }) : null,
          Btn(lento ? '🐢 Normal' : '🐢 Cámara lenta', () => setLento(!lento), { bg: '#fff', c: NAVY }),
          Btn('↺ Vaciar', () => { setP([]); setBl([]); setRun(false); setFb(null); setSel(null); }, { bg: '#fff', c: NAVY })),
        fb ? D({ fontSize: 17, fontWeight: 800, textAlign: 'center', color: fb.ok ? OK : BAD, lineHeight: 1.35 }, (fb.ok ? '✅ ' : '⚠️ ') + fb.t) : D({ minHeight: 24 }),
        fb && !fb.ok ? D({ fontSize: 14, color: '#5d6b7e', textAlign: 'center', fontWeight: 700 }, '💡 ' + lv.tip) : null);
    }
    const out = {}; Object.keys(LV).forEach(id => { out[id] = p => h(Banco, Object.assign({}, p, { lv: LV[id] })); });
    return out;
  }

  // ---------- soluciones (verificadas por búsqueda) ----------
  const LV = Object.assign({}, L8, L9);
  function fijasDe(lv) { const f = []; if (lv.motor.g) f.push({ k: 'g' + lv.motor.g, x: lv.motor.x, y: lv.motor.y, l: 0 }); if (lv.motor.p) f.push({ k: lv.motor.p, x: lv.motor.x, y: lv.motor.y, l: 0 }); lv.targets.forEach(t => { if (t.g) f.push({ k: 'g' + t.g, x: t.x, y: t.y, l: 0 }); if (t.p) f.push({ k: t.p, x: t.x, y: t.y, l: 0 }); }); return f; }
  function buscar(lv, maxD) {
    const F = fijasDe(lv), kinds = Object.keys(lv.inv).filter(k => PIEZA[k].t === 'g');
    let best = null; const pwms = lv.pwm ? [255, 230, 200, 180, 160, 140, 120, 100, 80] : [null];
    const rec = (P, inv) => { if (best) return; for (const pw of pwms) { const S = sim(lv, F.concat(P), [], pw); if (check(lv, S, P.length).ok) { best = { P: P.slice(), pwm: pw }; return; } }
      if (P.length >= maxD) return; const S = sim(lv, F.concat(P), [], 255); const all = F.concat(P);
      const turning = all.map((q, i) => i).filter(i => S.w[i] != null && !S.bad.has(i));
      for (const i of turning) { const A = all[i];
        for (const k of kinds) { if (!(inv[k] > 0)) continue; const z = PIEZA[k].z;
          // mismo eje, capa delantera
          if (all.filter(q => q.x === A.x && q.y === A.y).length === 1) { const n = { k, x: A.x, y: A.y, l: 1 }; inv[k]--; P.push(n); rec(P, inv); P.pop(); inv[k]++; if (best) return; }
          if (PIEZA[A.k].t !== 'g') continue; const d = (PIEZA[A.k].z + z) / 16;
          for (let dx = -6; dx <= 6; dx++) for (let dy = -6; dy <= 6; dy++) { if (Math.abs(Math.hypot(dx, dy) - d) * 8 > 0.35) continue; const x = A.x + dx, y = A.y + dy; if (x < 0 || y < 0 || x >= NX || y >= NY) continue;
            const l = all.filter(q => q.x === x && q.y === y).length; if (l > 1) continue; const n = { k, x, y, l: A.l }; if (l === 1 && all.find(q => q.x === x && q.y === y).l === A.l) continue; if (l === 1) n.l = 1 - all.find(q => q.x === x && q.y === y).l; if (n.l !== A.l) continue;
            const S2 = sim(lv, all.concat([n]), [], 255); if (S2.bad.has(all.length) || S2.w[all.length] == null) continue;
            inv[k]--; P.push(n); rec(P, inv); P.pop(); inv[k]++; if (best) return; } } } };
    rec([], Object.assign({}, lv.inv)); return best;
  }
  const SOLS = {
    B1: { P: [{ k: 'g24', x: 5, y: 4, l: 0 }] },
    B2: { P: [{ k: 'g8', x: 4, y: 3, l: 0 }, { k: 'g24', x: 6, y: 3, l: 0 }] },
    B3: { P: [{ k: 'g40', x: 6, y: 4, l: 0 }, { k: 'g8', x: 9, y: 4, l: 0 }] },
    B4: { P: [{ k: 'g40', x: 5, y: 4, l: 0 }, { k: 'g24', x: 9, y: 4, l: 0 }] },
    B5: { P: [{ k: 'g24', x: 4, y: 2, l: 0 }, { k: 'g8', x: 4, y: 2, l: 1 }, { k: 'g40', x: 4, y: 5, l: 1 }, { k: 'g40', x: 9, y: 5, l: 1 }] },
    B9: { P: [{ k: 'g8', x: 4, y: 4, l: 0 }, { k: 'g8', x: 8, y: 4, l: 0 }, { k: 'g8', x: 9, y: 4, l: 0 }] },
    B10: { P: [{ k: 'g8', x: 1, y: 3, l: 0 }, { k: 'g24', x: 1, y: 5, l: 0 }, { k: 'g40', x: 5, y: 5, l: 0 }, { k: 'g40', x: 10, y: 5, l: 0 }] },
    R1: { P: [{ k: 'g40', x: 5, y: 4, l: 0 }, { k: 'g24', x: 9, y: 4, l: 0 }] },
    R3: { P: [{ k: 'g8', x: 4, y: 4, l: 0 }, { k: 'g8', x: 8, y: 4, l: 0 }] },
    R4: { P: [{ k: 'g40', x: 2, y: 5, l: 0 }, { k: 'g24', x: 2, y: 5, l: 1 }, { k: 'g24', x: 5, y: 5, l: 1 }, { k: 'g40', x: 9, y: 5, l: 1 }] },
    R2: { P: [{ k: 'g40', x: 5, y: 4, l: 0 }, { k: 'g24', x: 9, y: 4, l: 0 }], pwm: 200 }
  };
  Object.keys(SOLS).forEach(id => { LV[id].sol = SOLS[id]; });
  const F = id => fijasDe(LV[id]).length;
  LV.B6.sol = { P: [], bl: [{ a: 0 - F('B6'), b: 1 - F('B6') }] };
  LV.B7.sol = { P: [], bl: [{ a: 0 - F('B7'), b: 1 - F('B7'), cruz: true }] };
  LV.B8.sol = { P: [{ k: 'pc', x: 2, y: 4, l: 0 }, { k: 'pg', x: 10, y: 4, l: 0 }], bl: [{ a: 0, b: 1 }] };

  // ---------- registro en el Taller ----------
  const make0 = INV.make;
  INV.make = function (React) { const c = make0(React); if (!make0._b) make0._b = makeBanco(React); return Object.assign(c, make0._b); };
  const G8 = '#f2a23a', G9 = '#2563c9';
  INV.MAQ['8vo'] = [['B1', 'Conecta el motor', '⚙️', G8], ['B2', 'Gira al revés', '🔄', G8], ['B3', 'Triple velocidad', '⚡', G8], ['B4', 'Sube la caja', '📦', G8], ['B5', 'Caja muy pesada', '🏋️', G8], ['B6', 'Banda y poleas', '🔗', G8], ['B7', 'Banda cruzada', '✖️', G8], ['B8', 'Mitad de velocidad', '🐢', G8], ['B9', 'Dos ruedas', '🅰️', G8], ['B10', 'Reto 12 rpm', '🎯', G8], ['B11', 'Reto libre ⭐', '🏆', G8], ['Palanca', 'Equilibra la palanca', '⚖️', G8]];
  INV.MAQ['9no'] = INV.MAQ['9no'].concat([['R1', 'Caja reductora', '⛰', G9], ['R2', 'Velocidad exacta', '📶', G9], ['R3', 'Tracción', '🛞', G9], ['R4', 'Reto rampa', '🏁', G9]]);
  INV.TIT['8vo'] = 'Banco de mecanismos';
  { const S = {'B1':'eng','B2':'eng','B3':'eng','B9':'eng','B10':'eng','B4':'fue','B5':'fue','B6':'pol','B7':'pol','B8':'pol','Palanca':'pal','B11':'lib'}, ORD = ['eng', 'fue', 'pol', 'pal', 'lib']; INV.MAQ['8vo'] = INV.MAQ['8vo'].map(q => q.slice(0, 4).concat([S[q[0]] || 'lib'])).sort((a, b) => ORD.indexOf(a[4]) - ORD.indexOf(b[4])); }
  INV.SEC = Object.assign(INV.SEC || {}, { '8vo': [['eng', '⚙️ Engranajes', 'Conectar, sentido de giro y velocidad'], ['fue', '🏋️ Fuerza y reducción', 'Mover cargas pesadas'], ['pol', '🔗 Poleas y bandas', 'Transmitir a distancia'], ['pal', '⚖️ Palancas', 'Equilibrio y fuerza'], ['lib', '🏆 Reto libre', 'Inventen su máquina']] });
  INV.BANCO = { LV, sim, check, buscar, META: 10 };
}
  (function espera() { const w = window; if (w.INV) boot(); else setTimeout(espera, 25); })();
})();
