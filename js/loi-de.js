/* Phần lõi của công cụ ra đề: đọc ma trận, dựng khung đề, kiểm tra, trộn mã đề, câu lệnh AI. Không đụng tới giao diện. */
'use strict';
const TD = { I: 'Nhiều lựa chọn', II: 'Đúng – Sai', III: 'Trả lời ngắn', TL: 'Tự luận' };
const MUC = { 1: 'Biết', 2: 'Hiểu', 3: 'Vận dụng', 4: 'Vận dụng' }, KEY_MUC = { 1: 'NB', 2: 'TH', 3: 'VD', 4: 'VD' };
const CHU = ['A', 'B', 'C', 'D'], YY = ['a', 'b', 'c', 'd'];
const LM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
const so2 = x => Math.round(x * 1e4) / 1e4, vnd = x => String(so2(x)).replace('.', ','), cg = (a, f = x => x) => so2(a.reduce((t, x) => t + f(x), 0));
const docSo = s => { const v = parseFloat(String(s ?? '').replace(',', '.')); return isFinite(v) ? v : 0; };

/* Khung đề: gom mã câu của ma trận thành từng câu của đề. Mỗi câu Đúng – Sai gồm bốn ý. */
function khungDe(mt) {
  const cau = [], theo = new Map();
  for (const c of mt.chu_de || []) for (const v of c.don_vi || []) for (const q of v.cau || []) {
    const goc = q.in || q.ma || '', d = q.dang || (/^TL/.test(goc) ? 'TL' : /^(III|II|I)\./.exec(goc)?.[1] || 'TL'), ma = d === 'II' ? goc.replace(/[a-h]$/, '') : goc;
    let x = theo.get(ma); if (!x) { x = { ma, d, y: [] }; theo.set(ma, x); cau.push(x); }
    x.y.push({ muc: +q.muc || 1, diem: +q.diem || 0, bai: v.ten || '', cd: c.ten || '', yc: (v.yccd?.[KEY_MUC[q.muc] || 'NB'] || []).slice() });
  }
  const ph = mt.phan_de?.length ? mt.phan_de : [...new Set(cau.map(x => x.d))].sort((a, b) => 'I II III TL'.indexOf(a) - 'I II III TL'.indexOf(b)).map((d, i) => ({ so: LM[i], ten: TD[d] }));
  const soCau = m => +(/(\d+)/.exec(m.replace(/^[IVX]+\./, ''))?.[1] || 0);
  const phan = ph.map(p => ({ so: p.so, ten: p.ten, cau: cau.filter(x => (/^([IVX]+)\./.exec(x.ma)?.[1] || (/^TL/.test(x.ma) ? ph.find(z => /tự luận/i.test(z.ten))?.so : '')) === p.so).sort((a, b) => soCau(a.ma) - soCau(b.ma)) })).filter(p => p.cau.length);
  phan.forEach(p => p.cau.forEach((x, i) => { x.phan = p.so; x.so = i + 1; x.diem = cg(x.y, y => y.diem); }));
  return { phan, cau: phan.flatMap(p => p.cau) };
}
const cauTrong = d => d === 'I' ? { de: '', pa: ['', '', '', ''], da: -1, gi: '' } : d === 'II' ? { de: '', y: [0, 1, 2, 3].map(() => ({ t: '', d: null })), gi: '' } : d === 'III' ? { de: '', da: '', gi: '' } : { de: '', hdc: [{ t: '', p: '' }] };
/* Phần trình bày của đề, lấy theo đề gốc của trường. Chữ trong ngoặc nhọn được thay bằng thông tin của đề; ** là in đậm, * là in nghiêng, __ là in đậm gạch chân. */
const KIEU_DE = {
  so: 'TRƯỜNG THIẾU SINH QUÂN MIỀN TRUNG', truong: 'PHÂN HIỆU 2',
  trai: '{TRƯỜNG}\n__{ĐƠN VỊ}__\n\n**(Đề kiểm tra chính thức)**\n**Mã đề kiểm tra: {MÃ ĐỀ}**',
  phai: '**ĐỀ KIỂM TRA {KÌ} - NĂM HỌC {NĂM}**\n**Môn: {MÔN} {LỚP}**\n*Thời gian làm bài: {PHÚT} phút;*\n*(Đề gồm {SỐ CÂU})*',
  dongTS: 'Họ và tên: ........................................................................ SBD: ..................................',
  het: '.............................**HẾT**.............................',
  cuoi: '- Học sinh không được sử dụng tài liệu;\n- Giám thị không giải thích gì thêm.',
  lien: 1, inDiem: 0, cham: 1, vm: 2,
};
const hai = n => String(n).padStart(2, '0');
const KHOA_MAU = ['so', 'truong', 'to', 'nam', 'trai', 'phai', 'dongTS', 'het', 'cuoi', 'tenDang', 'cdDang', 'ds', 'lien', 'inDiem', 'cham', 'vm'];
/* Đề lưu từ bản trước dùng kiểu đầu đề cũ: đổi sang kiểu của đề gốc. */
function moiKieu(D) { if (D.tt.vm !== KIEU_DE.vm) { Object.assign(D.tt, structuredClone(KIEU_DE)); D.tt.cdan = {}; D.tt.tenPhan = {}; D.tt.tenDang = {}; D.tt.cdDang = {}; if (+D.tron.dau === 101) D.tron.dau = 1111; } return D; }
const maMot = D => D.tron.so < 2 ? String(D.tron.dau) : '';
/* Trả về từng dòng của đầu đề: [{s, b, i, u}]. Dòng chỉ có chỗ trống chưa điền thì bỏ; dòng để trắng thì giữ. */
function dongDau(D, ben, ma) {
  const t = D.tt, c = khungDe(D.mt).cau, tn = c.filter(x => x.d !== 'TL').length, tl = c.length - tn;
  const v = { 'TRƯỜNG': t.so, 'ĐƠN VỊ': t.truong, 'TỔ': t.to, 'KÌ': (t.ky || '').toLocaleUpperCase('vi').replace(/KÌ/g, 'KỲ'), 'NĂM': String(t.nam || '').replace(/\s*[–-]\s*/g, '-'), 'MÔN': t.mon, 'LỚP': t.lop, 'PHÚT': t.tg, 'MÃ ĐỀ': ma || maMot(D), 'SỐ CÂU': [tn && `${hai(tn)} câu trắc nghiệm`, tl && `${hai(tl)} câu tự luận`].filter(Boolean).join(' và ') };
  return String(t[ben] ?? KIEU_DE[ben]).split('\n').map(l => {
    if (!l.trim()) return { s: '' }; let rong = 0, co = 0; const s = l.replace(/\{([^{}]+)\}/g, (m, k) => { if (!(k in v)) return m; co++; if (!String(v[k] ?? '').trim()) rong++; return v[k] ?? ''; });
    if (co && rong) return null; const k = /^\*\*(.*)\*\*$/.exec(s), u = !k && /^__(.*)__$/.exec(s), n = !k && !u && /^\*(.*)\*$/.exec(s); return { s: (k || u || n || [0, s])[1], b: !!(k || u), u: !!u, i: !!n };
  }).filter(Boolean);
}
/* Số câu in trên đề. Đánh liền: các phần trắc nghiệm nối tiếp nhau, phần tự luận đánh lại từ câu 1. */
function lechSo(D, phan, so) { if (D.tt.lien === 0) return 0; let n = 0; for (const p of phan) { const tl = p.cau.every(q => (q.x || q).d === 'TL'); if (p.so === so) return tl ? 0 : n; if (!tl) n += p.cau.length; } return 0; }
/* Câu điền vào chỗ trống của bài đọc: số trong ngoặc đi theo số câu in ra. */
const theoSo = (s, n) => n ? String(s).replace(/\((\d+)\)(?= _{3,}|$)/g, (_, k) => `(${+k + n})`) : s;
const chamCuoi = (D, s) => D.tt.cham === 0 || D.mt.mon === 'Tiếng Anh' || !s.trim() || /[.?!…:;]\s*$/.test(s) ? s : s + '.';
const TEN_IN = { I: 'Câu trắc nghiệm nhiều phương án lựa chọn', II: 'Câu trắc nghiệm đúng sai', III: 'Câu trắc nghiệm trả lời ngắn', TL: 'Tự luận' };
const dangPhan = p => { const d = new Set(p.cau.map(q => q.x ? q.x.d : q.d)); return d.size === 1 ? [...d][0] : ''; };
function tenPhan(D, p) { const d = dangPhan(p); return D.tt.tenPhan?.[p.so] ?? (p.ten === TD[d] ? D.tt.tenDang?.[d] ?? TEN_IN[d] : p.ten); }
function deTuMaTran(mt) {
  const tt = { to: '', ...KIEU_DE, tenPhan: {}, tenDang: {}, cdDang: {}, ky: mt.ky || 'Cuối học kì I', nam: mt.nam_hoc || '', mon: mt.mon || '', lop: String(mt.lop || ''), tg: +mt.thoi_gian || 45, ds: 'deu', cdan: {} };
  const D = { v: 1, mt, tt, ch: {}, tron: { so: 1, dau: 1111, cau: !mt.bang_3 && mt.bang_3 !== undefined ? false : true, pa: true, y: false, hat: 1 }, soat: {}, phut: '' };
  khungDe(mt).cau.forEach(x => { D.ch[x.ma] = cauTrong(x.d); });
  return D;
}
/* Mẫu của trường: gom phần trình bày để dùng lại cho mọi đề. */
function layMau(D) {
  const t = D.tt, m = { kieu: 'mau-truong', tenDang: { ...t.tenDang }, cdDang: { ...t.cdDang } }; KHOA_MAU.forEach(k => { if (!['tenDang', 'cdDang'].includes(k) && t[k] != null) m[k] = t[k]; });
  for (const p of khungDe(D.mt).phan) { const d = dangPhan(p); if (p.ten !== TD[d]) continue; if (t.tenPhan?.[p.so] != null) m.tenDang[d] = t.tenPhan[p.so]; if (t.cdan?.[p.so] != null) m.cdDang[d] = t.cdan[p.so].replace(new RegExp(`câu ${p.cau.length}(?!\\d)`), 'câu {N}'); }
  return m;
}
function dungMau(D, m) { if (m?.kieu === 'mau-truong' && m.vm === KIEU_DE.vm) { KHOA_MAU.forEach(k => { if (m[k] != null) D.tt[k] = structuredClone(m[k]); }); D.tt.tenPhan = {}; D.tt.cdan = {}; } return D; }
/* Đổi ma trận, giữ lại những câu đã viết còn đúng mã và đúng dạng. */
function doiMaTran(D, mt) { const n = deTuMaTran(mt), k = khungDe(D.mt).cau; let giu = 0; khungDe(mt).cau.forEach(x => { if (D.ch[x.ma] && k.find(z => z.ma === x.ma)?.d === x.d && xong(D.ch[x.ma], x.d)) { n.ch[x.ma] = D.ch[x.ma]; giu++; } }); return [n, giu]; }
const xong = (c, d) => !!c && !!c.de.trim() && (d === 'I' ? c.pa.every(x => x.trim()) && c.da >= 0 : d === 'II' ? c.y.every(x => x.t.trim() && x.d != null) : d === 'III' ? !!c.da.trim() : true);
const diemHDC = c => cg(c.hdc || [], x => docSo(x.p));

