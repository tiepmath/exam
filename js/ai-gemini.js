/* Soạn câu hỏi bằng Gemini: gọi thẳng từ trình duyệt bằng key của người dùng, đọc kết quả, đổi thành câu của đề hoặc câu của ngân hàng.
   Không ghi key vào tệp này. Key do từng người nhập, chỉ lưu trong trình duyệt của người đó. */
'use strict';
const GEMINI = 'https://generativelanguage.googleapis.com/v1beta/', KHOA_KEY = 'gemini-key-v1';
const layKey = () => { for (const k of ['sessionStorage', 'localStorage']) try { const v = globalThis[k].getItem(KHOA_KEY); if (v) return v; } catch {} return layKey.tam || ''; };
function ghiKey(v, nho) { layKey.tam = v; for (const k of ['sessionStorage', 'localStorage']) try { globalThis[k].removeItem(KHOA_KEY); } catch {} if (v) try { globalThis[nho ? 'localStorage' : 'sessionStorage'].setItem(KHOA_KEY, v); } catch {} }
class LoiAI extends Error { constructor(t, ma) { super(t); this.ma = ma; } }
async function goiGemini(duong, than, key, tin) {
  let r; try { r = await fetch(GEMINI + duong, { method: than ? 'POST' : 'GET', headers: { 'x-goog-api-key': key, ...(than ? { 'Content-Type': 'application/json' } : {}) }, body: than && JSON.stringify(than), signal: tin }); }
  catch (e) { if (e.name === 'AbortError') throw new LoiAI('Đã dừng.', 'dung'); throw new LoiAI(globalThis.claude?.use ? 'Bản mở trong Claude không gọi được Gemini. Dùng bản trên GitHub Pages hoặc mở tệp index.html trên máy.' : 'Không kết nối được tới Gemini. Kiểm tra mạng rồi thử lại.', 'mang'); }
  if (r.ok) return r.json();
  let m = '', ly = ''; try { const e = (await r.json()).error; m = e?.message || ''; ly = JSON.stringify(e?.details || ''); } catch {}
  if (/API_KEY_INVALID|API key not valid|API key expired/i.test(m + ly) || r.status === 401) throw new LoiAI('Key không đúng hoặc đã hết hạn. Vào Google AI Studio lấy key khác.', 'key');
  if (r.status === 403) throw new LoiAI('Key này chưa được phép dùng Gemini. Vào Google AI Studio tạo key mới, hoặc bật giới hạn "chỉ dùng cho Gemini API" cho key.', 'key');
  if (r.status === 429) throw new LoiAI('Đã hết lượt dùng của key với mô hình này. Chờ một lúc, hoặc chọn mô hình khác.', 'luot');
  if (r.status === 404) throw new LoiAI('Mô hình này không còn dùng được. Chọn mô hình khác.', 'mohinh');
  if (r.status >= 500) throw new LoiAI('Gemini đang quá tải. Thử lại sau ít phút.', 'tai');
  throw new LoiAI(`Gemini báo lỗi ${r.status}. ${m}`.slice(0, 300), 'khac');
}
/* Hỏi Google xem key này dùng được mô hình nào, xếp bản Flash mới nhất lên đầu. Nhờ vậy khi Google đổi mô hình thì không phải sửa trang. */
async function dsMoHinh(key, tin) {
  let ds = [], trang = ''; do { const r = await goiGemini(`models?pageSize=200${trang && '&pageToken=' + encodeURIComponent(trang)}`, null, key, tin); ds.push(...(r.models || [])); trang = r.nextPageToken || ''; } while (trang);
  const v = m => parseFloat(/gemini-(\d+(?:\.\d+)?)/.exec(m)?.[1] || 0), hang = m => (/flash/.test(m) ? /lite/.test(m) ? 1 : 0 : 2) + (/preview|exp/.test(m) ? .5 : 0);
  return ds.filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => ({ ma: m.name.replace(/^models\//, ''), ten: m.displayName || m.name })).filter(m => /^gemini-\d/.test(m.ma) && !/image|tts|live|audio|embed|robot|computer|transcri|omni|veo|-\d{3}$/.test(m.ma)).sort((a, b) => hang(a.ma) - hang(b.ma) || v(b.ma) - v(a.ma));
}
/* Câu lệnh: dùng lại câu lệnh soạn đề, thêm số câu đề xuất, văn bản đọc và yêu cầu riêng của thầy cô. */
function lenhAI(D, ds, n, them, nhom) {
  const K = khungDe(D.mt).cau.filter(x => ds.includes(x.ma)), cu = [...new Set([...K.map(x => D.ch[x.ma]?.de).filter(Boolean), ...K.flatMap(x => timCau(D, x).filter(z => z.h === 0).map(z => z.q.c.de))])].slice(0, 12), nghe = nhom && /^(Nghe|Listen)/i.test(nhom.bai);
  const r = [];
  if (nhom) r.push(`BÀI ĐỌC, VĂN BẢN\n- Các mã câu trên dùng chung một ${nghe ? 'bài nghe' : 'văn bản'}. Trước dòng "Câu hỏi:" của mã ${ds[0]}, viết một dòng "Văn bản:" rồi viết ${nghe ? 'phần in trên đề cho học sinh (lời dặn, bảng ghi chép có chỗ trống)' : 'toàn bộ văn bản'}${nghe ? '. Tiếp theo viết dòng "Lời bài nghe:" rồi viết toàn bộ lời đọc của bài nghe' : ''}.\n- Văn bản tự viết mới, đúng yêu cầu "${nhom.bai.split('\n')[0]}". Không chép và không gán cho tác giả có thật. Dòng tên bài đặt giữa hai cặp dấu sao.\n- Nếu là bài điền vào chỗ trống: trong văn bản ghi chỗ trống đúng dạng (1) ______ , đánh số theo thứ tự ${K.map(x => x.so).join(', ')}; câu hỏi của từng mã chỉ ghi số đó, ví dụ (${K[0].so}).`);
  else if (n > 1) r.push(`SỐ CÂU\n- Với mỗi mã câu, soạn ${n} câu khác hẳn nhau về tình huống và số liệu. Mỗi câu bắt đầu bằng dòng ### và mã câu, viết đủ câu này rồi mới sang câu khác.`);
  if (!nhom) { const co = khungDe(D.mt).cau.filter(x => D.ch[x.ma]?.nl); for (const x of co) if (K.some(z => z.y[0].bai === x.y[0].bai)) r.push(`VĂN BẢN CÁC CÂU HỎI PHẢI DỰA VÀO\n${D.ch[x.ma].nl}`); }
  if (cu.length && !nhom) r.push(`KHÔNG LẶP LẠI CÁC CÂU ĐÃ CÓ\n${cu.map(c => '- ' + c.replace(/\s+/g, ' ').slice(0, 160)).join('\n')}`);
  r.push('CHỈ TRẢ LỜI BẰNG CÁC CÂU HỎI ĐÚNG MẪU, không mở đầu, không nhận xét. Không dùng bảng, không cần hình vẽ.');
  if (them.trim()) r.push(`YÊU CẦU RIÊNG CỦA GIÁO VIÊN\n${them.trim()}`);
  return `${lenhSoan(D, ds).replace('Mỗi mã câu viết đúng một câu, đúng dạng', n > 1 && !nhom ? 'Câu nào cũng đúng dạng' : 'Mỗi mã câu viết đúng một câu, đúng dạng')}\n\n${r.join('\n\n')}`;
}
async function soanAI(D, { key, mh, ds, n = 3, them = '', nhom, tin }) {
  const r = await goiGemini(`models/${encodeURIComponent(mh)}:generateContent`, { contents: [{ role: 'user', parts: [{ text: lenhAI(D, ds, n, them, nhom) }] }] }, key, tin);
  const c = r.candidates?.[0], t = (c?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('');
  if (!t.trim()) throw new LoiAI(r.promptFeedback?.blockReason || c?.finishReason === 'SAFETY' ? 'Gemini từ chối yêu cầu này. Sửa lại yêu cầu riêng rồi thử lại.' : 'Gemini không trả về nội dung. Thử lại lần nữa.', 'rong');
  const kq = docAI(D, t, ds, nhom); if (!kq.length) throw new LoiAI('Gemini trả lời sai mẫu nên không đọc được câu nào. Thử lại lần nữa.', 'mau'); return kq;
}
/* Trả về [{ma, c}] hoặc, với bài đọc, một phần tử {bo} gồm văn bản và các câu. */
function docAI(D, t, ds, nhom) {
  if (nhom) {
    const { kq } = docKetQua(D, t), c0 = kq[ds[0]]; if (!c0?.nl) return []; const cau = nhom.cau.filter(x => kq[x.ma] && xong(kq[x.ma], x.d)).map(x => ({ ...thanhCau(x, kq[x.ma]), bo: 1 })); if (!cau.length) return [];
    cau.forEach(q => { delete q.c.nl; delete q.c.kb; });
    return [{ bo: { id: 'r' + Date.now(), rieng: 1, bai: nhom.bai, cd: nhom.cau[0].y[0].cd, ten: `${(/\*\*([^*]+)\*\*/.exec(c0.nl)?.[1] || c0.nl.replace(/\s+/g, ' ').slice(0, 40)).trim()} (AI)`, nl: c0.nl.trim(), kb: (c0.kb || '').trim(), cau } }];
  }
  const m = t.split(/^(?=\s*#{1,4}\s*(?:Câu\s+)?(?:[IVX]+\.\d+|TL\.?\d+))/m), r = [], da = new Set();
  for (const k of m) { const { kq } = docKetQua(D, k); for (const ma in kq) if (ds.includes(ma)) { const x = khungDe(D.mt).cau.find(z => z.ma === ma), c = kq[ma], kh = ma + c.de + (c.pa || []).join() + (c.y || []).map(y => y.t).join(); if (!xong(c, x.d) || x.d === 'TL' && !c.hdc.some(h => h.t.trim()) || da.has(kh)) continue; da.add(kh); if (x.d === 'TL') c.hdc = raCau(thanhCau(x, c), x).hdc; r.push({ ma, c }); } }
  return r;
}
/* Đổi một câu của đề thành câu của ngân hàng. */
let sttAI = 0;
function thanhCau(x, c0) {
  const c = structuredClone(c0); if (x.d === 'TL') { c.buoc = c.hdc.map(h => h.t).filter(t => t.trim()); delete c.hdc; } ['nh', 'sua', 'bo', 'dien', 'anh'].forEach(z => { if (z !== 'anh') delete c[z]; });
  return { id: `r${Date.now()}-${++sttAI}`, d: x.d, bai: x.y[0].bai, cd: x.y[0].cd, muc: x.d === 'II' ? x.y.map(y => mucGop(y.muc)) : [mucGop(x.y[0].muc)], c, rieng: 1 };
}
/* Ghi câu của tôi thành dòng đúng mẫu trong js/ngan-hang, để dán lên GitHub cho cả tổ dùng. */
function dongNganHang(khoa, ds) {
  const B = Object.entries(bangBai(khoa)), so = b => B.find(([, v]) => gonBai(v.ten) === gonBai(b))?.[0] ?? b.replace(/[~\n]/g, ' '), s = t => String(t ?? '').replace(/~/g, '∼').replace(/\r?\n/g, '\\n').trim();
  const d = (q, bai) => { const c = q.c, k = { I: 'N', II: 'D', III: 'S', TL: 'T' }[q.d] + (q.d === 'II' ? '' : q.muc[0]), o = [k, s(c.de)]; if (q.d === 'I') o.push(s(c.pa[c.da]), ...c.pa.filter((_, i) => i !== c.da).map(s), s(c.gi)); if (q.d === 'II') o.push(...c.y.map((y, i) => `${q.muc[i]}${y.d ? '+' : '-'}${s(y.t)}`), s(c.gi)); if (q.d === 'III') o.push(s(c.da), s(c.gi)); if (q.d === 'TL') o.push(c.buoc.map(s).join('//')); return (bai == null ? '' : bai + '~') + o.join('~'); };
  return ds.filter(q => !q.cau).map(q => d(q, so(q.bai))).concat(ds.filter(q => q.cau).flatMap(b => [`B~${so(b.bai)}~${s(b.ten)}~${s(b.nl)}${b.kb ? '~' + s(b.kb) : ''}`, ...b.cau.map(q => d(q))])).join('\n');
}
/* Nhờ Gemini đọc tệp ma trận khi công cụ tự đọc không được, ví dụ bản quét. PDF gửi nguyên tệp, Word gửi phần chữ và bảng. */
const LENH_DOC_MT = `Đọc ma trận và bản đặc tả đề kiểm tra trong tài liệu này rồi chép lại thành danh sách câu hỏi. Chỉ chép những gì có trong tài liệu, không tự thêm, không sửa.
Dòng đầu: # môn | lớp | kì kiểm tra | năm học | số phút làm bài
Tiếp theo, mỗi phần của đề một dòng: ## số La Mã | tên phần | dạng câu (chỉ dùng một trong bốn chữ: NLC là nhiều lựa chọn, DS là đúng sai, TLN là trả lời ngắn, TL là tự luận)
Sau đó mỗi câu một dòng: mã câu | mức độ | tên bài | yêu cầu cần đạt | điểm | tên chương, chủ đề
- Mã câu gồm số La Mã của phần, dấu chấm, số thứ tự câu trong phần, ví dụ I.1. Câu đúng sai ghi từng ý a, b, c, d trên từng dòng, ví dụ II.1a.
- Mức độ là một trong bốn chữ: Biết, Hiểu, Vận dụng, Vận dụng cao.
- Yêu cầu cần đạt lấy đúng mức độ của câu trong bản đặc tả; tài liệu không có thì để trống.
- Điểm là điểm của câu, hoặc của ý với câu đúng sai.
- Nếu tài liệu chỉ ghi số câu, tự đánh số thứ tự theo thứ tự các bài.
- Nếu tài liệu có nhiều ma trận, chỉ đọc ma trận đầu tiên.
Không viết gì ngoài các dòng trên.`;
async function docMaTranAI({ key, mh, f, khoi, tin }) {
  let phan; if (khoi) phan = { text: khoi.map(k => k.loai === 'chu' ? k.s : k.hang.map(h => h.map(o => o.s.replace(/\s+/g, ' ')).join(' | ')).join('\n')).join('\n').slice(0, 200000) };
  else { if (f.size > 18e6) throw new LoiAI('Tệp lớn hơn 18 MB, Gemini không nhận. Chọn bản nhỏ hơn hoặc chỉ in riêng trang ma trận.', 'to'); const b = await new Promise((ok, h) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = h; r.readAsDataURL(f); }); phan = { inline_data: { mime_type: 'application/pdf', data: b } }; }
  const r = await goiGemini(`models/${encodeURIComponent(mh)}:generateContent`, { contents: [{ role: 'user', parts: [phan, { text: LENH_DOC_MT }] }] }, key, tin), t = (r.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join(''), mt = dongMaTran(t);
  if (!mt) throw new LoiAI('Gemini chưa đọc được ma trận trong tệp này. Thử lại, hoặc dán danh sách câu.', 'mau'); return mt;
}
function dongMaTran(t) {
  const mt = { mon: '', lop: '', ky: 'Cuối học kì I', nam_hoc: '', thoi_gian: 0, phan_de: [], chu_de: [] }, dang = {}, DG = { NLC: 'I', DS: 'II', 'ĐS': 'II', TLN: 'III', TL: 'TL' }; let n = 0, cu = null;
  for (const l of t.split('\n').map(x => x.trim().replace(/^[-*]\s+/, '')).filter(Boolean)) {
    const o = l.replace(/^#+\s*/, '').split('|').map(x => x.trim());
    if (/^##/.test(l)) { const so = o[0].toUpperCase(), d = DG[(o[2] || '').toUpperCase()] || dangO(o[1] || ''); if (/^[IVX]+$/.test(so) && d) { dang[so] = d === 'TN' ? 'I' : d; mt.phan_de.push({ so, ten: o[1] && !dangO(o[1].replace(/^trắc nghiệm\s+/i, '')) ? o[1] : TD[dang[so]] }); } continue; }
    if (/^#/.test(l)) { if (o.length > 3) { const k = docThongTin([`môn ${o[0]} lớp ${o[1]}`, o[2], o[3]], ''); Object.assign(mt, { mon: k.mon || o[0], lop: /\d+/.exec(o[1])?.[0] || '', ky: k.ky || mt.ky, nam_hoc: k.nam_hoc || '', thoi_gian: parseInt(o[4], 10) || 0 }); } continue; }
    const k = /^([IVX]+)\s*\.\s*(\d+)\s*([a-d]?)$/i.exec(o[0] || ''), m = mucO(o[1] || ''); if (!k || !m || o.length < 3) continue;
    const so = k[1].toUpperCase(), d = dang[so] || { I: 'I', II: 'II', III: 'III' }[so] || 'TL', bai = o[2], cd = o[5] || cu?.cd || ''; let c = mt.chu_de.find(z => z.ten === cd); if (!c) mt.chu_de.push(c = { ten: cd, don_vi: [] });
    let v = c.don_vi.find(z => z.ten === bai); if (!v) c.don_vi.push(v = { ten: bai, so_tiet: 0, yccd: { NB: [], TH: [], VD: [] }, cau: [] }); cu = { cd };
    const y = v.yccd[KEY_MUC[m]]; if (o[3] && !y.includes(o[3])) y.push(o[3]); v.cau.push({ in: `${so}.${k[2]}${d === 'II' ? k[3].toLowerCase() : ''}`, muc: m, dang: d, diem: docSo(o[4]) || { I: .25, II: .25, III: .5, TL: 1 }[d] }); n++;
  }
  if (n < 3) return null; const co = [...new Set(mt.chu_de.flatMap(c => c.don_vi.flatMap(v => v.cau.map(q => q.in.split('.')[0]))))]; mt.phan_de = LM.filter(s => co.includes(s)).map(s => mt.phan_de.find(p => p.so === s) || { so: s, ten: TD[dang[s] || { I: 'I', II: 'II', III: 'III' }[s] || 'TL'] }); return mt;
}
if (typeof module !== 'undefined') module.exports = { docAI, lenhAI, thanhCau, dongNganHang };
