/* Ngân hàng câu hỏi: đọc dữ liệu trong js/ngan-hang, tìm câu hợp với từng ô của ma trận, đưa câu vào đề. Không đụng tới giao diện. */
'use strict';
const NH_DOC = {};
const bam = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; };
const gonBai = s => String(s || '').toLowerCase().replace(/^bài\s*\d+\s*[.:]\s*/, '').replace(/\s+/g, ' ').trim();
/* Đổi mã bài trong tệp dữ liệu sang tên bài trong ma trận gợi ý: "5" là Bài 5; L5, D5 là bài 5 phần Lịch sử, phần Địa lí. */
function bangBai(khoa) {
  const mt = MA_TRAN_SAN[khoa], r = {}; let n = 0; if (!mt) return r;
  for (const c of mt.chu_de) for (const v of c.don_vi) {
    n++; const k = /^Bài\s*(\d+)/.exec(v.ten)?.[1], d = /^Lịch sử:/.test(c.ten) ? 'L' : /^Địa lí:/.test(c.ten) ? 'D' : '';
    r[d + (k ?? (d || !/^Bài/.test(v.ten) && mt.chu_de.some(z => z.don_vi.some(y => /^Bài\s*\d/.test(y.ten))) ? 0 : n))] = { ten: v.ten, cd: c.ten };
  }
  return r;
}
const soDau = s => { const m = /^\s*\$?[-−]?\s*(\d+(?:[ .]\d{3})*(?:,\d+)?)/.exec(s); return m ? parseFloat((/^\s*\$?[-−]/.test(s) ? '-' : '') + m[1].replace(/[ .]/g, '').replace(',', '.')) : NaN; };
/* Phương án đúng luôn ghi đầu trong tệp dữ liệu. Xếp lại: toàn số thì tăng dần, còn lại thì đổi chỗ theo nội dung câu. */
function xepPA(pa, de) {
  const s = pa.map(soDau); let o = [0, 1, 2, 3];
  if (s.every(Number.isFinite) && new Set(s).size === 4 && new Set(pa.map(x => x.replace(/[-−\d\s.,$]/g, ''))).size === 1) o.sort((a, b) => s[a] - s[b]);
  else { let h = bam(de + pa.join('')); for (let i = 3; i > 0; i--) { const j = h % (i + 1); h = Math.floor(h / (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } }
  return { pa: o.map(i => pa[i]), da: o.indexOf(0) };
}
function nganHang(mon, lop) {
  const khoa = `${mon}|${lop}`; if (NH_DOC[khoa]) return NH_DOC[khoa];
  const tho = (globalThis.NH_THO || {})[khoa], ds = [], bo = []; if (!tho) return NH_DOC[khoa] = { ds, bo };
  const B = bangBai(khoa); let hien = null; const N = s => s.replace(/\\n(?!eq|otin)/g, '\n').trim();
  tho.split('\n').forEach(l => {
    if (!l.trim() || l[0] === '#') return; let f = l.split('~');
    if (f[0] === 'B') { const b = B[f[1]] || { ten: f[1], cd: '' }; hien = { id: `${khoa}#b${bo.length}`, bai: b.ten, cd: b.cd, ten: f[2], nl: N(f[3]), kb: f[4] ? N(f[4]) : '', cau: [] }; bo.push(hien); return; }
    let b; if (/^[NDST]\d?$/.test(f[0]) && !B[f[0]]) { if (!hien) return; b = { ten: hien.bai, cd: hien.cd }; } else { b = B[f[0]] || { ten: f[0], cd: '' }; hien = null; f = f.slice(1); }
    const k = f[0][0], muc = +f[0][1] || 1, x = { id: `${khoa}#${ds.length}`, d: { N: 'I', D: 'II', S: 'III', T: 'TL' }[k], bai: b.ten, cd: b.cd, muc: [muc], bo: hien?.id }, de = N(f[1]);
    if (k === 'N') x.c = { de, ...xepPA(f.slice(2, 6).map(z => z.trim()), de), gi: N(f[6] || '') };
    if (k === 'D') { const y = f.slice(2, 6).map(z => /^([123])([+-])(.*)$/.exec(z.trim())); x.muc = y.map(z => +z[1]); x.c = { de, y: y.map(z => ({ t: z[3].trim(), d: z[2] === '+' })), gi: N(f[6] || '') }; }
    if (k === 'S') x.c = { de, da: f[2].trim(), gi: N(f[3] || '') };
    if (k === 'T') x.c = { de, buoc: f[2].split('//').map(N) };
    ds.push(x); hien?.cau.push(x);
  });
  return NH_DOC[khoa] = { ds, bo };
}
/* Chia điểm của câu tự luận cho các bước chấm, mỗi bước là bội của 0,25. Câu gồm nhiều ô mức độ thì lấy đúng điểm từng ô. */
function chiaBuoc(buoc, x) {
  if (x.y.length > 1 && x.y.length === buoc.length) return buoc.map((t, i) => ({ t, p: vnd(x.y[i].diem) }));
  const n = Math.max(1, Math.round(x.diem / .25)); if (Math.abs(n * .25 - x.diem) > 1e-6) return [{ t: buoc.join('\n'), p: vnd(x.diem) }];
  let b = buoc.slice(); while (b.length > n) b.splice(-2, 2, b.at(-2) + '\n' + b.at(-1));
  const g = Math.floor(n / b.length), du = n % b.length; return b.map((t, i) => ({ t, p: vnd((g + (i >= b.length - du ? 1 : 0)) * .25) }));
}
const raCau = (q, x) => { const c = structuredClone(q.c); if (q.d === 'TL') { c.hdc = chiaBuoc(c.buoc, x); delete c.buoc; } c.nh = q.id; return c; };
const mucGop = m => m === 4 ? 3 : m;
/* Mức hợp: 0 đúng bài, đúng mức; 1 đúng bài, khác mức; 2 cùng chương, đúng mức; 3 đúng mức, khác chương. */
function hopCau(q, x) {
  if (q.d !== x.d) return 9; const b = [...new Set(x.y.map(y => gonBai(y.bai)))], cb = b.includes(gonBai(q.bai)), m = x.y.map(y => mucGop(y.muc));
  const dm = x.d === 'II' ? m.length === q.muc.length && m.every((v, i) => v === q.muc[i]) : m.length > 1 || m[0] === q.muc[0], gan = x.d === 'II' || Math.abs(m[0] - q.muc[0]) < 2;
  return cb ? dm ? 0 : gan ? 1 : 4 : dm ? gonBai(q.cd) === gonBai(x.y[0].cd) ? 2 : 3 : 4;
}
const HOP = ['Đúng bài, đúng mức', 'Đúng bài, khác mức', 'Cùng chương, đúng mức', 'Đúng mức, khác chương'];
function timCau(D, x, rieng = []) {
  const N = nganHang(D.tt.mon0 || D.mt.mon, D.mt.lop); return [...N.ds.filter(q => !q.bo), ...rieng.filter(q => !q.cau)].map(q => ({ q, h: hopCau(q, x) })).filter(z => z.h < 4).sort((a, b) => a.h - b.h || bam(a.q.id) - bam(b.q.id));
}
/* Các bài phải lấy cả bộ: một văn bản, bài nghe hoặc bài đọc kèm nhóm câu hỏi. Trả về từng nhóm câu của đề và các bộ dùng được. */
function nhomBo(D, rieng = []) {
  const N = nganHang(D.mt.mon, D.mt.lop), B = [...N.bo, ...rieng.filter(q => q.cau)], r = []; if (!B.length) return r;
  for (const p of khungDe(D.mt).phan) for (const x of p.cau) { const bo = B.filter(b => gonBai(b.bai) === gonBai(x.y[0].bai)); if (!bo.length) continue; const g = r.at(-1); if (g && g.phan === p.so && g.bai === x.y[0].bai) g.cau.push(x); else r.push({ phan: p.so, bai: x.y[0].bai, bo, cau: [x] }); }
  return r;
}
function datBo(D, g, b) {
  const con = b.cau.slice(), dien = b.cau.every(q => /^\(\d+\)$/.test(q.c.de)), chon = []; let thieu = 0;
  for (const x of g.cau) { const m = x.y.map(y => mucGop(y.muc)); let i = con.findIndex(q => q.d === x.d && m.includes(q.muc[0])); if (i < 0) i = con.findIndex(q => q.d === x.d); if (i < 0) { thieu++; chon.push(null); continue; } chon.push(con.splice(i, 1)[0]); }
  if (dien) { const s = chon.filter(Boolean).sort((a, b2) => parseInt(a.c.de.slice(1)) - parseInt(b2.c.de.slice(1))); let j = 0; for (let i = 0; i < chon.length; i++) if (chon[i]) chon[i] = s[j++]; }
  let nl = b.nl; const doi = {};
  g.cau.forEach((x, i) => { const q = chon[i], cu = D.ch[x.ma]; if (!q) { D.ch[x.ma] = cauTrong(x.d); return; } const c = raCau(q, x); if (dien) { doi[parseInt(q.c.de.slice(1))] = x.so; c.de = `(${x.so})`; } D.ch[x.ma] = c; delete D.soat[x.ma]; });
  if (dien) nl = nl.replace(/\((\d+)\) _{3,}/g, (_, n) => { if (doi[n]) return `(${doi[n]}) ______`; const q = con.find(z => z.c.de === `(${n})`); return q ? (q.d === 'I' ? q.c.pa[q.c.da] : q.c.da) : ''; });
  const c0 = D.ch[g.cau[0].ma]; c0.nl = nl; if (b.kb) c0.kb = b.kb; c0.bo = b.id; if (dien) c0.dien = 1; return thieu;
}
/* Lấy câu cho những ô còn trống. Chỉ tự lấy câu đúng bài, đúng mức; ô không có câu như vậy thì để thầy cô chọn. */
function layCaDe(D, rieng = [], hat = Date.now()) {
  const da = new Set(Object.values(D.ch).map(c => c.nh).filter(Boolean)), r = mayRut(hat), k = { lay: 0, con: [] }, moi = new Set();
  const N = nhomBo(D, rieng), trongBo = new Set(N.flatMap(g => g.cau.map(x => x.ma)));
  for (const g of N) { if (g.cau.some(x => D.ch[x.ma].de.trim())) continue; const b = g.bo[Math.floor(r() * g.bo.length)], t = datBo(D, g, b); k.lay += g.cau.length - t; g.cau.forEach(x => moi.add(x.ma)); if (t) k.con.push(...g.cau.filter(x => !D.ch[x.ma].de).map(x => x.ma)); }
  for (const x of khungDe(D.mt).cau) {
    if (trongBo.has(x.ma) || D.ch[x.ma].de.trim()) continue;
    const u = timCau(D, x, rieng).filter(z => z.h === 0 && !da.has(z.q.id)); if (!u.length) { k.con.push(x.ma); continue; }
    const q = u[Math.floor(r() * u.length)].q; da.add(q.id); D.ch[x.ma] = raCau(q, x); k.lay++; moi.add(x.ma);
  }
  chiaDeu(D, moi);
  return k;
}
/* Đổi chỗ đáp án của những câu vừa lấy để A, B, C, D gần bằng nhau. Câu có phương án là số tăng dần thì giữ nguyên. */
function chiaDeu(D, moi) {
  const n = [0, 0, 0, 0], sua = [];
  for (const x of khungDe(D.mt).cau) { const c = D.ch[x.ma]; if (x.d !== 'I' || c.da < 0) continue; if (moi.has(x.ma) && !c.pa.map(soDau).every(Number.isFinite)) sua.push(c); else n[c.da]++; }
  for (const c of sua) { const it = Math.min(...n), t = n.map((v, i) => v === it ? i : -1).filter(i => i >= 0), j = t[bam(c.de) % t.length]; [c.pa[c.da], c.pa[j]] = [c.pa[j], c.pa[c.da]]; c.da = j; n[j]++; }
}
function demNganHang(mon, lop) { const N = nganHang(mon, lop), r = {}; N.ds.forEach(q => (q.d === 'II' ? q.muc : [q.muc[0]]).forEach(m => { (r[q.d] ||= { n: 0, 1: 0, 2: 0, 3: 0 })[m]++; })); N.ds.forEach(q => r[q.d].n++); return { n: N.ds.length, bo: N.bo.length, d: r }; }
if (typeof module !== 'undefined') module.exports = { nganHang, timCau, nhomBo, datBo, layCaDe, demNganHang, raCau, chiaBuoc, HOP, bangBai };