/* Đọc danh sách dán vào: mã câu | mức | bài | yêu cầu cần đạt | điểm (điểm có thể bỏ). */
function tuDanhSach(s, tt = {}) {
  const mt = { mon: tt.mon || 'Toán', lop: tt.lop || '10', ky: tt.ky || 'Cuối học kì I', nam_hoc: tt.nam || '', thoi_gian: tt.tg || 45, chu_de: [{ ten: '', don_vi: [] }] }, loi = [];
  s.split('\n').map(x => x.trim()).filter(Boolean).forEach((l, i) => {
    const o = l.split(/\t|\|/).map(x => x.trim()).filter((x, j) => x || j), k = /^(I{1,3}|IV|TL)\.?\s*(\d+)\s*([a-d]?)$/i.exec(o[0] || ''), m = /vận/i.test(o[1]) ? 3 : /hiểu/i.test(o[1]) ? 2 : /biết/i.test(o[1]) ? 1 : 0;
    if (!k || !m) { if (i || k) loi.push(i + 1); return; }
    const p = k[1].toUpperCase(), d = p === 'IV' || p === 'TL' ? 'TL' : p;
    mt.chu_de[0].don_vi.push({ ten: o[2] || '', so_tiet: 0, yccd: { [KEY_MUC[m]]: o[3] ? [o[3]] : [] }, cau: [{ in: `${p === 'TL' ? 'IV' : p}.${k[2]}${d === 'II' ? (k[3] || '').toLowerCase() : ''}`, muc: m, dang: d, diem: o[4] ? docSo(o[4]) : { I: .25, II: .25, III: .5, TL: 1 }[d] }] });
  });
  if (mt.chu_de[0].don_vi.length) { const co = new Set(mt.chu_de[0].don_vi.map(v => v.cau[0].dang)); mt.phan_de = ['I', 'II', 'III', 'TL'].filter(d => co.has(d)).map(d => ({ so: d === 'TL' ? 'IV' : d, ten: TD[d] })); }
  return [mt, loi];
}

