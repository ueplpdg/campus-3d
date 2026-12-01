// Taller de Inventos · BANCO DE MEDICIÓN (10mo) · calibrador pie de rey realista con nonio.
// La corredera se arrastra; las mordazas se detienen al tocar la pieza (no la atraviesan).
(function () {
  function boot() {
  const INV = window.INV; if (!INV || INV.MEDIR) return;
  const hs = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = seed => { let a = hs(seed) || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  // niveles
  const LV = {
    M1: { tier: 1, modo: 'ext', res: 0.1, pieza: 'cil', ayuda: 'siempre', obj: 'Mide el DIÁMETRO del eje: cierra las mordazas sobre él y lee la medida.', min: 8, max: 30 },
    M2: { tier: 2, modo: 'ext', res: 0.1, pieza: 'blo', ayuda: 'falla', obj: 'Mide el ANCHO del bloque con el calibrador (resolución 0,1 mm).', min: 12, max: 60 },
    M3: { tier: 2, modo: 'int', res: 0.1, pieza: 'tub', ayuda: 'falla', obj: 'Mide el diámetro INTERIOR del tubo con las mordazas de arriba.', min: 10, max: 40 },
    M4: { tier: 3, modo: 'prof', res: 0.1, pieza: 'agu', ayuda: 'no', obj: 'Mide la PROFUNDIDAD del agujero con la varilla del extremo.', min: 8, max: 45 },
    M5: { tier: 3, modo: 'ext', res: 0.05, pieza: 'cil', ayuda: 'no', obj: 'Calibrador de precisión 0,05 mm: mide el diámetro del rodamiento.', min: 15, max: 55 }
  };
  const TIPS = {
    ext: 'Lean los mm enteros donde cae el 0 del nonio. Después busquen la rayita del nonio que coincide EXACTO con una del regla: esa da los décimos.',
    int: 'Las mordazas de ARRIBA se abren dentro del agujero. Ábranlas hasta que toquen las paredes y lean igual que siempre.',
    prof: 'Apoyen el extremo en el borde del agujero y saquen la varilla hasta que toque el fondo. Se lee igual: mm enteros + rayita que coincide.'
  };
  const PXM = 4.4, X0 = 70, LEN = 150;

  function makeMedir(React) {
    const h = React.createElement, { useState, useEffect, useRef } = React;
    const D = (st, ...c) => h('div', { style: st }, ...c);
    const NAVY = '#0a1a3a', GOLD = '#f0c419', OK = '#1f9d55', BAD = '#d33b2c';
    const Btn = (t, go, o) => { o = o || {}; return h('button', { key: o.k || t, onClick: go, disabled: o.dis, style: { background: o.bg || NAVY, color: o.c || '#fff', border: '3px solid ' + (o.bd || o.bg || NAVY), borderRadius: 14, padding: '10px 16px', fontWeight: 900, fontSize: 16, cursor: o.dis ? 'default' : 'pointer', opacity: o.dis ? 0.45 : 1, whiteSpace: 'nowrap', minHeight: 46 } }, t); };
    const fmt = (v, r) => v.toFixed(r < 0.1 ? 2 : 1).replace('.', ',');

    function Medir(p) {
      const lv = p.lv, res = lv.res, nd = res === 0.05 ? 20 : 10, span = res === 0.05 ? 39 : 9, dv = span / nd;
      const [Dm] = useState(() => { const r = rng(p.seed + lv.modo), n = Math.round((lv.min + r() * (lv.max - lv.min)) / res); return Math.round(n * res * 100) / 100; });
      const [s, setS] = useState(lv.modo === 'ext' ? Math.min(LEN - 45, Dm + 18) : 2), [txt, setTxt] = useState(''), [fb, setFb] = useState(null), [tries, setTries] = useState(0), [toc, setToc] = useState(false), [t, setT] = useState(0);
      const svg = useRef(null), drag = useRef(null);
      useEffect(() => { let a; const f = n => { setT(n / 1000); a = requestAnimationFrame(f); }; if (!toc) a = requestAnimationFrame(f); return () => cancelAnimationFrame(a); }, [toc]);
      useEffect(() => { if (p.reg) p.reg(() => { setS(Dm); setTxt(fmt(Dm, res)); setToc(true); setFb({ ok: true, t: 'Así se lee: ' + fmt(Dm, res) + ' mm. Presionen «Comprobar».' }); }); }, []);
      const clamp = v => { v = Math.max(0, Math.min(LEN - 40, v)); if (lv.modo === 'ext') v = Math.max(Dm, v); else v = Math.min(Dm, v); return v; };
      const toca = Math.abs(s - Dm) < 0.005;
      const W = 900, H = 330, sx = mm => X0 + mm * PXM;
      const onMove = e => { if (!drag.current || !svg.current) return; const r = svg.current.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W; let v = drag.current.s0 + (x - drag.current.x0) / PXM; v = Math.round(v / 0.01) * 0.01; if (Math.abs(v - Dm) < 0.6) v = Dm; setS(clamp(v)); setFb(null); };
      const els = [];
      // regleta (cuerpo)
      els.push(h('rect', { key: 'beam', x: X0 - 40, y: 100, width: LEN * PXM + 60, height: 46, rx: 4, fill: '#d6dbe2', stroke: '#8c939d', strokeWidth: 2 }));
      for (let m = 0; m <= LEN; m++) { const x = sx(m), L = m % 10 === 0 ? 18 : m % 5 === 0 ? 13 : 8; els.push(h('line', { key: 'm' + m, x1: x, y1: 100, x2: x, y2: 100 + L, stroke: '#1b1f24', strokeWidth: m % 10 ? 1 : 1.6 })); if (m % 10 === 0) els.push(h('text', { key: 'mt' + m, x, y: 132, textAnchor: 'middle', fontSize: 12, fontWeight: 800, fill: '#1b1f24' }, String(m / 10))); }
      els.push(h('text', { key: 'cm', x: X0 + LEN * PXM + 4, y: 132, fontSize: 11, fill: '#555', fontWeight: 800 }, 'cm'));
      // mordaza fija
      els.push(h('path', { key: 'fj', d: `M${X0 - 40} 146 L${X0} 146 L${X0} 250 L${X0 - 14} 262 L${X0 - 40} 262 Z`, fill: '#c3c9d1', stroke: '#7b828c', strokeWidth: 2 }));
      els.push(h('path', { key: 'fji', d: `M${X0 - 22} 100 L${X0} 100 L${X0} 58 L${X0 - 10} 50 L${X0 - 22} 58 Z`, fill: '#c3c9d1', stroke: '#7b828c', strokeWidth: 2 }));
      // pieza
      const pc = '#b07a3a', pc2 = '#e0a95b';
      if (lv.modo === 'ext') { const w = Dm * PXM; if (lv.pieza === 'cil') els.push(h('g', { key: 'pz' }, h('rect', { x: X0, y: 176, width: w, height: 70, fill: 'url(#gcil)', stroke: '#6d4b22', strokeWidth: 1.5 }), h('ellipse', { cx: X0 + w / 2, cy: 176, rx: w / 2, ry: 7, fill: pc2, stroke: '#6d4b22' })));
        else els.push(h('rect', { key: 'pz', x: X0, y: 168, width: w, height: 78, fill: pc, stroke: '#6d4b22', strokeWidth: 1.5 })); }
      if (lv.modo === 'int') { const w = Dm * PXM; els.push(h('g', { key: 'pz' }, h('rect', { x: X0 - 26, y: 20, width: w + 52, height: 30, fill: pc, stroke: '#6d4b22' }), h('rect', { x: X0, y: 20, width: w, height: 30, fill: '#10213f' }), h('text', { x: X0 + w / 2, y: 16, textAnchor: 'middle', fontSize: 11, fontWeight: 800, fill: '#fff' }, 'agujero del tubo'))); }
      if (lv.modo === 'prof') { const bx = X0 + (LEN + 8) * PXM, d = Dm * PXM; els.push(h('g', { key: 'pz' }, h('rect', { x: bx + 4, y: 66, width: 70, height: 150, fill: pc, stroke: '#6d4b22' }), h('rect', { x: bx + 4, y: 117, width: Math.min(66, d), height: 14, fill: '#10213f' }))); }
      // corredera (vernier) en s mm
      const cx = sx(s);
      const cor = [h('rect', { key: 'cb', x: cx - 4, y: 92, width: span * PXM + 30, height: 62, rx: 6, fill: 'rgba(238,241,245,.35)', stroke: '#6f7782', strokeWidth: 2 }), h('rect', { key: 'cb2', x: cx - 4, y: 132, width: span * PXM + 30, height: 22, fill: '#eef1f5' }),
        h('path', { key: 'cj', d: `M${cx} 154 L${cx + 26} 154 L${cx + 26} 262 L${cx + 14} 262 L${cx} 250 Z`, fill: '#d0d5dc', stroke: '#6f7782', strokeWidth: 2 }),
        h('path', { key: 'cji', d: `M${cx} 92 L${cx + 22} 92 L${cx + 22} 58 L${cx + 12} 50 L${cx} 58 Z`, fill: '#d0d5dc', stroke: '#6f7782', strokeWidth: 2 }),
        h('rect', { key: 'tor', x: cx + span * PXM - 10, y: 86, width: 20, height: 8, rx: 2, fill: '#9aa1ab' })];
      for (let k = 0; k <= nd; k++) { const x = cx + k * dv * PXM; cor.push(h('line', { key: 'v' + k, x1: x, y1: 133, x2: x, y2: 133 + (k % 5 === 0 ? 12 : 8), stroke: '#1b1f24', strokeWidth: k % 5 ? 1 : 1.5 })); if (k % (nd / 10 * 5) === 0 || (nd === 10 && k % 5 === 0)) cor.push(h('text', { key: 'vt' + k, x, y: 153, textAnchor: 'middle', fontSize: 9, fontWeight: 800, fill: '#1b1f24' }, String(nd === 20 ? k * 5 : k))); }
      // varilla de profundidad
      cor.push(h('rect', { key: 'rod', x: X0 + LEN * PXM + 20 - 0, y: 121, width: Math.max(0, s * PXM), height: 6, fill: '#9aa1ab', stroke: '#6f7782' }));
      els.push(h('g', { key: 'cor', style: { cursor: 'ew-resize' }, onPointerDown: e => { drag.current = { x0: (e.clientX - svg.current.getBoundingClientRect().left) / svg.current.getBoundingClientRect().width * W, s0: s }; setToc(true); try { e.target.setPointerCapture(e.pointerId); } catch (x) {} } }, ...cor));
      if (toca) els.push(h('text', { key: 'tc', x: cx + 13, y: 284, textAnchor: 'middle', fontSize: 13, fontWeight: 900, fill: OK }, '✓ toca la pieza'));
      else els.push(h('text', { key: 'tc', x: cx + 13, y: 284, textAnchor: 'middle', fontSize: 13, fontWeight: 900, fill: '#c98a00' }, lv.modo === 'ext' ? '← cierren hasta tocar' : 'abran hasta tocar →'));
      if (!toc) { const k = (t % 2.4) / 2.4; els.push(h('text', { key: 'mano', x: cx + 40 + (lv.modo === 'ext' ? -60 : 60) * Math.min(1, k * 1.4), y: 128, fontSize: 30, textAnchor: 'middle', style: { pointerEvents: 'none' } }, '👆')); }
      // lupa del nonio
      const showAyuda = lv.ayuda === 'siempre' || (lv.ayuda === 'falla' && tries > 0) || p.apoyo;
      const Z = 18, zw = 620, zm0 = Math.floor(s) - 2, zx = mm => 20 + (mm - zm0) * Z, zel = [h('rect', { key: 'zb', x: 0, y: 0, width: zw, height: 160, rx: 10, fill: '#f4f6f9', stroke: '#9aa1ab' }), h('rect', { key: 'zv', x: 0, y: 62, width: zw, height: 56, fill: '#e3e8ef' })];
      for (let m = zm0; m <= zm0 + Math.ceil(zw / Z); m++) { const x = zx(m); if (x > zw - 6) break; zel.push(h('line', { key: 'zm' + m, x1: x, y1: 62 - (m % 10 === 0 ? 30 : m % 5 === 0 ? 22 : 15), x2: x, y2: 62, stroke: '#1b1f24', strokeWidth: m % 10 ? 1.4 : 2.2 })); if (m % 5 === 0) zel.push(h('text', { key: 'zt' + m, x, y: 20, textAnchor: 'middle', fontSize: m % 10 ? 11 : 14, fontWeight: 900, fill: m % 10 ? '#555' : '#111' }, m + (m % 10 ? '' : ' mm'))); }
      let co = -1, best = 9; for (let k = 0; k <= nd; k++) { const v = s + k * dv, e = Math.abs(v - Math.round(v)); if (e < best) { best = e; co = k; } }
      for (let k = 0; k <= nd; k++) { const x = zx(s + k * dv); if (x > zw - 6) break; const hi = showAyuda && toca && k === co, lab = nd === 20 ? (k % 10 === 0) : (k % 5 === 0); zel.push(h('line', { key: 'zv' + k, x1: x, y1: 62, x2: x, y2: 62 + (lab ? 30 : 20), stroke: hi ? OK : '#1b1f24', strokeWidth: hi ? 4 : lab ? 2.2 : 1.4 })); if (lab) zel.push(h('text', { key: 'zvt' + k, x, y: 108, textAnchor: 'middle', fontSize: 12, fontWeight: 900, fill: '#333' }, String(nd === 20 ? k * 5 : k))); if (hi) zel.push(h('text', { key: 'zva', x, y: 116, textAnchor: 'middle', fontSize: 14, fill: OK }, '▲')); }
      if (showAyuda && toca) { zel.push(h('line', { key: 'z0', x1: zx(s), y1: 62, x2: zx(s), y2: 96, stroke: '#2563c9', strokeWidth: 3 }), h('text', { key: 'z0t', x: 14, y: 140, fontSize: 13, fontWeight: 900, fill: '#2563c9' }, '│ azul: el 0 del nonio pasó los ' + Math.floor(s + 1e-6) + ' mm'), h('text', { key: 'z1t', x: 14, y: 156, fontSize: 13, fontWeight: 900, fill: OK }, '▲ verde: la rayita del nonio que coincide exacto con una del regla')); }
      const ok = () => { const v = parseFloat(String(txt).replace(',', '.')); if (!toca) { setFb({ ok: false, t: lv.modo === 'ext' ? 'Las mordazas no tocan la pieza: ciérrenlas más.' : 'Todavía no tocan: ábranlas más.' }); setTries(tries + 1); return p.onTry(false); }
        if (isNaN(v)) return setFb({ ok: false, t: 'Escriban la medida en mm, por ejemplo 23,4.' });
        const ent = Math.floor(Dm + 1e-6), good = Math.abs(v - Dm) <= res / 2 + 1e-6; setTries(tries + 1);
        if (good) setFb({ ok: true, t: '¡Exacto! ' + fmt(Dm, res) + ' mm = ' + ent + ' mm enteros + ' + Math.round((Dm - ent) / res) + ' rayitas × ' + String(res).replace('.', ',') + ' mm.' });
        else setFb({ ok: false, t: Math.floor(v) !== ent ? 'Los mm enteros no están bien: miren dónde cae el 0 del nonio en la regla.' : 'Los mm enteros están bien. Revisen qué rayita del nonio coincide exacto con una del regla.' });
        p.onTry(good); };
      const tier = ['', 'APRENDIZ', 'TÉCNICO', 'INGENIERO'][lv.tier], tc = ['', OK, '#2563c9', '#a8650a'][lv.tier];
      return D({ display: 'flex', flexDirection: 'column', gap: 10 },
        D({ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }, D({ background: tc, color: '#fff', fontWeight: 900, fontSize: 12, letterSpacing: '.1em', borderRadius: 999, padding: '4px 12px' }, tier), D({ fontSize: 19, fontWeight: 900, color: '#13202e', flex: 1, minWidth: 220, lineHeight: 1.25 }, lv.obj)),
        D({ background: '#0a1a3a', borderRadius: 18, padding: 6 }, h('svg', { ref: svg, viewBox: '0 0 ' + W + ' ' + H, onPointerMove: onMove, onPointerUp: () => { drag.current = null; }, onPointerLeave: () => { drag.current = null; }, style: { width: '100%', height: 'auto', display: 'block', touchAction: 'none', userSelect: 'none' } },
          h('defs', null, h('linearGradient', { id: 'gcil', x1: 0, x2: 1 }, h('stop', { offset: '0', stopColor: '#8a5a26' }), h('stop', { offset: '.45', stopColor: '#e7b26a' }), h('stop', { offset: '1', stopColor: '#7a4e20' }))),
          h('rect', { width: W, height: H, rx: 12, fill: '#16305f' }), ...els)),
        D({ fontSize: 13, fontWeight: 900, color: '#2c3e57', letterSpacing: '.08em' }, '🔍 LUPA DEL NONIO' + (showAyuda ? '' : ' (sin ayuda en este nivel)')),
        h('svg', { viewBox: '0 0 ' + zw + ' 160', style: { width: '100%', maxWidth: 720, height: 'auto', display: 'block', margin: '0 auto' } }, ...zel),
        D({ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap' },
          D({ fontWeight: 900, fontSize: 17 }, 'Medida:'), h('input', { value: txt, onChange: e => { setTxt(e.target.value); setFb(null); }, inputMode: 'decimal', placeholder: res === 0.05 ? '0,00' : '0,0', style: { width: 120, fontSize: 22, fontWeight: 900, padding: '8px 10px', borderRadius: 12, border: '3px solid #c3cdd9', textAlign: 'center' } }), D({ fontWeight: 900, fontSize: 17 }, 'mm'),
          Btn('✔ Comprobar', ok, { bg: OK }), Btn('⇤ Abrir', () => { setS(lv.modo === 'ext' ? Math.min(LEN - 45, Dm + 18) : 2); setFb(null); }, { bg: '#fff', c: NAVY })),
        fb ? D({ fontSize: 17, fontWeight: 800, textAlign: 'center', color: fb.ok ? OK : BAD, lineHeight: 1.35 }, (fb.ok ? '✅ ' : '⚠️ ') + fb.t) : D({ minHeight: 24 }),
        fb && !fb.ok ? D({ fontSize: 14, color: '#5d6b7e', textAlign: 'center', fontWeight: 700 }, '💡 ' + TIPS[lv.modo]) : null);
    }
    const out = {}; Object.keys(LV).forEach(id => { out[id] = p => h(Medir, Object.assign({}, p, { lv: LV[id] })); }); return out;
  }
  const make0 = INV.make;
  INV.make = function (React) { const c = make0(React); if (!INV.make._m) INV.make._m = makeMedir(React); return Object.assign(c, INV.make._m); };
  const C = '#11a5c9';
  INV.MAQ['10mo'] = [['Regla', 'Mide con la regla', '📏', C], ['M1', 'Calibrador: el eje', '🔩', C], ['M2', 'Calibrador: el bloque', '🧱', C], ['M3', 'Diámetro interior', '⭕', C], ['M4', 'Profundidad', '🕳️', C], ['M5', 'Precisión 0,05 mm', '🎯', C], ['Escala', 'Dibuja a escala', '📐', C], ['Vistas', 'Vistas de la pieza', '🧊', C], ['Cotas', 'Pon las cotas', '🏷️', C], ['Encaje', 'Encaje perfecto', '⚙️', C]];
  { const S = { Regla: 'med', M1: 'cal', M2: 'cal', M3: 'cal', M4: 'cal', M5: 'cal', Escala: 'dib', Vistas: 'dib', Cotas: 'dib', Encaje: 'fab' }; INV.MAQ['10mo'] = INV.MAQ['10mo'].map(q => q.slice(0, 4).concat([S[q[0]] || 'fab'])); }
  INV.SEC = Object.assign(INV.SEC || {}, { '10mo': [['med', '📏 Medir con la regla', 'Lectura en mm'], ['cal', '🔩 Calibrador pie de rey', 'Exterior, interior, profundidad y nonio'], ['dib', '📐 Dibujo técnico', 'Escala, vistas y cotas'], ['fab', '⚙️ Fabricación', 'Tolerancias y encaje']] });
  INV.MEDIR = { LV };
}
  (function espera() { const w = window; if (w.INV && w.INV.BANCO) boot(); else setTimeout(espera, 25); })();
})();
