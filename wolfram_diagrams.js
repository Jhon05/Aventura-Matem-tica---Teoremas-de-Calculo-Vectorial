
/*
  WolframDiagrams.js
  Renderizador SVG de alta calidad para campos vectoriales en estilo visual tipo
  Wolfram Mathematica/VectorPlot. No requiere Mathematica instalado: produce SVG
  nítido directamente en el navegador y además deja visible el código Wolfram
  sugerido para exportar diagramas reales desde Mathematica si se desea.
*/
(function(){
  'use strict';

  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
  const clamp = (v,a,b) => Math.max(a, Math.min(b, v));

  function stripLatex(s){
    return String(s || '')
      .replace(/\\/g,'')
      .replace(/\s+/g,'')
      .replace(/\{/g,'{')
      .replace(/\}/g,'}');
  }

  function readCoef(raw){
    if(raw === '' || raw === '+') return 1;
    if(raw === '-') return -1;
    const n = Number(raw.replace('+',''));
    return Number.isFinite(n) ? n : 1;
  }

  function detectVectorField(q){
    const text = stripLatex((q && q.statement) || '');
    // Casos frecuentes del banco: < -y, x >, < -ky, mx >, <x,y,z>
    let m = text.match(/langle([+-]?\d*)y,([+-]?\d*)xrangle/);
    if(m){
      return {dim:2, kind:'linear-rotational', a:readCoef(m[1]), b:readCoef(m[2]), expression:`{${coefLabel(m[1],'y')}, ${coefLabel(m[2],'x')}}`};
    }
    m = text.match(/langle([+-]?\d*)x,([+-]?\d*)yrangle/);
    if(m){
      return {dim:2, kind:'linear-radial', a:readCoef(m[1]), b:readCoef(m[2]), expression:`{${coefLabel(m[1],'x')}, ${coefLabel(m[2],'y')}}`};
    }
    if(text.includes('langlex,y,zrangle') || text.includes('F=langlex,y,zrangle')){
      return {dim:3, kind:'radial3d', expression:'{x, y, z}'};
    }
    if(text.includes('langle-y,x,0rangle')){
      return {dim:2, kind:'linear-rotational', a:-1, b:1, expression:'{-y, x}'};
    }
    return {dim:2, kind:'linear-rotational', a:-1, b:1, expression:'{-y, x}'};
  }

  function coefLabel(raw, variable){
    const c = readCoef(raw);
    if(c === 1) return variable;
    if(c === -1) return '-' + variable;
    return String(c) + variable;
  }

  function detectRadius(q){
    const text = stripLatex((q && q.statement) || '');
    let m = text.match(/x\^2\+y\^2=([0-9.]+)/);
    if(m){
      const r2 = Number(m[1]);
      return Number.isFinite(r2) && r2 > 0 ? Math.sqrt(r2) : null;
    }
    m = text.match(/radio\(?([0-9.]+)\)?/i);
    if(m){
      const r = Number(m[1]);
      return Number.isFinite(r) && r > 0 ? r : null;
    }
    return null;
  }

  function palette(t){
    // Paleta parecida a ColorFunction limpia: azul -> cian -> verde -> dorado -> rojo.
    t = clamp(t,0,1);
    const stops = [
      [0.00, [27, 77, 166]],
      [0.25, [22, 126, 214]],
      [0.50, [25, 166, 138]],
      [0.75, [233, 163, 46]],
      [1.00, [212, 72, 52]]
    ];
    for(let i=0;i<stops.length-1;i++){
      const [a, ca] = stops[i], [b, cb] = stops[i+1];
      if(t >= a && t <= b){
        const u = (t-a)/(b-a || 1);
        const c = ca.map((v,k)=>Math.round(v+(cb[k]-v)*u));
        return `rgb(${c[0]},${c[1]},${c[2]})`;
      }
    }
    return 'rgb(212,72,52)';
  }

  function arrow(cx, cy, dx, dy, color, w=3.4){
    const x1 = cx - dx/2, y1 = cy - dy/2, x2 = cx + dx/2, y2 = cy + dy/2;
    const ang = Math.atan2(y2-y1, x2-x1);
    const hl = 10, hw = 6;
    const bx = x2 - hl*Math.cos(ang), by = y2 - hl*Math.sin(ang);
    const p1x = bx + hw*Math.cos(ang + Math.PI/2), p1y = by + hw*Math.sin(ang + Math.PI/2);
    const p2x = bx + hw*Math.cos(ang - Math.PI/2), p2y = by + hw*Math.sin(ang - Math.PI/2);
    return `<g class="wv-arrow" filter="url(#shadowArrow)"><line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/><polygon points="${x2.toFixed(1)},${y2.toFixed(1)} ${p1x.toFixed(1)},${p1y.toFixed(1)} ${p2x.toFixed(1)},${p2y.toFixed(1)}" fill="${color}"/></g>`;
  }

  function vectorPlotSvg(q, topicKey){
    const field = detectVectorField(q);
    if(field.dim === 3 && (topicKey === 'sphere3d' || topicKey === 'divergencia')) return null;

    const radius = detectRadius(q);
    const showCircle = Boolean(radius) || ['curveCircle2d','disk2d','linea','green','final'].includes(topicKey);
    const R = radius || 2;
    const extent = Math.max(2.35, R * 1.18);
    const cx0 = 188, cy0 = 171, plotSize = 238;
    const scale = plotSize/(2*extent);
    const toX = (x) => cx0 + x*scale;
    const toY = (y) => cy0 - y*scale;
    const f = (x,y) => {
      if(field.kind === 'linear-radial') return [field.a*x, field.b*y];
      return [field.a*y, field.b*x];
    };

    const pts = [];
    const n = 9;
    let maxMag = 0;
    for(let i=0;i<n;i++) for(let j=0;j<n;j++){
      const x = -extent + (2*extent)*i/(n-1);
      const y = -extent + (2*extent)*j/(n-1);
      const [u,v] = f(x,y);
      const mag = Math.hypot(u,v);
      maxMag = Math.max(maxMag, mag);
      pts.push({x,y,u,v,mag});
    }

    let grid = '';
    const tickVals = [-Math.floor(extent), 0, Math.floor(extent)].filter((v,i,a)=>a.indexOf(v)===i);
    for(const t of tickVals){
      if(Math.abs(t) <= extent){
        grid += `<line x1="${toX(t).toFixed(1)}" y1="${toY(-extent).toFixed(1)}" x2="${toX(t).toFixed(1)}" y2="${toY(extent).toFixed(1)}" class="wv-grid"/>`;
        grid += `<line x1="${toX(-extent).toFixed(1)}" y1="${toY(t).toFixed(1)}" x2="${toX(extent).toFixed(1)}" y2="${toY(t).toFixed(1)}" class="wv-grid"/>`;
      }
    }

    let arrows = '';
    for(const p of pts){
      if(p.mag < 1e-8) continue;
      const ux = p.u/p.mag, uy = p.v/p.mag;
      const len = 13 + 17*Math.sqrt(p.mag/(maxMag || 1));
      const sx = ux*len, sy = -uy*len;
      const color = palette(p.mag/(maxMag || 1));
      arrows += arrow(toX(p.x), toY(p.y), sx, sy, color, 3.3);
    }

    let circle = '';
    if(showCircle){
      circle = `<circle cx="${cx0}" cy="${cy0}" r="${(R*scale).toFixed(1)}" fill="rgba(20,112,205,.08)" stroke="#17345f" stroke-width="3.2"/>
        <path d="M${toX(R*.62).toFixed(1)} ${toY(R*.79).toFixed(1)} A${(R*scale).toFixed(1)} ${(R*scale).toFixed(1)} 0 0 1 ${toX(R*.95).toFixed(1)} ${toY(R*.22).toFixed(1)}" fill="none" stroke="#17345f" stroke-width="5" stroke-linecap="round"/>
        ${arrow(toX(R*.86), toY(R*.48), 1, -1, '#17345f', 4)}
        <text x="${toX(R*.72).toFixed(1)}" y="${toY(-0.18*R).toFixed(1)}" class="wv-rlabel">r=${formatNumber(R)}</text>`;
    }

    const title = showCircle ? 'VectorPlot + curva C' : 'VectorPlot de alta calidad';
    const wolframCode = showCircle
      ? `VectorPlot[${field.expression}, {x, -${formatNumber(extent)}, ${formatNumber(extent)}}, {y, -${formatNumber(extent)}, ${formatNumber(extent)}}]`
      : `VectorPlot[${field.expression}, {x, -2, 2}, {y, -2, 2}]`;

    return `<svg class="wolfram-vector-svg" viewBox="0 0 430 380" role="img" aria-label="Campo vectorial estilo Wolfram Mathematica">
      <defs>
        <linearGradient id="wvBg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#fffdf5"/><stop offset="1" stop-color="#f0f6ff"/></linearGradient>
        <filter id="shadowArrow" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="1.3" stdDeviation="1.0" flood-color="#0a2449" flood-opacity=".22"/></filter>
        <filter id="softPanel" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#1b3154" flood-opacity=".18"/></filter>
      </defs>
      <rect x="10" y="10" width="410" height="360" rx="22" fill="url(#wvBg)" stroke="#d4b77c" stroke-width="2.4" filter="url(#softPanel)"/>
      <text x="215" y="42" text-anchor="middle" class="wv-title">${esc(title)}</text>
      <text x="215" y="66" text-anchor="middle" class="wv-subtitle">estilo visual tipo Wolfram / Mathematica</text>
      <rect x="48" y="78" width="280" height="244" rx="12" fill="#ffffff" stroke="#d8dfe9" stroke-width="1.5"/>
      ${grid}
      <line x1="${toX(-extent).toFixed(1)}" y1="${cy0}" x2="${toX(extent).toFixed(1)}" y2="${cy0}" class="wv-axis"/>
      <line x1="${cx0}" y1="${toY(-extent).toFixed(1)}" x2="${cx0}" y2="${toY(extent).toFixed(1)}" class="wv-axis"/>
      <text x="${toX(extent).toFixed(1)}" y="${cy0-8}" class="wv-axis-label">x</text>
      <text x="${cx0+8}" y="${toY(extent).toFixed(1)}" class="wv-axis-label">y</text>
      ${arrows}
      ${circle}
      <g transform="translate(336 93)">
        <text x="0" y="0" class="wv-legend-title">Magnitud</text>
        ${legendRects()}
        <text x="45" y="160" text-anchor="middle" class="wv-small">|F(x,y)|</text>
      </g>
      <rect x="42" y="331" width="346" height="26" rx="10" fill="#edf4ff" stroke="#b8c9e5"/>
      <text x="215" y="349" text-anchor="middle" class="wv-code">${esc(wolframCode)}</text>
    </svg>`;
  }

  function formatNumber(v){
    if(Math.abs(v - Math.round(v)) < 1e-9) return String(Math.round(v));
    return v.toFixed(2).replace(/\.00$/,'');
  }

  function legendRects(){
    let out = '';
    for(let i=0;i<12;i++){
      out += `<rect x="12" y="${12+i*10}" width="68" height="10" fill="${palette(1-i/11)}"/>`;
    }
    return out + `<rect x="12" y="12" width="68" height="120" fill="none" stroke="#17345f" stroke-opacity=".25"/>`;
  }

  function diagramFor(q, topicKey){
    if(!q) return null;
    const key = String(topicKey || q.diagram || q.topic || '');
    const statement = String(q.statement || '');
    const hasVectorField = /\\vec\s*F|vec F|langle|\u27e8/.test(statement);
    if(key === 'field2d' || key === 'curveCircle2d' || key === 'disk2d' || key === 'linea' || key === 'green' || (hasVectorField && !/x,y,z/.test(statement))){
      return vectorPlotSvg(q, key);
    }
    return null;
  }

  window.WolframDiagrams = { diagramFor, vectorPlotSvg };
})();