/* ---------- Kiểm tra ---------- */
const tron1 = s => String(s).toLowerCase().replace(/\s+/g, ' ').replace(/[.;,]\s*$/, '').trim();
function kiemDe(D) {
  const K = khungDe(D.mt), r = [], them = (nang, ma, t, buoc = 2) => r.push({ nang, ma, t, buoc });
  const tong = cg(K.cau, x => x.diem); if (tong !== 10) them(1, '', `Ma trận cộng được ${vnd(tong)} điểm, chưa đúng 10. Sửa ma trận trước rồi mở lại.`, 1);
  const thieu = K.cau.filter(x => !xong(D.ch[x.ma], x.d)); if (thieu.length) them(1, thieu[0].ma, `Còn ${thieu.length} câu chưa viết xong: ${thieu.slice(0, 8).map(x => x.ma).join(', ')}${thieu.length > 8 ? '…' : ''}.`);
  const da = [0, 0, 0, 0], de = new Map();
  for (const x of K.cau) {
    const c = D.ch[x.ma]; if (!c) continue;
    if (x.d === 'II' && x.y.length !== 4) them(1, x.ma, `Câu ${x.ma} có ${x.y.length} ý trong ma trận, câu Đúng – Sai phải đủ 4 ý.`, 1);
    if (!x.y.every(y => y.yc.length)) them(0, x.ma, `Câu ${x.ma} chưa có yêu cầu cần đạt trong bản đặc tả.`, 1);
    if (!c.de.trim()) continue;
    const k = tron1(c.de) + (x.d === 'I' ? tron1(c.pa.join('|')) : x.d === 'II' ? tron1(c.y.map(y => y.t).join('|')) : ''); if (de.has(k)) them(1, x.ma, `Câu ${x.ma} trùng với câu ${de.get(k)}.`); else de.set(k, x.ma);
    if ((c.de.match(/\$/g) || []).length % 2) them(1, x.ma, `Câu ${x.ma} thiếu một dấu $ ở công thức.`);
    if (/(nào|đâu)[^.?]*(không|sai)(?=\s|[?:.]|$)|ngoại trừ/i.test(c.de.replace(/\*\*[^*]+\*\*/g, '').replace(/vectơ[- ]không|không (dây|khí|gian)/gi, '')) && x.d === 'I') them(0, x.ma, `Câu ${x.ma} hỏi theo lối phủ định. Nên hỏi khẳng định, hoặc in đậm từ phủ định.`);
    if (c.nl != null && !c.nl.trim()) them(1, x.ma, `Câu ${x.ma} chưa có văn bản, bài đọc in phía trên.`);
    if (x.d === 'I') {
      if (c.da >= 0) da[c.da]++;
      const p = c.pa.map(tron1); if (new Set(p.filter(Boolean)).size < p.filter(Boolean).length) them(1, x.ma, `Câu ${x.ma} có hai phương án giống nhau.`);
      if (c.pa.some(z => /(tất cả|cả (ba|bốn|a|b))[^.]*(đúng|sai)|(không có|không) (phương án|đáp án) nào/i.test(z))) them(0, x.ma, `Câu ${x.ma} có phương án kiểu “tất cả đều đúng”. Công văn 8773 khuyên không dùng.`);
      if (c.da >= 0 && p.every(Boolean)) { const l = c.pa.map(z => z.replace(/\\[a-zA-Z]+|[${}]/g, '').length), m = Math.max(...l.filter((_, i) => i !== c.da)); if (l[c.da] > 24 && l[c.da] > m * 1.4) them(0, x.ma, `Câu ${x.ma} có đáp án đúng dài hơn hẳn các phương án khác, học sinh dễ đoán.`); }
    }
    if (x.d === 'III' && c.da.trim() && /^-?[\d.,]+$/.test(c.da.trim()) && c.da.trim().length > 4) them(0, x.ma, `Đáp số câu ${x.ma} dài hơn 4 kí tự. Nếu dùng phiếu tô thì không đủ ô.`);
    if (x.d === 'TL') { const p = diemHDC(c); if (!c.hdc.some(z => z.t.trim())) them(1, x.ma, `Câu ${x.ma} chưa có hướng dẫn chấm.`, 4); else if (p !== x.diem) them(1, x.ma, `Hướng dẫn chấm câu ${x.ma} cộng được ${vnd(p)} điểm, ma trận ghi ${vnd(x.diem)}.`, 4); }
  }
  const n = da.reduce((a, b) => a + b); if (n >= 8 && Math.max(...da) > n / 4 + Math.max(1, n * .13)) them(0, '', `Đáp án Phần nhiều lựa chọn chưa đều: ${da.map((v, i) => `${CHU[i]} ${v} câu`).join(', ')}.`);
  const ph = docSo(D.phut); if (ph && ph > D.tt.tg * .7) them(0, '', `Thầy cô làm hết ${vnd(ph)} phút, nhiều hơn 70% của ${D.tt.tg} phút. Đề có thể quá dài với học sinh.`, 5);
  return r.sort((a, b) => b.nang - a.nang);
}

