/* Công thức toán: đọc LaTeX đơn giản đặt giữa hai dấu $, đổi sang MathML (xem trên trang) và OMML (Word sửa được). */
'use strict';
const KH_TOAN = { alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε', theta: 'θ', lambda: 'λ', mu: 'μ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', varphi: 'φ', phi: 'φ', omega: 'ω', Delta: 'Δ', Omega: 'Ω', Sigma: 'Σ', Phi: 'Φ',
  le: '≤', leq: '≤', leqslant: '≤', ge: '≥', geq: '≥', geqslant: '≥', ne: '≠', neq: '≠', approx: '≈', equiv: '≡', sim: '∼', times: '×', cdot: '·', div: ':', pm: '±', mp: '∓', in: '∈', notin: '∉', subset: '⊂', supset: '⊃', subseteq: '⊆', cup: '∪', cap: '∩', setminus: '∖', emptyset: '∅', varnothing: '∅',
  forall: '∀', exists: '∃', infty: '∞', to: '→', rightarrow: '→', Rightarrow: '⇒', Leftrightarrow: '⇔', leftrightarrow: '↔', perp: '⊥', parallel: '∥', angle: '∠', triangle: '△', circ: '∘', degree: '°', ldots: '…', dots: '…', cdots: '⋯', int: '∫', sum: '∑', prime: '′', mid: '|', '%': '%', '{': '{', '}': '}', '$': '$', ',': ' ', ';': ' ', '!': '', quad: '  ', ' ': ' ' };
