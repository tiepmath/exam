/* Hiểu bảng ma trận, bản đặc tả lấy từ tệp Word, PDF: tìm cột dạng câu và mức độ, đọc mã câu hoặc số câu, ghép yêu cầu cần đạt, tính điểm.
   Không đụng tới giao diện. Đầu vào là kết quả của docTep trong doc-bang.js. */
'use strict';
const motDong = s => String(s ?? '').replace(/\s+/g, ' ').trim();
const boDau = s => motDong(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase();
const chuanTen = s => boDau(s).replace(/\(\s*\d+\s*tiet\s*\)/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
/* Ô tiêu đề nói về dạng câu nào, mức nào. */
function dangO(s) {
  const t = boDau(s).replace(/[“”"'().:*]/g, ' ').replace(/\s+/g, ' ').trim(); if (!t || t.length > 90) return '';
  if (/dung\s*[-–/,]?\s*sai|^(tn)?\s*(ds|d\s*[/-]\s*s)\b|^p(han)?\s*(2|ii)$|^(dt|dang( thuc)?)\s*(2|ii)\b/.test(t)) return 'II';
  if (/tra loi ngan|^(tn)?\s*tln\b|^p(han)?\s*(3|iii)$|^(dt|dang( thuc)?)\s*(3|iii)\b/.test(t)) return 'III';
  if (/nhieu (phuong an )?(lua )?chon|nhieu lua chon|lua chon|^(tn)?\s*nlc\b|^mcq|^p(han)?\s*(1|i)$|^(dt|dang( thuc)?)\s*(1|i)\b/.test(t)) return 'I';
  if (/^tu (luan|tuan)|^tl\b|^p(han)?\s*(4|iv)$|^(dt|dang( thuc)?)\s*(4|iv)\b/.test(t)) return 'TL';
  if (/^(tnkq|tn|trac nghiem( khach quan)?)\b/.test(t) && !/tu luan/.test(t)) return 'TN';
  return '';
}
function mucO(s) {
  const t = boDau(s).replace(/[“”"'().:*]/g, ' ').replace(/^\s*(muc do|cap do|muc)\s*(\d\s*)?/, '').replace(/\s+/g, ' ').trim(); if (!t || t.length > 40) return 0;
  if (/^(van dung cao|vdc)\b/.test(t)) return 4; if (/^(van dung( thap)?|vdt?)( |$)/.test(t)) return 3; if (/^(thong hieu|hieu|th)( |$)/.test(t)) return 2; if (/^(nhan biet|biet|nb)( |$)/.test(t)) return 1; return 0;
}
const laTong = s => { const t = boDau(s); return t.length < 40 && (/^(tong|ti le|ty le|cong$|so diem|diem$|thoi gian|so ch$|so cau$)/.test(t) || /^%|%$/.test(t)); };
const laHangTong = s => /^(tong|ti le|ty le|so cau|so diem|diem\b|cong$|so lenh|ti trong)/.test(boDau(s)) && motDong(s).length < 60;
const laO = o => o.s && motDong(o.s) !== '';

/* Tìm phần tiêu đề và ý nghĩa của từng cột. */
function docTieuDe(b) {
  let het = -1; for (let r = 0; r < Math.min(7, b.hang.length); r++) { const n = b.hang[r].filter(o => mucO(o.s) || dangO(o.s) && dangO(o.s) !== 'TN' || dangO(o.s) === 'TN' && motDong(o.s).length < 6).length; if (n >= 2) het = r; else if (het >= 0 && r > het + 1) break; }
  if (het < 0) return null;
  const dau = b.hang.slice(0, het + 1).flat(), bien = [...new Set(dau.flatMap(o => [o.x0, o.x1]))].sort((a, z) => a - z), cot = [];
  for (let i = 0; i + 1 < bien.length; i++) {
    const x0 = bien[i], x1 = bien[i + 1]; if (x1 - x0 < .5) continue; const g = (x0 + x1) / 2, ch = dau.filter(o => o.x0 < g && o.x1 > g && laO(o)).sort((a, z) => a.r - z.r); const c = { x0, x1, ten: ch.map(o => motDong(o.s)), dang: '', muc: 0, tong: false };
    for (const o of ch) { const d = dangO(o.s), m = mucO(o.s); if (d && (d !== 'TN' || !c.dang)) c.dang = d; if (m) c.muc = m; if (laTong(o.s)) c.tong = true; } if (c.dang === 'TN') c.dang = 'I'; cot.push(c);
  }
  const mot = cot.filter(c => c.muc && !c.tong); if (new Set(mot.map(c => c.muc)).size < 2) return null; const dauO = Math.min(...mot.map(c => c.x0)); mot.forEach(c => { c.la = 'o'; });
  for (const c of cot) if (!c.la) c.la = c.tong ? 'tong' : c.x0 < dauO ? 'trai' : 'khac';
  const trai = cot.filter(c => c.la === 'trai'), t = c => boDau(c.ten.join(' '));
  trai.forEach(c => { if (/^(tt|stt|t t|so tt)$/.test(t(c)) || !t(c)) c.vai = 'tt'; else if (/yeu cau|dac ta|muc do (kien thuc|danh gia|nhan thuc)|chuan kien thuc/.test(t(c))) c.vai = 'yc'; else if (/so tiet|thoi luong/.test(t(c))) c.vai = 'tiet'; });
  const ten = trai.filter(c => !c.vai); if (ten.length) { ten.at(-1).vai = 'bai'; if (ten.length > 1) ten[0].vai = 'cd'; if (ten.length > 2) ten.slice(1, -1).forEach(c => { c.vai = 'giua'; }); }
  if (!trai.some(c => c.vai === 'bai')) return null;
  return { cot, het, x0: bien[0], x1: bien.at(-1), dacTa: trai.some(c => c.vai === 'yc') };
}
const cotCua = (H, o) => { const g = (o.x0 + Math.min(o.x1, o.x0 + (o.x1 - o.x0))) / 2; return H.cot.filter(c => { const a = Math.max(o.x0, c.x0), z = Math.min(o.x1, c.x1); return z - a > (c.x1 - c.x0) * .5 || g > c.x0 && g < c.x1; }); };

/* Đọc một ô câu hỏi. Trả về {ma:[{so, n, y}]} khi ô ghi mã câu, {dem:[{n, d}]} khi ô ghi số câu. */
const SO_LM = '(VIII|VII|VI|IX|IV|V|III|II|I)';
function docO(s0) {
  let s = String(s0).normalize('NFC').replace(/\u00a0/g, ' '), diem = null; const la = [];
  s = s.replace(/\(\s*(?:NL|TD|GQ|MH|NT|TH|VD)[^)]*\)/gi, m => / \d/.test(m) ? m : ' ');
  s = s.replace(/\(?\s*(\d+(?:[.,]\d+)?)\s*(?:điểm|đ)(?![\p{L}])\s*\)?/giu, (_, v) => { diem = docSo(v); return ' '; }).replace(/\(\s*(\d+[.,]\d+)\s*\)/g, (_, v) => { diem = docSo(v); return ' '; }).replace(/\d+(?:[.,]\d+)?\s*%/g, ' ');
  const t = motDong(s); if (!t || /^[-–—_.0\s]+$/.test(t)) return { rong: 1 };
  if (new RegExp(`(^|[^\\p{L}])${SO_LM}\\s*\\.\\s*\\d`, 'u').test(t) || /(^|[^\p{L}])(câu|c|TL|TN|TLN|ĐS)\s*\.?\s*\d/iu.test(t) || /^\d{1,2}\s*[a-d]([^\p{L}]|$)/iu.test(t)) {
    const ma = []; let so = '', dau = ''; const re = new RegExp(`(?:(?:^|(?<=[^\\p{L}]))(?:${SO_LM}\\s*\\.\\s*|(TNKQ|TLN|TN|TL|ĐS|câu|c)\\s*\\.?\\s*))?(\\d{1,2})(?!\\d)\\s*((?:[a-d](?![\\p{L}\\d])\\s*[,;+–-]?\\s*)*)(?:[-–]\\s*(?:${SO_LM}\\s*\\.\\s*|câu\\s*|c)?(\\d{1,2})(?!\\d))?`, 'giu');
    for (const m of t.matchAll(re)) {
      if (m[1]) { so = m[1].toUpperCase(); dau = ''; } else if (m[2]) { dau = m[2].toUpperCase(); so = ''; }
      const n = +m[3], den = m[6] ? +m[6] : n; let y = (m[4] || '').toLowerCase(); const k = /^([a-d])\s*[-–]\s*([a-d])\s*$/.exec(y); y = k ? 'abcd'.slice('abcd'.indexOf(k[1]), 'abcd'.indexOf(k[2]) + 1) : y.replace(/[^a-d]/g, '');
      for (let i = n; i <= Math.min(den, n + 60); i++) y ? [...y].forEach(z => ma.push({ so, dau, n: i, y: z })) : ma.push({ so, dau, n: i, y: '' });
    }
    return ma.length ? { ma, diem } : { la: t };
  }
  const dem = []; if (/\d\s*\/\s*\d|½|\d[.,]\d/.test(t)) return { la: motDong(s0) };
  for (const m of t.matchAll(/(\d{1,2})\s*(?:câu|ý|lệnh hỏi|lệnh)?\s*\(?\s*(TNKQ|TNNLC|NLC|TNĐS|ĐS|Đ\/S|TNTLN|TLN|TN|TL|trắc nghiệm|tự luận|đúng\s*[-–/]?\s*sai|trả lời ngắn)?/giu)) { const d = m[2] ? dangO(m[2].replace(/^TN(?=ĐS|TLN|NLC)/i, '')) : ''; if (+m[1]) dem.push({ n: +m[1], d: d === 'TN' ? 'I' : d }); }
  return dem.length && t.replace(/[\d\s().,;+*–-]|câu|ý|lệnh|hỏi|TNKQ|TNNLC|NLC|TNĐS|ĐS|Đ\/S|TNTLN|TLN|TN|TL|trắc nghiệm|tự luận|đúng|sai|trả lời ngắn/giu, '') === '' ? { dem, diem } : { la: motDong(s0) };
}
/* Yêu cầu cần đạt: tách theo mức và theo từng ý. */
function docYC(s, cu, mucHang) {
  const r = { 1: [], 2: [], 3: [] }; let m = 0, moi = true;
  for (let l of String(s).split('\n').map(x => x.trim()).filter(Boolean)) {
    const k = /^[-–+•*\s]*(?:mức độ\s*)?(nhận biết|thông hiểu|vận dụng cao|vận dụng(?: thấp)?|biết|hiểu)\s*(?:\([^)]*\))?\s*(:|$)\s*/iu.exec(l); if (k) { m = Math.min(3, mucO(k[1])); moi = true; l = l.slice(k[0].length); if (!l) continue; }
    const g = /^[-–+•*]\s*/.exec(l); if (g) { moi = true; l = l.slice(g[0].length).trim(); } if (!l) continue;
    const a = m ? [m] : cu?.muc ? [cu.muc] : mucHang.length ? [...new Set(mucHang.map(x => Math.min(3, x)))] : [1];
    for (const z of a) if (moi || !r[z].length) (moi || !cu?.noi) ? r[z].push(l) : r[z].push({ noi: l }); else { const c = r[z].at(-1); if (c.noi) c.noi += ' ' + l; else r[z][r[z].length - 1] += ' ' + l; } moi = false;
  }
  return { r, muc: m || cu?.muc || 0 };
}

/* Đọc thân bảng vào sổ S. */
function docThan(b, H, S, tu, tiep) {
  let dau = tiep;
  for (let r = tu; r < b.hang.length; r++) {
    const o = b.hang[r].filter(laO); if (!o.length) continue; const co = o.map(z => ({ z, c: cotCua(H, z) })), trai = co.filter(x => x.c.length && x.c[0].la === 'trai');
    const dt = trai[0]; if (dt && laHangTong(dt.z.s) || dt && dt.c.length > 1 && dt.c.some(c => c.vai === 'bai') && laHangTong(dt.z.s)) {
      const t = boDau(dt.z.s), diem = /diem/.test(t) && !/ti le|ty le|%/.test(t); if (diem) for (const x of co) { const v = docSo(/\d+(?:[.,]\d+)?/.exec(x.z.s)?.[0]); if (!v || x === dt) continue; if (x.c.every(c => c.la === 'o')) S.tongO.push({ c: x.c.map(c => [c.dang, c.muc]), v }); else if (x.c.length === 1 && x.c[0].muc) S.tongMuc.push({ m: x.c[0].muc, v }); } dau = false; S.dung = 1; continue;
    }
    const lay = v => trai.filter(x => x.c.some(c => c.vai === v)).map(x => x.z.s).join(' '), tt = lay('tt'), cd = motDong(lay('cd')), tho = lay('bai'), cat = dau && S.bai && !tt && /^\s*[-–+•]/.test(tho) ? 0 : tho.search(/(^|\n)[-–+•*\s]*(nhận biết|thông hiểu|vận dụng( cao| thấp)?)\s*:/i), bai = motDong(cat < 0 ? tho : tho.slice(0, cat));
    const noi = dau && !tt && S.bai && (!bai || !/^(bài|chủ đề|chương|unit|\d|[IVX]+\.)/i.test(bai) && /^[\p{Ll}–(-]/u.test(bai));
    if (cd) { if (dau && !bai && S.cd && /^[\p{Ll}]/u.test(cd)) S.cd.ten = motDong(S.cd.ten + ' ' + cd); else if (!(S.cd && chuanTen(S.cd.ten) === chuanTen(cd))) { S.cd = { ten: cd, bai: [] }; S.ds.push(S.cd); } }
    if (!S.cd) { S.cd = { ten: '', bai: [] }; S.ds.push(S.cd); }
    if (bai && !noi) { const cu = S.bai; if (!(cu && S.cd.bai.includes(cu) && chuanTen(cu.ten) === chuanTen(bai))) { S.bai = { ten: bai, so_tiet: 0, yc: { 1: [], 2: [], 3: [] }, o: [], cd: S.cd }; S.cd.bai.push(S.bai); S.mucYC = 0; } } else if (bai && noi) S.bai.ten = motDong(S.bai.ten + ' ' + bai);
    if (!S.bai) { if (!cd) continue; S.bai = { ten: cd, so_tiet: 0, yc: { 1: [], 2: [], 3: [] }, o: [], cd: S.cd }; S.cd.bai.push(S.bai); }
    if (cd && !bai && !(dau && noi) && !S.cd.bai.length) { S.bai = { ten: cd, so_tiet: 0, yc: { 1: [], 2: [], 3: [] }, o: [], cd: S.cd }; S.cd.bai.push(S.bai); }
    const tiet = lay('tiet'); if (/^\s*\d+\s*$/.test(tiet)) S.bai.so_tiet = +tiet;
    const mh = [];
    for (const x of co) {
      if (!x.c.length || x.c[0].la === 'trai') continue; const os = x.c.filter(c => c.la === 'o');
      if (os.length) { const c = os[0], k = docO(x.z.s); if (k.rong) continue; if (k.la) { S.la.push(`“${k.la.slice(0, 30)}” ở ${S.bai.ten.slice(0, 50)}`); continue; } if (os.length > 1 && new Set(os.map(z => z.muc)).size > 1) S.la.push(`“${motDong(x.z.s).slice(0, 20)}” nằm giữa nhiều mức ở ${S.bai.ten.slice(0, 50)}`); S.bai.o.push({ d: c.dang, m: c.muc, ...k }); mh.push(c.muc); }
      else if (x.c[0].la === 'tong' && !x.c[0].muc && !x.c[0].dang) { const p = /(\d+(?:[.,]\d+)?)\s*(?:đ|điểm)/i.exec(x.z.s)?.[1], v = docSo(p || /\d+(?:[.,]\d+)?/.exec(x.z.s)?.[0]); if (v) S.tongBai.push({ bai: [S.bai], v, diem: !!p, cot: H.cot.filter(c => c.la === 'tong' && !c.muc && !c.dang).indexOf(x.c[0]), rs: x.z.rs, r, b }); }
    }
    for (const q of S.tongBai) if (q.b === b && q.r < r && r < q.r + q.rs && !q.bai.includes(S.bai)) q.bai.push(S.bai);
    const yc = [lay('yc'), cat < 0 ? '' : tho.slice(cat)].filter(z => z.trim()).join('\n'); if (yc) { const cu = dau && !/^[-–+•*\s]*(nhận biết|thông hiểu|vận dụng(?: cao| thấp)?|biết|hiểu)\s*(\([^)]*\))?\s*(:|\n|$)/i.test(yc) ? { muc: S.mucYC, noi: !/^[-–+•*]/.test(yc.trim()) } : null, k = docYC(yc, cu, mh); S.mucYC = k.muc; for (const m of [1, 2, 3]) for (const y of k.r[m]) if (y.noi) { const a = S.bai.yc[m]; a.length ? a[a.length - 1] += ' ' + y.noi : a.push(y.noi); } else S.bai.yc[m].push(y); }
    dau = false;
  }
}
const soMoi = () => ({ ds: [], cd: null, bai: null, tongO: [], tongMuc: [], tongBai: [], la: [], mucYC: 0 });
const baiCua = S => S.ds.flatMap(c => c.bai), oCua = S => baiCua(S).flatMap(b => b.o);

/* Môn, lớp, kì, năm học, thời gian lấy từ phần chữ quanh bảng. */
const TEN_MON = [['Lịch sử và Địa lí', /lich su (va|&|-) ?dia l[iy]|ls ?(&|va|-) ?dl/], ['Khoa học tự nhiên', /khoa hoc tu nhien|khtn/], ['Công nghệ trồng trọt', /trong trot/], ['Giáo dục kinh tế và pháp luật', /kinh te (va|&) phap luat|gdkt|ktpl/], ['Giáo dục công dân', /giao duc cong dan|gdcd/], ['Ngữ văn', /ngu van/], ['Tiếng Anh', /tieng anh|english/], ['Tin học', /tin hoc/], ['Công nghệ', /cong nghe/], ['Vật lí', /vat l[iy]/], ['Hóa học', /hoa hoc/], ['Sinh học', /sinh hoc/], ['Lịch sử', /lich su/], ['Địa lí', /dia l[iy]/], ['Toán', /\btoan\b/]];
function docThongTin(chu, tep) {
  const tt = {}, lay = (k, f) => { for (const s of chu) if (!(k in tt)) { const v = f(s, boDau(s)); if (v) tt[k] = v; } };
  const mon = t => { let g = null; for (const [n, re] of TEN_MON) { const m = re.exec(t); if (m && (!g || m.index < g.i)) g = { n, i: m.index }; } return g?.n; }, lop = t => { const m = /\b(?:lop|khoi)\s*:?\s*(1[0-2]|[1-9])\b/.exec(t) || /(?:toan|van|anh|hoc|ly|li|su|nghe|dan|luat|trot|khtn|gdcd|nhien)\s*[-–:]?\s*(1[0-2]|[6-9])\b(?!\s*[/.,]\d)/.exec(t); return m?.[1]; };
  lay('mon', (s, t) => s.length < 260 && !/khoa khoa hoc|^to |giao vien/.test(t) && /\bmon\b|ma tran|dac ta/.test(t) && mon(t.replace(/khoa khoa hoc tu nhien/g, ''))); lay('lop', (s, t) => s.length < 260 && lop(t));
  lay('ky', (s, t) => { const m = /\b(giua|cuoi)\s*(?:hoc\s*)?k[iy]\s*(1|2|ii|i)\b/.exec(t) || /\b(giua|cuoi)\s*(?:hk|hoc ki|hoc ky)\s*(1|2|ii|i)?/.exec(t); return m && `${m[1] === 'giua' ? 'Giữa' : 'Cuối'} học kì ${/2|ii/.test(m[2] || '') ? 'II' : 'I'}`; });
  lay('nam_hoc', s => { const m = /(20\d\d)\s*[-–]\s*(20\d\d)/.exec(s); return m && `${m[1]} – ${m[2]}`; }); lay('thoi_gian', s => { const m = /(\d{2,3})\s*phút/i.exec(s); return m && +m[1] >= 15 && +m[1] <= 180 && +m[1]; });
  if (tt.mon === 'Công nghệ' && chu.some(s => s.length < 160 && /trong trot/.test(boDau(s)) && /ma tran|mon|cong nghe/.test(boDau(s)))) tt.mon = 'Công nghệ trồng trọt';
  const t = boDau(tep || '').replace(/_/g, ' '); tt.mon ||= mon(t); tt.lop ||= lop(t); if (!tt.ky && /giua/.test(t)) tt.ky = `Giữa học kì ${/\b(ii|2|hkii|hk2)\b/.test(t) ? 'II' : 'I'}`; return tt;
}
/* Tên phần ghi ở lời chú, ví dụ "Phần I: Đọc; Phần II: Viết". */
function docTenPhan(chu) { const r = {}; for (const s of chu) for (const m of s.matchAll(/Phần\s+(VIII|VII|VI|IV|IX|V|III|II|I)\s*[:.]\s*([^;.\n]{2,60})/gi)) { const d = dangO(m[2].replace(/^.*?(trắc nghiệm\s+)(?=nhiều|đúng|trả)/i, '').replace(/[(=].*$/, '').replace(/^\s*\(/, '')) || dangO(m[2].replace(/[()=]/g, ' ')), k = m[1].toUpperCase(); if (!r[k] || !r[k].ghi && /ghi chú/i.test(s)) r[k] = { d: d === 'TN' ? 'I' : d, ten: /\d/.test(m[2]) || m[2].length > 34 ? '' : m[2].replace(/[()=]/g, '').trim(), ghi: /ghi chú/i.test(s) }; } return r; }

/* Điểm của từng phần ghi bằng lời, ví dụ "Phần III: … gồm 2 câu = 0,5 điểm". */
function docDiemPhan(chu, ph) { const T = {}; let tong = 0; for (const s of chu) { const m = /^[-–+•*\s]*Phần\s+(VIII|VII|VI|IV|IX|V|III|II|I)\b.*?(\d+(?:[.,]\d+)?)\s*(?:điểm|đ)(?![\p{L}])/iu.exec(s), d = m && ph[m[1].toUpperCase()]?.d; if (d && !(d in T)) { T[d] = docSo(m[2]); tong += T[d]; } } return Math.abs(tong - 10) < .01 ? T : {}; }

/* Từ các ô đã đọc lập danh sách câu có mã, mức, dạng, điểm. */
const GIA_TL = [.5, 1, 2, 1.5, .25, 3, .75, 2.5, 1.25, .2, .4, .6, .8, .1, .3, 4, 5];
function lapCau(S, chu, bao) {
  const B = baiCua(S), cau = [], ph = docTenPhan(chu), nMa = oCua(S).filter(o => o.ma).length, demHon = nMa && oCua(S).length - nMa > nMa; if (demHon) oCua(S).forEach(o => { if (o.ma) { o.dem = [{ n: o.ma.length, d: '' }]; delete o.ma; } });
  const coMa = nMa && !demHon, coDem = oCua(S).some(o => o.dem), them = (b, o, dang, so, n, y, diem) => { const q = { b, dang, so, n, y, muc: o.m, diem: diem ?? null }; cau.push(q); return q; };
  if (coDem && !oCua(S).some(o => o.d || o.dem?.some(z => z.d))) S.tongO.forEach(t => { t.c = t.c.map(([, m]) => ['I', m]); });
  const loi = docDiemPhan(chu, ph), da = tongDang(S); for (const d in loi) if (da[d] == null) S.tongO.push({ c: [[d, 0]], v: loi[d] });
  if (coMa && coDem) bao.push('Bảng có chỗ ghi mã câu, có chỗ chỉ ghi số câu. Công cụ chỉ lấy các ô ghi mã câu.');
  if (coMa) {
    for (const b of B) for (const o of b.o) if (o.ma) for (const q of o.ma) { const dDau = { TL: 'TL', 'ĐS': 'II', TLN: 'III' }[q.dau] || '', d = o.d || dDau || (q.so ? ph[q.so]?.d || { I: 'I', II: 'II', III: 'III', IV: 'TL' }[q.so] || 'TL' : 'I'); const e = o.diem ? o.diem / o.ma.length : null; if (d === 'II' && !q.y) for (const z of 'abcd') them(b, o, d, q.so, q.n, z, e && e / 4); else them(b, o, d, q.so, q.n, d === 'II' ? q.y : '', e); }
    const DS = ['I', 'II', 'III', 'TL'], ma = cau.some(q => q.so); if (!ma || cau.some(q => !q.so)) { const co = DS.filter(d => cau.some(q => q.dang === d && !q.so)), dung = new Set(cau.filter(q => q.so).map(q => q.so)); let i = 0; for (const d of co) { while (dung.has(LM[i])) i++; const so = LM[i++], n = [...new Set(cau.filter(q => q.dang === d && !q.so).map(q => q.n))].sort((a, z) => a - z); cau.filter(q => q.dang === d && !q.so).forEach(q => { q.so = so; q.n = n.indexOf(q.n) + 1; }); } }
  } else {
    /* Chỉ có số câu: đánh mã theo thứ tự bài. Câu Đúng – Sai: số ghi trong ô là ý hay là câu thì suy từ tổng điểm. */
    const D = { I: 0, II: 0, III: 0, TL: 0 }; for (const b of B) for (const o of b.o) for (const z of o.dem) D[z.d || o.d || 'I'] += z.n;
    const T = tongDang(S), dv = { I: T.I ? T.I / D.I : .25, III: T.III ? T.III / D.III : 0, II: 0 }; let laCau = false;
    if (D.II) { if (T.II) laCau = T.II / D.II > .6; else { const thu = []; for (const c of [false, true]) for (const t3 of D.III ? (dv.III ? [dv.III] : [.5, .25]) : [0]) { const con = 10 - D.I * dv.I - D.II * (c ? 1 : .25) - D.III * t3; thu.push({ c, sai: D.TL ? (con >= D.TL * .5 - .01 && con <= D.TL * 3 ? Math.abs(con - (T.TL || 3)) * .1 : 9) : Math.abs(con), le: !c && D.II % 4 ? 1 : 0 }); } thu.sort((a, z) => a.sai + a.le - z.sai - z.le); laCau = thu[0].c; } bao.push(laCau ? `Cột Đúng – Sai ghi số câu (${D.II} câu). Công cụ để cả 4 ý của câu ở cùng một mức. Sửa lại mức của từng ý nếu cần.` : `Cột Đúng – Sai ghi số ý (${D.II} ý). Công cụ tự gom 4 ý thành một câu, ưu tiên các ý cùng bài. Xem lại cách gom.`); }
    const co = ['I', 'II', 'III', 'TL'].filter(d => D[d]), so = d => LM[co.indexOf(d)], dem = {}, y = [];
    for (const b of B) for (const o of [...b.o].sort((a, z) => a.m - z.m)) for (const z of o.dem) { const d = z.d || o.d || 'I', e = o.diem ? o.diem / o.dem.reduce((a, q) => a + q.n, 0) : null; for (let i = 0; i < z.n; i++) if (d !== 'II') them(b, o, d, so(d), dem[d] = (dem[d] || 0) + 1, '', e); else if (laCau) { const n = dem.II = (dem.II || 0) + 1; for (const c of 'abcd') them(b, o, d, so(d), n, c, .25); } else y.push(them(b, o, d, so(d), 0, '', null)); }
    if (y.length) { let n = 0; const con = [], dat = g => { n++; g.sort((a, z) => a.muc - z.muc).forEach((q, i) => { q.n = n; q.y = 'abcd'[i]; }); }, gom = (ds, khoa) => { const m = new Map(); ds.forEach(q => { const k = khoa(q); m.get(k)?.push(q) || m.set(k, [q]); }); const le = []; for (const g of m.values()) { while (g.length >= 4) dat(g.splice(0, 4)); le.push(...g); } return le; }; let le = gom(y, q => q.b); le = gom(le, q => q.b.cd); while (le.length) dat(le.splice(0, 4)); const tt = [...new Set(y.map(q => q.n))]; y.forEach(q => { q.n = tt.indexOf(q.n) + 1; }); }
  }
  tinhDiem(S, cau, bao); 
  const phan = LM.filter(s => cau.some(q => q.so === s)).map(s => { const d = cau.find(q => q.so === s).dang, m = new Set(cau.filter(q => q.so === s).map(q => q.dang)); return { so: s, ten: ph[s]?.ten && !(m.size === 1 && dangO(ph[s].ten) === d) ? ph[s].ten : (m.size === 1 ? TD[d] : `Phần ${s}`) }; });
  return { cau, phan };
}
function tongDang(S) { const T = {}; for (const d of ['I', 'II', 'III', 'TL']) { const a = S.tongO.filter(t => t.c.every(([z]) => z === d)), k = a.filter(t => t.c.length > 1); const u = k.length ? k : a; if (u.length) T[d] = lamGon(u.reduce((s, t) => s + t.v, 0)); } return T; }
const lamGon = v => Math.round(v * 1000) / 1000;
function tinhDiem(S, cau, bao) {
  const T = tongDang(S), nhom = d => cau.filter(q => q.dang === d), cong = a => lamGon(a.reduce((s, q) => s + (q.diem || 0), 0));
  /* Cột cuối ghi tỉ lệ hay điểm của từng bài. */
  let L = []; for (const c of new Set(S.tongBai.map(q => q.cot))) { const a = S.tongBai.filter(q => q.cot === c), t = a.reduce((s, q) => s + q.v, 0); if (a.every(q => q.diem) || Math.abs(t - 10) < .06) L = a.map(q => ({ b: q.bai, v: q.v })); else if (Math.abs(t - 100) < 1.1) L = a.map(q => ({ b: q.bai, v: q.v / 10 })); if (L.length) break; }
  for (const d of ['I', 'II', 'III']) { const a = nhom(d).filter(q => q.diem == null); if (!a.length) continue; let v = d === 'III' ? .5 : .25; const n = new Set(nhom(d).map(q => `${q.so}.${q.n}${q.y}`)).size; if (d !== 'II' && T[d]) v = lamGon(T[d] / n); else if (d === 'II' && T.II && Math.abs(T.II / n - .25) > .01 && T.II / n > .05) v = lamGon(T.II / n); a.forEach(q => { q.diem = v; }); }
  const lech = () => L.filter(l => l.b.length === 1).map(l => ({ t: l.b[0].ten, v: l.v, c: cong(cau.filter(q => q.b === l.b[0])) })).filter(l => Math.abs(l.v - l.c) > .06), baoLech = () => { const a = lech(); if (a.length) bao.push(`Điểm ghi ở cột tổng khác với các ô của bài: ${a.slice(0, 3).map(l => `${l.t.slice(0, 60)} ghi ${vnd(l.v)}, các ô cộng được ${vnd(l.c)}`).join('; ')}. Xem lại trong tệp gốc.`); };
  const tl = nhom('TL').filter(q => q.diem == null), it = cong(cau); 
  if (nhom('III').length && !T.III && !T.TL && tl.length === 0 && Math.abs(it - 10) > .01 && Math.abs(it - nhom('III').length * .25 - 10) < .01) nhom('III').forEach(q => { q.diem = .25; });
  if (tl.length) {
    const con = lamGon((T.TL ?? 10 - it) - cong(nhom('TL')) ), khoa = new Map(); for (const q of tl) { const k = B1(q); khoa.get(k)?.push(q) || khoa.set(k, [q]); }
    const G = [...khoa.values()], rang = []; for (const l of L) { const g = G.filter(z => l.b.includes(z[0].b)); if (g.length && g.every(z => l.b.includes(z[0].b))) rang.push({ g, v: lamGon(l.v - cong(cau.filter(q => q.diem != null && l.b.includes(q.b)))) }); }
    const muc = {}; for (const t of S.tongMuc) muc[t.m] = t.v; for (const m of [1, 2, 3]) if (muc[m] != null) { const g = G.filter(z => Math.min(3, z[0].muc) === m); if (g.length) rang.push({ g, v: lamGon(muc[m] - cong(cau.filter(q => q.diem != null && Math.min(3, q.muc) === m))) }); }
    for (const t of S.tongO) if (t.c.every(([d]) => d === 'TL') && t.c.length === 1) { const g = G.filter(z => z[0].muc === t.c[0][1]); if (g.length) rang.push({ g, v: t.v }); }
    if (con > 0) rang.push({ g: G, v: con }); const kq = giaiTL(G, rang.filter(r => r.v > 0));
    if (kq) G.forEach((g, i) => g.forEach(q => { q.diem = kq[i]; })); else { const c = [...new Set(tl.map(q => q.so + q.n))], v = con > 0 ? Math.round(con / c.length * 20) / 20 : 1; for (const k of c) { const a = tl.filter(q => q.so + q.n === k); a.forEach(q => { q.diem = lamGon(v / a.length); }); } }
    if (!kq || !L.length && c1(tl) > 1) bao.push('Bảng không ghi rõ điểm từng câu tự luận nên công cụ chia đều. Sửa điểm ở bảng dưới nếu khác.');
  }
  baoLech();
}
const c1 = a => new Set(a.map(q => q.so + q.n)).size, B1 = q => `${S1(q.b)}|${q.muc}`; let sttBai = 0; const S1 = b => b.stt ||= ++sttBai;
/* Tìm điểm tròn cho các câu tự luận sao cho khớp tổng của bài, của mức, của cả phần. */
function giaiTL(G, R) {
  if (!R.length) return null; const cho = R.map(r => ({ i: r.g.map(g => G.indexOf(g)), v: r.v })), n = G.length, x = Array(n).fill(null); let tot = null, diem = 1e9, buoc = 0;
  const thuTu = [...G.keys()].sort((a, z) => Math.min(...cho.filter(c => c.i.includes(a)).map(c => c.i.length)) - Math.min(...cho.filter(c => c.i.includes(z)).map(c => c.i.length)));
  const di = (k, phi) => { if (++buoc > 200000 || phi >= diem) return; if (k === n) { diem = phi; tot = [...x]; return; } const i = thuTu[k]; for (let j = 0; j < GIA_TL.length; j++) { x[i] = GIA_TL[j]; let ok = true; for (const c of cho) if (c.i.includes(i)) { let s = 0, thieu = 0; for (const z of c.i) x[z] == null ? thieu++ : s += x[z] * G[z].length; if (thieu ? s > c.v - .09 * thieu : Math.abs(s - c.v) > .011) { ok = false; break; } } if (ok) { let p = [0, 0, .3, 1, 1, 1.2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4][j]; for (let z = 0; z < k; z++) { const a = thuTu[z]; if (G[a][0].muc === G[i][0].muc) p += x[a] === x[i] ? 0 : .4; else if ((G[a][0].muc - G[i][0].muc) * (x[a] - x[i]) < 0) p += .6; } di(k + 1, phi + p); } x[i] = null; } };
  di(0, 0); return tot;
}
/* Ghép yêu cầu cần đạt của bản đặc tả vào đúng bài của ma trận. */
function ghepYC(M, Y) {
  const a = baiCua(M), b = baiCua(Y), tu = s => new Set(chuanTen(s).split(' ').filter(w => w.length > 1)), giong = (p, q) => { const A = tu(p), B = tu(q); let n = 0; A.forEach(w => B.has(w) && n++); return n / Math.max(1, Math.min(A.size, B.size)); }, da = new Set(); let thieu = 0;
  a.forEach((v, i) => { let k = b.find(z => chuanTen(z.ten) === chuanTen(v.ten) && !da.has(z)); if (!k) { const d = b.filter(z => !da.has(z)).map(z => ({ z, s: giong(z.ten, v.ten) })).sort((p, q) => q.s - p.s)[0]; if (d?.s >= .6) k = d.z; else if (a.length === b.length && !da.has(b[i])) k = b[i]; } if (k) { da.add(k); for (const m of [1, 2, 3]) if (!v.yc[m].length) v.yc[m] = k.yc[m]; if (!v.so_tiet) v.so_tiet = k.so_tiet; } else thieu++; });
  return thieu;
}
const demMuc = S => { const r = {}; for (const b of baiCua(S)) for (const o of b.o) for (const z of o.ma ? o.ma.map(() => ({ n: 1 })) : o.dem) { const k = `${z.d || o.d}|${Math.min(3, o.m)}`; r[k] = (r[k] || 0) + z.n; } return r; };
/* Tên bài bị ngắt đôi ở chỗ sang trang: nối lại khi bảng kia có tên đầy đủ. */
function noiTen(A, B) {
  const co = baiCua(B).map(b => chuanTen(b.ten)); for (const c of A.ds) for (let i = c.bai.length - 1; i > 0; i--) { const q = c.bai[i], p = c.bai[i - 1], g = chuanTen(p.ten + ' ' + q.ten); if (!co.includes(chuanTen(q.ten)) && !co.includes(chuanTen(p.ten)) && co.some(t => t === g || t.replace(/ /g, '') === g.replace(/ /g, ''))) { p.ten += ' ' + q.ten; p.o.push(...q.o); for (const m of [1, 2, 3]) p.yc[m].push(...q.yc[m]); A.tongBai.forEach(t => { t.bai = t.bai.map(z => z === q ? p : z); }); c.bai.splice(i, 1); } }
}
/* Đọc cả tệp. Trả về các ma trận tìm được: [{mt, bao:[…], ten}]. */
function docMaTran(khoi, tep = '') {
  const nhom = []; let truoc = null, chu = [], dauTrang = null;
  for (const k of khoi) {
    if (k.loai === 'chu') { chu.push(k.s); continue; }
    const H = docTieuDe(k);
    if (H) { const cu = truoc && truoc.H.dacTa === H.dacTa && !truoc.S.dung && truoc.H.cot.filter(c => c.la === 'o').length === H.cot.filter(c => c.la === 'o').length && chu.join(' ').length < 160 ? truoc : null; const S = cu ? cu.S : soMoi(); docThan(k, H, S, H.het + 1, !!cu); if (cu) cu.H = H; else { truoc = { H, S, chu, sau: [] }; nhom.push(truoc); } if (nhom.length > 1 && !cu) nhom.at(-2).sau = chu; chu = []; }
    else if (truoc && k.trang && chu.join(' ').length < 160 && Math.abs(k.hang.flat()[0].x0 - truoc.H.x0) < 8 && Math.abs(Math.max(...k.hang.flat().map(o => o.x1)) - truoc.H.x1) < 8) { docThan(k, truoc.H, truoc.S, 0, true); }
  }
  if (nhom.length) nhom.at(-1).sau = chu; const chuHet = khoi.filter(k => k.loai === 'chu').map(k => k.s).concat(khoi.filter(k => k.loai === 'bang' && k.hang.length <= 3).flatMap(k => k.hang.flat().flatMap(o => o.s.split('\n'))));
  const ung = []; for (const g of nhom) { const n = oCua(g.S).length; if (g.H.dacTa) { const c = ung.at(-1); if (c && !c.Y) { c.Y = g; continue; } if (c && !n) continue; } if (n) ung.push(g.H.dacTa ? { M: null, Y: g } : { M: g }); }
  const kq = [];
  for (const u of ung) {
    if (u.M && u.Y) { noiTen(u.Y.S, u.M.S); noiTen(u.M.S, u.Y.S); } const bao = [], coMa = g => g && oCua(g.S).some(o => o.ma), nO = g => g ? oCua(g.S).length : 0; let C = u.M || u.Y; if (u.M && u.Y && nO(u.Y) && (coMa(u.Y) && !coMa(u.M) || nO(u.M) < 3)) C = u.Y; if (nO(C) < 3) continue;
    if (u.M && u.Y && nO(u.Y) && coMa(u.M) === coMa(u.Y) && ['M', 'Y'].every(z => oCua(u[z].S).every(o => o.d || o.dem?.every(q => q.d)))) { const a = demMuc(u.M.S), b = demMuc(u.Y.S), k = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(z => (a[z] || 0) !== (b[z] || 0)).map(z => { const [d, m] = z.split('|'); return `${d ? TD[d] : 'Câu'} mức ${TEN3[KEY_MUC[m]]}: ma trận ${a[z] || 0}, đặc tả ${b[z] || 0}`; }); if (k.length) bao.push(`Ma trận và bản đặc tả trong tệp ghi khác nhau. ${k.slice(0, 4).join('; ')}. Công cụ lấy theo ${C === u.M ? 'ma trận' : 'bản đặc tả'}.`); }
    if (C !== u.Y && u.Y) { const t = ghepYC(C.S, u.Y.S); if (t) bao.push(`${t} bài không tìm thấy yêu cầu cần đạt ở bản đặc tả.`); } else if (!u.Y && !baiCua(C.S).some(b => [1, 2, 3].some(m => b.yc[m].length))) bao.push('Tệp không có bản đặc tả đọc được nên khung đề chưa có yêu cầu cần đạt.');
    const gan = [...(u.M?.chu || u.Y.chu)].reverse(), het = [...(u.M?.chu || []), ...(u.M?.sau || []), ...(u.Y?.chu || []), ...(u.Y?.sau || [])], tt = docThongTin([...gan, ...het, ...(ung.length > 1 ? [] : chuHet)], tep), { cau, phan } = lapCau(C.S, het.length ? het : chuHet, bao);
    if (C.S.la.length) bao.push(`Có ${C.S.la.length} ô công cụ không hiểu nên bỏ qua: ${C.S.la.slice(0, 4).join('; ')}.`);
    const mt = { mon: tt.mon || '', lop: tt.lop || '', ky: tt.ky || 'Cuối học kì I', nam_hoc: tt.nam_hoc || '', thoi_gian: tt.thoi_gian || 0, phan_de: phan, chu_de: C.S.ds.filter(c => c.bai.length).map(c => ({ ten: c.ten, don_vi: c.bai.map(b => ({ ten: b.ten, so_tiet: b.so_tiet, yccd: { NB: b.yc[1], TH: b.yc[2], VD: b.yc[3] }, cau: cau.filter(q => q.b === b).map(q => ({ in: `${q.so}.${q.n}${q.y}`, muc: q.muc, dang: q.dang, diem: q.diem })) })) })) };
    kq.push({ mt, bao, maSan: coMa(C) });
  }
  return kq;
}
if (typeof module !== 'undefined') module.exports = { docMaTran, docO, dangO, mucO };