/* ---------- Trộn mã đề ---------- */
function mayRut(hat) { let a = hat >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const xao = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* Trả về các đề: [{ma, phan:[{so,ten,cau:[{goc, so, x, c, tt}]}]}]. tt: thứ tự phương án hoặc ý so với đề gốc. Đề gốc có ma = ''. */
function lapDeTron(D) {
  const K = khungDe(D.mt), goc = { ma: '', phan: K.phan.map(p => ({ so: p.so, ten: p.ten, cau: p.cau.map((x, i) => ({ goc: x.ma, so: i + 1, x, c: D.ch[x.ma] || cauTrong(x.d), tt: [0, 1, 2, 3] })) })) };
  const ds = [goc], T = D.tron; goc.phan.forEach(p => p.cau.forEach(q => { if (q.c.nl) q.nl = q.c.nl; })); if (T.so < 2) return ds;
  for (let k = 0; k < T.so; k++) {
    const r = mayRut(T.hat * 7919 + k * 104729 + 17);
    ds.push({ ma: String(+T.dau + k), phan: goc.phan.map(p => {
      let c = p.cau.map(q => ({ ...q })); const doan = []; c.forEach(q => { const g = doan.at(-1), b = q.x.y[0].bai; if (g && !q.nl && g[0].x.d === q.x.d && (!g.nl || g.bai === b)) g.push(q); else doan.push(Object.assign([q], { nl: q.nl, bai: b, giu: q.c.dien })); });
      c = doan.flatMap(g => { if (!T.cau || g[0].x.d === 'TL' || g.giu) return g; const a = xao(g, r); if (g.nl) { a.forEach(q => { delete q.nl; }); a[0].nl = g.nl; } return a; });
      c.forEach((q, i) => { q.so = i + 1; if (q.x.d === 'I' && T.pa && !q.c.giu || q.x.d === 'II' && T.y) q.tt = xao([0, 1, 2, 3], r); });
      return { ...p, cau: c };
    }) });
  }
  return ds;
}
const dapAn = q => q.x.d === 'I' ? (q.c.da < 0 ? '?' : CHU[q.tt.indexOf(q.c.da)]) : q.x.d === 'II' ? q.tt.map(i => q.c.y[i].d == null ? '?' : q.c.y[i].d ? 'Đ' : 'S').join(' ') : q.x.d === 'III' ? q.c.da || '?' : '';

/* ---------- Câu dẫn đầu mỗi phần ---------- */
/* Đề gốc của trường không có câu hướng dẫn ở đầu phần, nên mặc định để trống. Câu gợi ý dưới đây dùng khi thầy cô muốn thêm. */
const CD_GOI_Y = { I: 'Thí sinh trả lời từ câu 1 đến câu {N}. Mỗi câu hỏi thí sinh chỉ chọn một phương án.', II: 'Thí sinh trả lời từ câu 1 đến câu {N}. Trong mỗi ý a), b), c), d) ở mỗi câu, thí sinh chọn đúng hoặc sai.', III: 'Thí sinh trả lời từ câu 1 đến câu {N}.', TL: 'Thí sinh trình bày lời giải vào giấy làm bài.' };
function huongDanPhan(D, p) {
  if (D.tt.cdan?.[p.so] != null) return D.tt.cdan[p.so];
  const k = dangPhan(p), rieng = p.ten !== TD[k]; if (rieng && k !== 'I') return '';
  return (D.tt.cdDang?.[k] ?? '').replace(/\{N\}/g, p.cau.length);
}
function cachCham(D, K = khungDe(D.mt)) {
  const r = []; for (const d of ['I', 'III']) { const a = K.cau.filter(x => x.d === d); if (a.length) { const p = [...new Set(a.map(x => x.diem))]; r.push(`${TD[d]}: mỗi câu trả lời đúng được ${p.map(vnd).join(' hoặc ')} điểm.`); } }
  const a = K.cau.filter(x => x.d === 'II'); if (a.length) r.push(D.tt.ds === 'bac' && a.every(x => x.diem === 1) ? 'Đúng – Sai: đúng 1 ý được 0,1 điểm; đúng 2 ý được 0,25 điểm; đúng 3 ý được 0,5 điểm; đúng cả 4 ý được 1 điểm.' : `Đúng – Sai: mỗi ý đúng được ${[...new Set(a.flatMap(x => x.y.map(y => y.diem)))].map(vnd).join(' hoặc ')} điểm.`);
  if (K.cau.some(x => x.d === 'TL')) r.push('Tự luận: chấm theo từng bước ở bảng dưới. Học sinh làm cách khác mà đúng thì cho điểm tương ứng.');
  return r;
}

/* ---------- Câu lệnh AI và đọc kết quả ---------- */
function lenhSoan(D, ds) {
  const K = khungDe(D.mt), a = K.cau.filter(x => !ds || ds.includes(x.ma)), co = d => a.some(x => x.d === d), t = D.tt;
  const dt = a.map(x => x.d === 'II' ? `${x.ma} | ${TD.II}\n` + x.y.map((y, i) => `  ý ${YY[i]} | ${MUC[y.muc]} | ${y.bai} | ${y.yc.join(' ') || '[chưa có yêu cầu cần đạt]'}`).join('\n') : `${x.ma} | ${TD[x.d]} | ${[...new Set(x.y.map(y => MUC[y.muc]))].join(', ')} | ${vnd(x.diem)} điểm | ${x.y[0].bai} | ${[...new Set(x.y.flatMap(y => y.yc))].join(' ') || '[chưa có yêu cầu cần đạt]'}`).join('\n');
  const mau = [co('I') && '### I.1\nCâu hỏi: ...\nA. ...\nB. ...\nC. ...\nD. ...\nĐáp án: B\nLời giải: ...', co('II') && '### II.1\nCâu hỏi: ...\na) ... [Đúng]\nb) ... [Sai]\nc) ... [Đúng]\nd) ... [Sai]\nLời giải: ...', co('III') && '### III.1\nCâu hỏi: ...\nĐáp án: ...\nLời giải: ...', co('TL') && '### IV.1\nCâu hỏi: ...\nHướng dẫn chấm:\n- nội dung bước 1 | 0,5\n- nội dung bước 2 | 0,5'].filter(Boolean).join('\n\n');
  return `Bạn là tổ trưởng chuyên môn ${t.mon} lớp ${t.lop}, Chương trình GDPT 2018. Soạn ${a.length} câu hỏi nháp cho đề kiểm tra ${t.ky.replace(/^./, c => c.toLowerCase())}, ${t.tg} phút, đúng theo bản đặc tả dưới đây.

BẢN ĐẶC TẢ (mã câu | dạng | mức độ | điểm | bài | yêu cầu cần đạt)
${dt}

YÊU CẦU
- Mỗi mã câu viết đúng một câu, đúng dạng, đúng mức độ, chỉ kiểm tra yêu cầu cần đạt ghi ở mã đó.
- Biết: nhận ra, nhớ lại. Hiểu: làm theo cách đã học. Vận dụng: tự tìm cách giải trong tình huống mới.
${co('I') ? '- Nhiều lựa chọn: bốn phương án, đúng một đáp án; phương án sai lấy từ lỗi học sinh hay mắc; các phương án dài gần bằng nhau; không dùng “tất cả đều đúng”; đáp án A, B, C, D chia gần đều.\n' : ''}${co('II') ? '- Đúng – Sai: bốn ý cùng một tình huống, mỗi ý xét được riêng, ý nào cũng có đáp án chắc chắn.\n' : ''}${co('III') ? '- Trả lời ngắn: chỉ có một kết quả, nêu rõ đơn vị và cách làm tròn trong câu hỏi.\n' : ''}${co('TL') ? '- Tự luận: hướng dẫn chấm chia thành từng bước, điểm các bước cộng lại bằng điểm của câu, mỗi bước là bội của 0,25.\n' : ''}- Số liệu phải có thật hoặc hợp lí. Không chép nguyên văn sách giáo khoa. Không câu nào gợi ý đáp án cho câu khác.
- Công thức viết bằng LaTeX giữa hai dấu $, ví dụ $\\frac{1}{2}$, $\\vec{a}$.
- Yêu cầu cần đạt nào chưa có hoặc chưa rõ thì nói lại, không tự bịa.

TỰ KIỂM TRA TRƯỚC KHI TRẢ LỜI
Giải lại từng câu từ đầu. Câu nào giải ra khác đáp án thì sửa.

CÁCH TRÌNH BÀY (giữ đúng mẫu này để dán vào công cụ)
${mau}`;
}
function docKetQua(D, s) {
  const K = khungDe(D.mt), theo = new Map(K.cau.map(x => [x.ma, x])), kq = {}, la = [];
  s = s.replace(/\r/g, '').replace(/\\\((.+?)\\\)/gs, '$$$1$$').replace(/\\\[(.+?)\\\]/gs, '$$$1$$').replace(/\$\$/g, '$');
  const re = /^[ \t>*#]*(?:Câu\s+)?((?:[IVX]+\.\d+)|TL\.?\d+)\b[ \t.:*]*(.*)$/gim, moc = []; let m; while ((m = re.exec(s))) moc.push([m.index, re.lastIndex, m[1].toUpperCase(), m[2]]);
  moc.forEach(([, het, ma, duoi], i) => {
    let x = theo.get(ma) || theo.get(ma.replace(/^TL\.?/, 'IV.')) || theo.get(ma.replace(/^TL\./, 'TL')); if (!x) { la.push(ma); return; }
    const L = ((/^\(|^\||^-/.test(duoi) || !duoi.trim() ? '' : duoi + '\n') + s.slice(het, moc[i + 1]?.[0] ?? s.length)).split('\n').map(l => l.trim()).map(l => /^\*\*\s*(câu hỏi|đáp án|đáp số|lời giải|hướng dẫn|giải thích|[A-D][.)]|[a-d][).])/i.test(l) ? l.replace(/\*\*/g, '').trim() : l).filter(l => l && !/^(-{3,}|```\w*)$/.test(l));
    const c = cauTrong(x.d); let o = 'de'; if (x.d === 'TL') c.hdc = [];
    const noi = (cu, l) => cu ? cu + '\n' + l : l;
    for (const l of L) {
      let k;
      if ((k = /^\**(văn bản|bài đọc|lời bài nghe)\**\s*:\**\s*(.*)$/i.exec(l))) { o = /nghe/i.test(k[1]) ? 'kb' : 'nl'; c[o] = k[2]; continue; }
      if ((o === 'nl' || o === 'kb') && !/^câu hỏi\s*:/i.test(l)) { c[o] = noi(c[o], l); continue; }
      if ((k = /^câu hỏi\s*:\s*(.*)$/i.exec(l))) { o = 'de'; c.de = noi(c.de, k[1]); }
      else if (x.d === 'I' && o !== 'gi' && (k = /^([A-D])[.)]\s*(.*)$/.exec(l))) { o = 'pa' + CHU.indexOf(k[1]); c.pa[CHU.indexOf(k[1])] = k[2]; }
      else if (x.d === 'II' && o !== 'gi' && (k = /^([a-d])[).]\s*(.*?)\s*[[(]?\s*(Đúng|Sai|Đ|S)\s*[\])]?\s*\.?$/.exec(l))) { const j = YY.indexOf(k[1]); o = 'y' + j; c.y[j] = { t: k[2].replace(/[–\-:→]\s*$/, '').trim(), d: k[3][0] === 'Đ' }; }
      else if (x.d === 'II' && o !== 'gi' && (k = /^([a-d])[).]\s*(.*)$/.exec(l))) { const j = YY.indexOf(k[1]); o = 'y' + j; c.y[j].t = k[2]; }
      else if ((k = /^(?:đáp án|đáp số)\s*:?\s*(.*)$/i.exec(l))) { o = 'da'; if (x.d === 'I') { const h = /[A-D]/.exec(k[1]); if (h) c.da = CHU.indexOf(h[0]); } else if (x.d === 'III') c.da = k[1].replace(/\*\*/g, '').replace(/\.$/, '').replace(/^\$(.*)\$$/, '$1').trim(); else if (x.d === 'II') [...k[1].matchAll(/([a-d])\)?\s*[:\-–]?\s*(Đúng|Sai|Đ|S)/g)].forEach(h => { c.y[YY.indexOf(h[1])].d = h[2][0] === 'Đ'; }); }
      else if ((k = /^(?:lời giải|giải thích|hướng dẫn giải)\s*:?\s*(.*)$/i.exec(l)) && x.d !== 'TL') { o = 'gi'; c.gi = k[1]; }
      else if (x.d === 'TL' && /^(hướng dẫn chấm|hướng dẫn|đáp án|lời giải)\s*:?\s*$/i.test(l)) o = 'hdc';
      else if (o === 'hdc') { k = /^[-•*\d.)\s]*(.*?)\s*\|\s*([\d.,]+)\s*(?:điểm|đ)?\s*\|?$/.exec(l) || /^[-•*]\s*(.*?)\s*\(([\d.,]+)\s*(?:điểm|đ)\)\s*\.?$/.exec(l); if (k) c.hdc.push({ t: k[1], p: k[2].replace('.', ',') }); else c.hdc.push({ t: l.replace(/^[-•]\s*/, ''), p: '' }); }
      else if (o === 'de') c.de = noi(c.de, l); else if (o === 'gi') c.gi = noi(c.gi, l);
      else if (o.startsWith('pa')) c.pa[+o[2]] += ' ' + l; else if (/^y\d/.test(o)) c.y[+o[1]].t += ' ' + l;
    }
    if (x.d === 'TL' && !c.hdc.length) c.hdc = [{ t: '', p: '' }];
    if (c.de.trim()) kq[x.ma] = c;
  });
  return { kq, la, thieu: K.cau.filter(x => kq[x.ma] && !xong(kq[x.ma], x.d)).map(x => x.ma) };
}
const tenTepDe = D => [D.tt.mon + D.tt.lop, D.tt.ky].map(x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').split(/\s+/).map(y => y && y[0].toUpperCase() + y.slice(1)).join('')).join('_').replace('HocKi', 'HK').replace(/[^\w]/g, '');
if (typeof module !== 'undefined') module.exports = { khungDe, deTuMaTran, doiMaTran, xong, tuDanhSach, kiemDe, lapDeTron, dapAn, lenhSoan, docKetQua, huongDanPhan, cachCham, diemHDC, tenTepDe, tenPhan, dongDau, moiKieu, lechSo, theoSo, chamCuoi, layMau, dungMau, vnd, cg, TD, MUC, YY, CHU };