const HAM_TOAN = ['sin', 'cos', 'tan', 'cot', 'log', 'ln', 'lim', 'max', 'min'];
const MU_TOAN = { vec: '→', overrightarrow: '→', overline: '¯', bar: '¯', widehat: '^', hat: '^' };
function docToan(s) {
  const t = s.match(/\\[a-zA-Z]+|\\.|[{}^_&]|\d{1,3}(?: \d{3})+(?!\d)|\d+(?:[.,]\d+)*|\s+|./gsu) || []; let i = 0;
  const bo = () => { while (t[i] && /^\s+$/.test(t[i])) i++; };
  const nhom = () => { bo(); if (t[i] === '{') { i++; const a = day(x => x === '}'); i++; return a; } const x = mot(); return x ? [x] : []; };
  function mot() {
    bo(); const x = t[i++]; if (x == null) return null;
    if (x === '{') { const a = day(y => y === '}'); i++; return { k: 'nhom', a }; }
    if (x[0] === '\\' && x.length > 1) {
      const n = x.slice(1);
      if (/^[dt]?frac$/.test(n)) return { k: 'frac', a: nhom(), b: nhom() };
      if (n === 'sqrt') { bo(); let c = null; if (t[i] === '[') { i++; c = day(y => y === ']'); i++; } return { k: 'can', a: nhom(), c }; }
      if (MU_TOAN[n]) return { k: 'mu', c: MU_TOAN[n], a: nhom() };
      if (n === 'text' || n === 'mathrm' || n === 'mbox') { bo(); let s2 = ''; if (t[i] === '{') { i++; while (i < t.length && t[i] !== '}') s2 += t[i++]; i++; } return { k: 'chu', s: s2 }; }
      if (n === 'mathbb') { const a = nhom(); return { k: 'chu', s: ({ R: 'ℝ', N: 'ℕ', Z: 'ℤ', Q: 'ℚ', C: 'ℂ' })[a[0]?.s] || a[0]?.s || '' }; }
      if (n === 'left') { bo(); let m = t[i++]; if (m?.[0] === '\\') m = m.slice(1); const a = day(y => y === '\\right'); i++; bo(); let d = t[i++] || ''; if (d[0] === '\\' && d.length > 1) d = d.slice(1); return { k: 'ngoac', m: m === '.' ? '' : m, d: d === '.' ? '' : d, a }; }
      if (n === 'begin') { nhom(); const h = []; for (;;) { h.push(day(y => y === '\\\\' || y === '\\end')); if (t[i++] !== '\\\\') break; } nhom(); return { k: 'he', h: h.filter(a => a.length) }; }
      if (HAM_TOAN.includes(n)) return { k: 'chu', s: n, ham: 1 };
      return { k: 'dau', s: KH_TOAN[n] ?? n, chu: /^[a-zA-Zα-ωΑ-Ω]$/u.test(KH_TOAN[n] || '') };
    }
    if (x === '&') return { k: 'dau', s: '' };
    if (/^\d/.test(x)) return { k: 'so', s: x.replace(/ /g, '\u00a0') };
    if (/^\p{L}$/u.test(x)) return { k: 'bien', s: x };
    return { k: 'dau', s: x === '-' ? '−' : x === '*' ? '·' : x === "'" ? '′' : x };
  }
  function day(dung) {
    const a = [];
    for (;;) {
      bo(); if (i >= t.length || dung(t[i])) break;
      if (t[i] === '^' || t[i] === '_') { const d = t[i++], v = nhom(), g = a.at(-1); if (g?.k === 'mc') g[d === '^' ? 'tren' : 'duoi'] = v; else a.push({ k: 'mc', a: a.pop() || { k: 'chu', s: '' }, [d === '^' ? 'tren' : 'duoi']: v }); }
      else { const x = mot(); if (x) a.push(x); }
    }
    return a;
  }
  return day(() => false);
}
const thoatX = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function raMathML(s) {
  const D = a => `<mrow>${a.map(M).join('')}</mrow>`;
  const M = x => {
    switch (x.k) {
      case 'nhom': return D(x.a);
      case 'frac': return `<mfrac>${D(x.a)}${D(x.b)}</mfrac>`;
      case 'can': return x.c ? `<mroot>${D(x.a)}${D(x.c)}</mroot>` : `<msqrt>${D(x.a)}</msqrt>`;
      case 'mu': return `<mover accent="true">${D(x.a)}<mo stretchy="${x.a.length > 1 || x.c === '→' ? 'true' : 'false'}">${x.c}</mo></mover>`;
      case 'chu': return `<mtext>${thoatX(x.s)}</mtext>${x.ham ? '<mspace width=".15em"/>' : ''}`;
      case 'ngoac': return `<mrow><mo stretchy="true">${thoatX(x.m)}</mo>${D(x.a)}<mo stretchy="true">${thoatX(x.d)}</mo></mrow>`;
      case 'he': return `<mrow><mo stretchy="true">{</mo><mtable columnalign="left">${x.h.map(a => `<mtr><mtd style="text-align:left">${D(a)}</mtd></mtr>`).join('')}</mtable></mrow>`;
      case 'mc': return x.tren && x.duoi ? `<msubsup>${M(x.a)}${D(x.duoi)}${D(x.tren)}</msubsup>` : x.tren ? `<msup>${M(x.a)}${D(x.tren)}</msup>` : `<msub>${M(x.a)}${D(x.duoi)}</msub>`;
      case 'so': return `<mn>${thoatX(x.s)}</mn>`;
      case 'bien': return `<mi>${thoatX(x.s)}</mi>`;
      default: return x.chu ? `<mi>${x.s}</mi>` : /^\s*$/.test(x.s) ? `<mspace width="${x.s.length * .28}em"/>` : /^[(){}\[\]|]$/.test(x.s) ? `<mo stretchy="false">${x.s}</mo>` : /^[;,]$/.test(x.s) ? `<mo separator="true">${x.s}</mo>` : `<mo>${thoatX(x.s)}</mo>`;
    }
  };
  return `<math>${D(docToan(s))}</math>`;
}
function raOMML(s) {
  const f = '<w:rPr><w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math"/></w:rPr>';
  const R = (t, thang) => t === '' ? '' : `<m:r>${thang ? '<m:rPr><m:sty m:val="p"/></m:rPr>' : ''}${f}<m:t xml:space="preserve">${thoatX(t)}</m:t></m:r>`;
  const D = a => a.map(M).join('');
  const M = x => {
    switch (x.k) {
      case 'nhom': return D(x.a);
      case 'frac': return `<m:f><m:num>${D(x.a)}</m:num><m:den>${D(x.b)}</m:den></m:f>`;
      case 'can': return `<m:rad><m:radPr>${x.c ? '' : '<m:degHide m:val="1"/>'}</m:radPr><m:deg>${x.c ? D(x.c) : ''}</m:deg><m:e>${D(x.a)}</m:e></m:rad>`;
      case 'mu': return x.c === '¯' ? `<m:bar><m:barPr><m:pos m:val="top"/></m:barPr><m:e>${D(x.a)}</m:e></m:bar>` : `<m:acc><m:accPr><m:chr m:val="${x.c === '→' ? '\u20D7' : '\u0302'}"/></m:accPr><m:e>${D(x.a)}</m:e></m:acc>`;
      case 'chu': return R(x.s + (x.ham ? ' ' : ''), 1);
      case 'ngoac': return `<m:d><m:dPr><m:begChr m:val="${thoatX(x.m)}"/><m:endChr m:val="${thoatX(x.d)}"/></m:dPr><m:e>${D(x.a)}</m:e></m:d>`;
      case 'he': return `<m:d><m:dPr><m:begChr m:val="{"/><m:endChr m:val=""/></m:dPr><m:e><m:eqArr>${x.h.map(a => `<m:e>${D(a)}</m:e>`).join('')}</m:eqArr></m:e></m:d>`;
      case 'mc': { const e = `<m:e>${M(x.a)}</m:e>`, u = `<m:sup>${D(x.tren || [])}</m:sup>`, d = `<m:sub>${D(x.duoi || [])}</m:sub>`; return x.tren && x.duoi ? `<m:sSubSup>${e}${d}${u}</m:sSubSup>` : x.tren ? `<m:sSup>${e}${u}</m:sSup>` : `<m:sSub>${e}${d}</m:sSub>`; }
      case 'so': return R(x.s, 1);
      case 'bien': return R(x.s);
      default: return R(x.s, !x.chu);
    }
  };
  return `<m:oMath>${D(docToan(s))}</m:oMath>`;
}
/* Tách một dòng thành chữ thường, chữ đậm (**...**), chữ gạch chân (<u>...</u>) và công thức ($...$). */
function tachDong(s) {
  return String(s ?? '').split(/(\$[^$\n]+\$|\*\*[^*\n]+\*\*|<u>[^<\n]+<\/u>)/).filter(Boolean).map(x => x.length > 2 && x[0] === '$' && x.at(-1) === '$' ? { toan: x.slice(1, -1) } : x.startsWith('**') && x.endsWith('**') && x.length > 4 ? { s: x.slice(2, -2), b: 1 } : x.startsWith('<u>') && x.endsWith('</u>') ? { s: x.slice(3, -4), u: 1 } : { s: x });
}
const htmlDong = s => tachDong(s).map(x => x.toan != null ? raMathML(x.toan) : x.b ? `<b>${thoatX(x.s)}</b>` : x.u ? `<u>${thoatX(x.s)}</u>` : thoatX(x.s)).join('');
const htmlChu = s => String(s ?? '').split('\n').map(htmlDong).join('<br>');
if (typeof module !== 'undefined') module.exports = { docToan, raMathML, raOMML, tachDong, htmlDong, thoatX };
