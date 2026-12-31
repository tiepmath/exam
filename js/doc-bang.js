/* Lấy bảng và chữ từ tệp Word, PDF ngay trong trình duyệt. Tệp không gửi đi đâu.
   Kết quả: [{loai:'chu', s}] hoặc [{loai:'bang', hang:[[{s, x0, x1, y0, y1, r, c, rs, cs}]]}] theo đúng thứ tự trong tệp. */
'use strict';
class LoiTep extends Error {}
const SO_MU = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻', '+': '⁺', n: 'ⁿ' }, thanhMu = s => /^\s*[0oO]\s*$/.test(s) ? '°' : /^\s*[\d+n-]+\s*$/.test(s) ? [...s.trim()].map(c => SO_MU[c]).join('') : s;
const gocTep = document.currentScript?.src || location.href;
async function giaiNen(u8, viTri, dai) { return new Uint8Array(await new Response(new Blob([u8.subarray(viTri, viTri + dai)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); }
async function layTrongZip(u8, ten) {
  const v = new DataView(u8.buffer, u8.byteOffset, u8.length); let e = u8.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new LoiTep('Tệp Word này bị hỏng hoặc không đúng loại .docx.');
  let p = v.getUint32(e + 16, true); const n = v.getUint16(e + 10, true), td = new TextDecoder();
  for (let i = 0; i < n; i++) {
    const kieu = v.getUint16(p + 10, true), nen = v.getUint32(p + 20, true), l = v.getUint16(p + 28, true), x = v.getUint16(p + 30, true), k = v.getUint16(p + 32, true), o = v.getUint32(p + 42, true), t = td.decode(u8.subarray(p + 46, p + 46 + l));
    if (t === ten) { const d = o + 30 + v.getUint16(o + 26, true) + v.getUint16(o + 28, true); return td.decode(kieu ? await giaiNen(u8, d, nen) : u8.subarray(d, d + nen)); }
    p += 46 + l + x + k;
  }
  throw new LoiTep('Tệp này không phải tài liệu Word.');
}
async function docWord(buf) {
  const xml = new DOMParser().parseFromString(await layTrongZip(new Uint8Array(buf), 'word/document.xml'), 'application/xml'), con = (n, t) => [...n.children].filter(c => c.localName === t), mot = (n, ...d) => d.reduce((a, t) => a && con(a, t)[0], n), gt = (n, a = 'val') => n && [...n.attributes].find(x => x.localName === a)?.value;
  const chuP = p => { let s = ''; const di = n => { for (const c of n.children) { const t = c.localName; if (t === 't') s += gt(mot(n, 'rPr', 'vertAlign')) === 'superscript' ? thanhMu(c.textContent) : c.textContent; else if (t === 'tab') { if (n.localName !== 'tabs') s += ' '; } else if (t === 'br' || t === 'cr') s += '\n'; else if (t === 'noBreakHyphen') s += '-'; else if (!['del', 'pPr', 'rPr', 'Fallback', 'moveFrom'].includes(t)) di(c); } }; di(p); return s; };
  const chuO = tc => { const r = []; const di = n => { for (const c of n.children) c.localName === 'p' ? r.push(chuP(c)) : c.localName !== 'tcPr' && di(c); }; di(tc); return r.join('\n').trim(); };
  const ra = [], bang = tb => {
    const hang = [], cot = []; const cacTr = n => [...n.children].flatMap(c => c.localName === 'tr' ? [c] : ['sdt', 'sdtContent', 'ins', 'customXml'].includes(c.localName) ? cacTr(c) : []), cacTc = n => [...n.children].flatMap(c => c.localName === 'tc' ? [c] : ['sdt', 'sdtContent', 'customXml'].includes(c.localName) ? cacTc(c) : []);
    cacTr(tb).forEach((tr, r) => {
      const h = []; let c = +(gt(mot(tr, 'trPr', 'gridBefore')) || 0);
      for (const tc of cacTc(tr)) {
        const pr = mot(tc, 'tcPr'), cs = +(gt(mot(tc, 'tcPr', 'gridSpan')) || 1), vm = pr && con(pr, 'vMerge')[0], tiep = vm && gt(vm) !== 'restart', s = chuO(tc);
        if (tiep && cot[c]) { const o = cot[c]; o.rs = r - o.r + 1; o.y1 = r + 1; if (s) o.s += (o.s ? '\n' : '') + s; } else { const o = { s, r, c, rs: 1, cs, x0: c, x1: c + cs, y0: r, y1: r + 1 }; h.push(o); for (let i = 0; i < cs; i++) cot[c + i] = o; }
        c += cs;
      }
      hang.push(h);
    });
    ra.push({ loai: 'bang', hang });
  };
  const than = n => { for (const c of n.children) { if (c.localName === 'p') { const s = chuP(c).trim(); if (s) ra.push({ loai: 'chu', s }); } else if (c.localName === 'tbl') bang(c); else if (['sdt', 'sdtContent', 'ins', 'customXml'].includes(c.localName)) than(c); } };
  than(xml.getElementsByTagNameNS('*', 'body')[0]); return ra;
}
/* Bộ đọc PDF nặng 1,7 MB nên chỉ nạp khi thầy cô mở tệp PDF. */
let napPDF; const thuVienPDF = () => napPDF ||= new Promise((ok, hong) => { const s = document.createElement('script'); s.src = new URL('../thu-vien/pdfjs/pdf-doc.js', gocTep).href; s.onload = () => ok(globalThis.pdfjsLib); s.onerror = () => { napPDF = null; hong(new LoiTep('Chưa nạp được bộ đọc PDF. Kiểm tra thư mục thu-vien đi kèm công cụ.')); }; document.head.append(s); });
const nhanMT = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
/* Các đường kẻ ngang, dọc của trang. */
function keTrang(ol, OPS, goc) {
  const N = [], V = []; let m = goc; const cho = [];
  const doan = (x0, y0, x1, y1) => { const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0); if (dy < 1.6 && dx > 3) N.push({ y: (y0 + y1) / 2, a: Math.min(x0, x1), b: Math.max(x0, x1) }); else if (dx < 1.6 && dy > 3) V.push({ x: (x0 + x1) / 2, a: Math.min(y0, y1), b: Math.max(y0, y1) }); };
  ol.fnArray.forEach((f, i) => {
    const a = ol.argsArray[i];
    if (f === OPS.save) cho.push(m); else if (f === OPS.restore) m = cho.pop() || goc; else if (f === OPS.transform) m = nhanMT(m, a); else if (f === OPS.paintFormXObjectBegin) { cho.push(m); if (a[0]) m = nhanMT(m, a[0]); } else if (f === OPS.paintFormXObjectEnd) m = cho.pop() || goc;
    else if (f === OPS.constructPath) {
      const [kieu, dl] = a, d = dl?.[0]; if (!d || kieu === OPS.endPath) return; const ke = ![OPS.fill, OPS.eoFill].includes(kieu), P = (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
      let duong = [], cong = 0; const het = () => { if (duong.length > 1 && !cong) { const X = duong.map(p => p[0]), Y = duong.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y); if (x1 - x0 < 2.6 || y1 - y0 < 2.6) { x1 - x0 < y1 - y0 ? doan((x0 + x1) / 2, y0, (x0 + x1) / 2, y1) : doan(x0, (y0 + y1) / 2, x1, (y0 + y1) / 2); } else if (ke) for (let j = 1; j < duong.length; j++) doan(...duong[j - 1], ...duong[j]); } duong = []; cong = 0; };
      for (let j = 0; j < d.length;) { const o = d[j++]; if (o === 0) { het(); duong.push(P(d[j], d[j + 1])); j += 2; } else if (o === 1) { duong.push(P(d[j], d[j + 1])); j += 2; } else if (o === 2) { cong = 1; j += 6; } else if (o === 3) { cong = 1; j += 4; } else if (o === 4) { if (duong.length) duong.push(duong[0]); } else break; } het();
    }
  });
  return [N, V];
}
const gomSo = (a, e) => { a = [...a].sort((x, y) => x - y); const r = []; let g = []; for (const x of a) { if (g.length && x - g.at(-1) > e) { r.push(g.reduce((p, q) => p + q) / g.length); g = []; } g.push(x); } if (g.length) r.push(g.reduce((p, q) => p + q) / g.length); return r; };
/* Từ đường kẻ dựng lại các bảng của một trang. */
function dungBang(N, V) {
  const L = [...N.map(n => ({ n: 1, ...n })), ...V], cha = L.map((_, i) => i), tim = i => { while (cha[i] !== i) i = cha[i] = cha[cha[i]]; return i; }, e = 3;
  for (let i = 0; i < N.length; i++) for (let j = 0; j < V.length; j++) if (V[j].x > N[i].a - e && V[j].x < N[i].b + e && N[i].y > V[j].a - e && N[i].y < V[j].b + e) cha[tim(i)] = tim(N.length + j);
  const nhom = new Map(); L.forEach((l, i) => { const g = tim(i); nhom.get(g)?.push(l) || nhom.set(g, [l]); });
  const r = [];
  for (const g of nhom.values()) {
    const n = g.filter(l => l.n), v = g.filter(l => !l.n), X = gomSo(v.map(l => l.x), 2.5), Y = gomSo(n.map(l => l.y), 2.5); if (X.length < 3 || Y.length < 2) continue;
    const phu = (ds, a, b) => { const q = ds.filter(l => l.b > a && l.a < b).sort((p, s) => p.a - s.a); let d = a, t = 0; for (const l of q) { t += Math.max(0, Math.min(l.b, b) - Math.max(l.a, d)); d = Math.max(d, l.b); } return t > (b - a) * .6; };
    const nr = Y.length - 1, nc = X.length - 1, vach = (r, c) => phu(v.filter(l => Math.abs(l.x - X[c]) < 3), Y[r], Y[r + 1]), nen = (r, c) => phu(n.filter(l => Math.abs(l.y - Y[r]) < 3), X[c], X[c + 1]), co = Array.from({ length: nr }, () => Array(nc)), o = [];
    for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) if (!co[i][j]) { let cs = 1, rs = 1; while (j + cs < nc && !co[i][j + cs] && !vach(i, j + cs)) cs++; while (i + rs < nr && !nen(i + rs, j)) rs++; const z = { s: '', r: i, c: j, rs, cs, x0: X[j], x1: X[j + cs], y0: Y[i], y1: Y[i + rs], chu: [] }; for (let a = i; a < i + rs; a++) for (let b = j; b < j + cs; b++) co[a][b] = z; o.push(z); }
    r.push({ x0: X[0], x1: X.at(-1), y0: Y[0], y1: Y.at(-1), nr, o });
  }
  return r.sort((a, b) => a.y0 - b.y0);
}
/* Ghép các mẩu chữ thành dòng. */
function ghepDong(ds) {
  const d = [], to = Math.max(0, ...ds.map(t => t.h)), nho = []; for (const t of [...ds].sort((a, b) => a.y - b.y || a.x - b.x)) { if (t.h < to * .75 && t.s.trim().length < 4) { nho.push(t); continue; } const g = d.find(z => Math.abs(z.y - t.y) < Math.max(2.5, Math.min(z.h, t.h) * .45)); g ? g.t.push(t) : d.push({ y: t.y, h: t.h, t: [t] }); }
  for (const t of nho) { const g = d.filter(z => Math.abs(z.y - t.y) < z.h * .75 && z.t.some(q => Math.abs(q.x + q.w - t.x) < z.h * .6)).sort((a, b) => Math.abs(a.y - t.y) - Math.abs(b.y - t.y))[0]; g ? g.t.push(g.y - t.y > g.h * .12 ? { ...t, s: thanhMu(t.s), mu: 1 } : t) : d.push({ y: t.y, h: t.h, t: [t] }); }
  return d.sort((a, b) => a.y - b.y).map(g => { let s = '', c = null, cm = 0; for (const t of g.t.sort((a, b) => a.x - b.x)) { if (c != null && !t.mu && t.x - c > g.h * (cm ? .08 : .16) && !/\s$/.test(s) && !/^\s/.test(t.s)) s += ' '; if (t.mu) s = s.trimEnd(); s += t.s; c = t.x + t.w; cm = t.mu; } return { y: g.y, s: s.replace(/\s+/g, ' ').trim() }; }).filter(g => g.s);
}
async function docPDF(buf, tin) {
  const P = await thuVienPDF(); let f; try { f = await P.getDocument({ data: new Uint8Array(buf), isEvalSupported: false, disableFontFace: true, useSystemFonts: false, verbosity: 0 }).promise; } catch (e) { throw new LoiTep(e?.name === 'PasswordException' ? 'Tệp PDF có mật khẩu. Mở khóa rồi chọn lại.' : 'Tệp PDF này bị hỏng, không mở được.'); }
  const ra = []; let soChu = 0;
  for (let i = 1; i <= f.numPages; i++) {
    tin?.(i, f.numPages); const pg = await f.getPage(i), vp = pg.getViewport({ scale: 1 }), tc = await pg.getTextContent(), ol = await pg.getOperatorList();
    const chu = tc.items.filter(t => t.str?.trim()).map(t => { const m = nhanMT(vp.transform, t.transform), h = Math.hypot(m[2], m[3]) || 10, w = t.width; return { s: t.str.normalize('NFC'), x: m[4], y: m[5] - h * .3, h, w, cx: m[4] + w / 2 }; }); soChu += chu.length;
    const B = dungBang(...keTrang(ol, P.OPS, vp.transform)), le = [];
    for (const t of chu) { const b = B.find(z => t.y > z.y0 && t.y < z.y1 && t.cx > z.x0 - 1 && t.cx < z.x1 + 1); (b?.o.find(o => t.y >= o.y0 && t.y <= o.y1 && t.cx >= o.x0 - 1 && t.cx <= o.x1 + 1)?.chu || le).push(t); }
    const khoi = [...ghepDong(le).map(l => ({ y: l.y, v: { loai: 'chu', s: l.s } })), ...B.map(b => { const hang = Array.from({ length: b.nr }, () => []); b.o.forEach(o => { o.s = ghepDong(o.chu).map(l => l.s).join('\n'); delete o.chu; hang[o.r].push(o); }); return { y: b.y0, v: { loai: 'bang', hang, trang: i } }; })];
    ra.push(...khoi.sort((a, b) => a.y - b.y).map(k => k.v)); pg.cleanup();
  }
  f.loadingTask?.destroy?.(); if (soChu < 20) throw new LoiTep('PDF_ANH'); return ra;
}
async function docTep(f, tin) {
  const b = await f.arrayBuffer(), d = new Uint8Array(b, 0, Math.min(8, b.byteLength));
  if (d[0] === 0x25 && d[1] === 0x50) return docPDF(b, tin); if (d[0] === 0x50 && d[1] === 0x4b) return docWord(b);
  if (d[0] === 0xd0 && d[1] === 0xcf) throw new LoiTep('Tệp Word đời cũ (.doc). Mở bằng Word, chọn Lưu thành, chọn loại .docx rồi thử lại.');
  throw new LoiTep('Tệp này không phải Word (.docx) hay PDF.');
}
