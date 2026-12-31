/* Giao diện công cụ ra đề: năm bước bên trái, đề in ra bên phải. */
'use strict';
{
const $ = id => document.getElementById(id), E = thoatX, KHOA = 'ra-de-kiem-tra-v1', TEN_BUOC = ['Khung đề', 'Viết câu hỏi', 'Trộn mã đề', 'Hướng dẫn chấm', 'Đối chiếu'];
let D, buoc = 1, mo = null, the = 'de', maXem = '', loc = false, lichSu = [], tai = null;
const deMau = () => { const d = deTuMaTran(structuredClone(DE_MAU.mt)); d.ch = structuredClone(DE_MAU.ch); d.mau = 1; return d; };
const luuMay = () => { try { localStorage.setItem(KHOA, JSON.stringify(D)); } catch {} };
const bao = t => { $('bao').textContent = t; $('bao').classList.add('hien'); clearTimeout(bao.t); bao.t = setTimeout(() => $('bao').classList.remove('hien'), 4200); };
const KI = ['Giữa học kì I', 'Cuối học kì I', 'Giữa học kì II', 'Cuối học kì II'], KHO = 'ra-de-cac-mon-v1', MAU = 'ra-de-mau-truong-v1', RIENG = 'ngan-hang-rieng-v1';
const doc = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) ?? v; } catch { return v; } }, cat = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
let mauTruong = doc(MAU, null); if (mauTruong && mauTruong.vm !== KIEU_DE.vm) mauTruong = null; let nhRieng = doc(RIENG, {}), moNH = null; const khoaMon = () => `${D.mt.mon}|${D.mt.lop}`, rieng = () => nhRieng[khoaMon()] || [];
const nho = () => { lichSu.push(JSON.stringify(D)); if (lichSu.length > 60) lichSu.shift(); };
const K = () => khungDe(D.mt);
/* Đổi có vẽ lại toàn bộ */
function doi(f, noi) { nho(); f(); luuMay(); ve(); if (noi) bao(noi); }
/* Đang gõ: ghi một lần vào lịch sử cho mỗi ô, chỉ vẽ lại bản xem trước */
let oGo = ''; function go(khoa, f) { if (oGo !== khoa) { nho(); oGo = khoa; } f(); clearTimeout(go.t); go.t = setTimeout(() => { luuMay(); veGiay(); veDau(); const c = document.querySelector(`[data-tt="${mo}"]`), x = K().cau.find(z => z.ma === mo); if (c && x) { const o = xong(D.ch[mo], x.d); c.className = 'tr ' + (o ? 'ok' : 'chua'); c.textContent = o ? 'Đã viết' : 'Chưa xong'; } $('lui').disabled = !lichSu.length; }, 220); }

function ve() { oGo = ''; veDau(); veBuoc(); veGiay(); $('lui').disabled = !lichSu.length; }
function veDau() {
  const mon = l => Object.keys(MA_TRAN_SAN).filter(k => k.endsWith('|' + l)).map(k => k.split('|')[0]), lop = String(D.mt.lop), o = (a, c) => [...new Set([...a, c])].map(x => `<option${x === c ? ' selected' : ''}>${E(x)}</option>`).join('');
  if (!$('ten').contains(document.activeElement) || document.activeElement.tagName !== 'INPUT') $('ten').innerHTML = `Đề <select data-de="ky" aria-label="Kì kiểm tra">${o(KI, D.tt.ky)}</select> môn <select data-de="mon" aria-label="Môn">${o(mon(lop), D.mt.mon)}</select> lớp <span class="lop">${[6, 10].map(l => `<button data-lop="${l}" aria-pressed="${lop === String(l)}">${l}</button>`).join('')}${['6', '10'].includes(lop) ? '' : `<button aria-pressed="true">${E(lop)}</button>`}</span>, <input type="text" inputmode="numeric" data-tt-de="tg" value="${E(D.tt.tg)}" aria-label="Thời gian làm bài, phút"> phút`;
  const k = K(), tl = k.cau.filter(x => x.d === 'TL'), on = [cg(k.cau, x => x.diem) === 10, k.cau.every(x => xong(D.ch[x.ma], x.d)), D.tron.so > 1, tl.every(x => diemHDC(D.ch[x.ma]) === x.diem && D.ch[x.ma].hdc.every(h => h.t.trim())), k.cau.every(x => (D.soat[x.ma] || []).filter(Boolean).length === 3)];
  $('buoc').innerHTML = TEN_BUOC.map((t, i) => `<button data-buoc="${i + 1}"${buoc === i + 1 ? ' aria-current="step"' : ''} class="${on[i] ? 'on' : ''}"><b>${i + 1}</b><span>${t}</span></button>`).join('');
}
const mucTen = x => { const a = [...new Set(x.y.map(y => MUC[y.muc]))]; return a.length > 1 ? `<span class="muc m2">${x.y.length} ý</span>` : `<span class="muc m${x.y[0].muc}">${a[0]}</span>`; };

function veBuoc() { $('lam').innerHTML = [b1, b2, b3, b4, b5][buoc - 1](); veCan(); }
/* Dòng tình trạng ở đầu cột trái: đề đã xong chưa, còn chỗ nào phải sửa. */
function veCan() {
  const k = K(), thieu = k.cau.filter(x => !xong(D.ch[x.ma], x.d)), l = kiemDe(D).filter(x => !/chưa viết xong/.test(x.t)), nang = l.filter(x => x.nang), c = $('can'), n = demNganHang(D.mt.mon, D.mt.lop).n;
  c.hidden = buoc === 5; c.className = 'can' + (nang.length ? ' lech' : thieu.length || l.length ? ' nhac' : '');
  c.innerHTML = `<p class="ket">${thieu.length === k.cau.length ? 'Khung đề đã có, chưa có câu hỏi' : thieu.length ? `Còn ${thieu.length} câu chưa có nội dung` : nang.length ? `${nang.length} chỗ cần sửa trước khi in` : l.length ? `Đề đủ câu, đủ điểm, còn ${l.length} chỗ nên xem lại` : 'Đề đã khớp với ma trận, đủ 10 điểm'}</p>
  ${thieu.length ? `<p>${n ? `Ngân hàng có ${n} câu môn ${E(D.mt.mon)} ${E(D.mt.lop)}. Công cụ lấy câu đúng bài, đúng mức độ của từng ô.` : 'Môn này chưa có trong ngân hàng. Thầy cô viết câu hoặc nhờ AI soạn nháp.'}</p><div class="dm">${n ? `<button class="nut chinh" data-lam="lay">Lấy câu từ ngân hàng</button>` : ''}<button class="nut ai" data-lam="ai">Soạn câu hỏi bằng AI</button></div>` : ''}
  ${nang.length || !thieu.length && l.length ? `<ul>${(nang.length ? nang : l).slice(0, 3).map(x => `<li><span>${E(x.t)}</span><button class="nut" data-toi="${x.ma}" data-tb="${x.buoc}">Xem</button></li>`).join('')}${(nang.length ? nang : l).length > 3 ? '<li><button class="nut" data-buoc="5">Xem tất cả</button></li>' : ''}</ul>` : ''}`;
}
function b1() {
  const k = K(), t = D.tt, dem = (p, m) => p.cau.reduce((s, x) => s + x.y.filter(y => KEY_MUC[y.muc] === m).length, 0), dm = m => cg(k.cau.flatMap(x => x.y).filter(y => KEY_MUC[y.muc] === m), y => y.diem), o = (kh, ten, r) => `<label class="${r || ''}">${ten}<input data-tt-de="${kh}" value="${E(t[kh])}"></label>`;
  return `<div class="dm"><h2>${D.san ? 'Khung đề theo ma trận gợi ý' : 'Khung đề lấy từ ma trận'}</h2><button class="nut" data-lam="moMT">Mở ma trận của tổ</button></div>
  ${D.san ? '<p class="phu">Ma trận gợi ý lấy từ công cụ lập ma trận, cuối học kì I. Tổ đã có ma trận riêng thì mở ma trận đó, đề sẽ theo đúng ma trận của tổ.</p>' : ''}
  <div class="cuon"><table class="bang"><tr><th>Phần</th><th>Dạng câu</th><th class="s">Số câu</th><th class="s">Biết</th><th class="s">Hiểu</th><th class="s">Vận dụng</th><th class="s">Điểm</th></tr>${k.phan.map(p => `<tr><td><b>${p.so}</b></td><td>${E(p.ten)}</td><td class="s">${p.cau.length}${p.cau[0].d === 'II' ? ` (${cg(p.cau, x => x.y.length)} ý)` : ''}</td>${['NB', 'TH', 'VD'].map(m => `<td class="s">${dem(p, m) || ''}</td>`).join('')}<td class="s"><b>${vnd(cg(p.cau, x => x.diem))}</b></td></tr>`).join('')}<tr class="cg"><td></td><td>Cộng</td><td class="s">${k.cau.length} câu</td>${['NB', 'TH', 'VD'].map(m => `<td class="s">${vnd(dm(m))} điểm</td>`).join('')}<td class="s">${vnd(cg(k.cau, x => x.diem))}</td></tr></table></div>
  <div class="dm" id="mucDau"><h2>Tên trường, kì thi, tiêu đề</h2><button class="nut" data-lam="luuMau">Dùng làm mẫu của trường</button></div>
  <div class="tt">${o('so', 'Dòng trên: trường, hoặc cơ quan chủ quản', 'r')}${o('truong', 'Dòng gạch chân: phân hiệu, hoặc trường', 'r')}${o('ky', 'Kì kiểm tra')}${o('mon', 'Tên môn in trên đề')}${o('lop', 'Lớp')}${o('nam', 'Năm học')}</div>
  <div class="tt hai"><label>Đầu đề, bên trái<textarea data-td="trai">${E(t.trai ?? KIEU_DE.trai)}</textarea></label><label>Đầu đề, bên phải<textarea data-td="phai">${E(t.phai ?? KIEU_DE.phai)}</textarea></label></div>
  <p class="phu">Mỗi dòng là một dòng in trên đề. Chữ trong ngoặc nhọn lấy từ các ô ở trên. {TRƯỜNG} là dòng trên, {ĐƠN VỊ} là dòng gạch chân. Hai cặp dấu sao là in đậm, một cặp là in nghiêng, hai cặp gạch dưới là in đậm gạch chân.</p>
  <label class="nh">Dòng ghi tên học sinh<input data-td="dongTS" value="${E(t.dongTS ?? KIEU_DE.dongTS)}"></label>
  <div class="dm"><h2>Tên các phần và câu hướng dẫn</h2></div>
  <label class="dong"><input type="checkbox" data-co="lien" ${t.lien !== 0 ? 'checked' : ''}>Đánh số câu liền mạch qua các phần trắc nghiệm, tự luận đánh lại từ câu 1</label><label class="dong"><input type="checkbox" data-co="inDiem" ${t.inDiem ? 'checked' : ''}>Ghi điểm của phần sau tên phần</label><label class="dong"><input type="checkbox" data-co="cham" ${t.cham !== 0 ? 'checked' : ''}>Tự thêm dấu chấm cuối mỗi phương án</label>
  ${k.phan.map(p => `<div class="phan-in"><b>PHẦN ${p.so}.</b><label class="nh">Tên phần<input data-tph="${p.so}" value="${E(tenPhan(D, p))}"></label><label class="nh">Câu hướng dẫn<textarea data-cdan="${p.so}" placeholder="Để trống thì không in. ${E((CD_GOI_Y[dangPhan(p)] || '').replace('{N}', p.cau.length))}">${E(huongDanPhan(D, p))}</textarea></label></div>`).join('')}
  <div class="dm"><h2>Phần cuối đề</h2></div>
  <div class="tt hai"><label>Dòng kết thúc<input data-td="het" value="${E(t.het ?? KIEU_DE.het)}"></label><label>Lời dặn dưới dòng kết thúc<textarea data-td="cuoi">${E(t.cuoi ?? KIEU_DE.cuoi)}</textarea></label></div>
  <div class="cuoi"><button class="nut chinh" data-buoc="2">Sang bước 2, viết câu hỏi</button></div>`;
}
function b2() {
  const k = K(), n = k.cau.filter(x => xong(D.ch[x.ma], x.d)).length, N = nhomBo(D, rieng());
  return `<div class="dm"><h2>Đã có ${n} trên ${k.cau.length} câu</h2>${n && k.cau.some(x => D.ch[x.ma].nh && !D.ch[x.ma].sua) ? '<button class="nut" data-lam="layKhac">Lấy bộ câu khác</button>' : ''}<button class="nut ai" data-lam="ai">Soạn câu hỏi bằng AI</button></div>
  <div class="thanh"><i style="width:${n / k.cau.length * 100}%"></i></div>
  <div class="dm"><label class="dong" style="flex:1"><input type="checkbox" id="loc" ${loc ? 'checked' : ''}>Chỉ hiện câu chưa viết xong</label><button class="nho" data-lam="lenh">Chép lệnh cho AI</button><button class="nho" data-lam="danAI">Dán câu AI soạn</button></div>
  ${k.phan.map(p => { const a = p.cau.filter(x => !loc || !xong(D.ch[x.ma], x.d) || x.ma === mo); return a.length ? `<p class="ph-ten">Phần ${p.so}. ${E(tenPhan(D, p))}</p>${a.map(x => { const g = N.find(z => z.cau[0].ma === x.ma); return (g ? vanBan(g) : '') + theCau(x); }).join('')}` : ''; }).join('')}${loc && n === k.cau.length ? '<p class="tot">Đã viết xong tất cả các câu.</p>' : ''}`;
}
const vanBan = g => { const c = D.ch[g.cau[0].ma]; return `<div class="van-ban"><b>${E(g.bai.length > 70 ? g.bai.slice(0, 68) + '…' : g.bai)}</b><label class="dong">Văn bản, bài đọc<select data-bo="${g.cau[0].ma}"><option value="">Chọn trong ngân hàng</option>${g.bo.map(b => `<option value="${E(b.id)}"${c.bo === b.id ? ' selected' : ''}>${E(b.ten)}</option>`).join('')}</select></label><button class="nut ai" data-ai-bo="${g.cau[0].ma}">Soạn bộ mới bằng AI</button></div>`; };
/* Danh sách câu trong ngân hàng hợp với câu đang mở */
function khungNH(x) {
  const c = D.ch[x.ma], a = timCau(D, x, rieng()), co = new Set(Object.values(D.ch).map(z => z.nh).filter(Boolean)); if (!a.length) return '<div class="nh-khung"><p>Ngân hàng chưa có câu dạng này ở mức độ này.</p></div>';
  let h = -1; const da = q => q.d === 'I' ? `<p class="phu">${q.c.pa.map((p, i) => `<span${i === q.c.da ? ' class="dung"' : ''}>${CHU[i]}. ${htmlDong(p)}</span>`).join('   ')}</p>` : q.d === 'II' ? q.c.y.map((y, i) => `<p class="phu">${YY[i]}) ${htmlDong(y.t)} <span class="dung">${y.d ? 'Đúng' : 'Sai'}</span>, ${MUC[q.muc[i]]}</p>`).join('') : q.d === 'III' ? `<p class="phu">Đáp số: <span class="dung">${E(q.c.da)}</span></p>` : '';
  return `<div class="nh-khung">${a.map(({ q, h: m }) => { const t = m !== h ? `<h3 class="${m ? 'lech' : ''}">${HOP[m]}</h3>` : ''; h = m; return `${t}<div class="nh-cau"><div><p>${htmlChu(q.c.de)}</p>${da(q)}${m ? `<p class="phu">${E(q.bai)}${q.d === 'II' ? '' : ', mức ' + MUC[q.muc[0]]}</p>` : ''}${q.rieng ? '<p class="phu">Câu của tôi</p>' : ''}</div>${c.nh === q.id ? '<b class="dung">Đang dùng</b>' : co.has(q.id) ? '<span class="phu">Đã có trong đề</span>' : `<button class="nut" data-chon="${E(q.id)}">Dùng câu này</button>`}</div>`; }).join('')}</div>`;
}
function theCau(x) {
  const c = D.ch[x.ma], o = xong(c, x.d), m = mo === x.ma;
  return `<div class="cau${m ? ' mo' : ''}" id="c-${x.ma.replace('.', '-')}"><button data-mo="${x.ma}" aria-expanded="${m}"><span class="ma">${x.ma}</span>${mucTen(x)}<span class="rut">${c.de.trim() ? htmlDong(c.de.replace(/\n/g, ' ').replace(/\\begin\{cases\}.*?\\end\{cases\}/gs, '\\{…')) : `<i>${E(x.y[0].bai || 'chưa viết')}</i>`}</span><span class="tr ${o ? 'ok' : 'chua'}" data-tt="${x.ma}">${o ? 'Đã viết' : c.de.trim() ? 'Chưa xong' : 'Chưa viết'}</span></button>${m ? `<div class="trong">${suaCau(x, c)}</div>` : ''}</div>`;
}
const yc = (y, dau = '') => `<p><b>${dau}${MUC[y.muc]}:</b> ${E(y.yc.join(' ') || 'chưa có yêu cầu cần đạt')}</p>`;
const trongBo = x => nhomBo(D, rieng()).some(g => g.cau.some(z => z.ma === x.ma));
function suaCau(x, c) {
  const h = [`<div class="yc"><p>${E(x.y[0].bai)}${x.y[0].bai ? ', ' : ''}${vnd(x.diem)} điểm</p>${x.d === 'II' ? x.y.map((y, i) => yc(y, `Ý ${YY[i]}, `)).join('') : [...new Map(x.y.map(y => [y.muc, y])).values()].map(y => yc(y)).join('')}</div>`,
    `<label class="nh">${x.d === 'II' ? 'Phần dẫn chung' : 'Câu hỏi'}<textarea data-o="de">${E(c.de)}</textarea></label>`];
  if (!trongBo(x)) h.splice(1, 0, `<div class="dm"><button class="nut" data-lam="nh" aria-expanded="${moNH === x.ma}">${moNH === x.ma ? 'Đóng ngân hàng' : 'Chọn từ ngân hàng'}</button><button class="nut" data-lam="doiCau">Đổi câu khác</button><button class="nut ai" data-lam="ai1">Soạn câu này bằng AI</button></div>${moNH === x.ma ? khungNH(x) : ''}`);
  if (c.nl != null) h.splice(1, 0, `<label class="nh">Văn bản, bài đọc in phía trên câu này<textarea data-o="nl" style="max-height:320px">${E(c.nl)}</textarea></label>${c.kb != null ? `<label class="nh">Lời bài nghe, chỉ in ở đáp án<textarea data-o="kb" style="max-height:220px">${E(c.kb)}</textarea></label>` : ''}`);
  if (c.anh) h.push(`<div class="dong"><img src="data:image/${c.anh.k};base64,${c.anh.b}" height="70" alt="Hình của câu ${x.ma}"><button class="nut xoa" data-lam="xoaAnh">Bỏ hình</button></div>`);
  if (x.d === 'I') h.push(`<div class="pa1" role="radiogroup" aria-label="Phương án, chấm vào phương án đúng">${c.pa.map((p, i) => `<input type="radio" name="da" data-dung="${i}" ${c.da === i ? 'checked' : ''} aria-label="${CHU[i]} là đáp án đúng"><b>${CHU[i]}</b><input data-pa="${i}" value="${E(p)}" aria-label="Phương án ${CHU[i]}">`).join('')}</div><p class="phu">Chấm vào phương án đúng.</p><label class="dong"><input type="checkbox" data-giu ${c.giu ? 'checked' : ''}>Giữ nguyên thứ tự phương án khi trộn đề</label>`);
  if (x.d === 'II') h.push(`<div class="y1">${c.y.map((y, i) => `<b>${YY[i]})</b><textarea data-y="${i}" aria-label="Ý ${YY[i]}">${E(y.t)}</textarea><span class="ds"><button class="d" data-ds="${i},1" aria-pressed="${y.d === true}">Đúng</button><button class="s" data-ds="${i},0" aria-pressed="${y.d === false}">Sai</button></span>`).join('')}</div>`);
  if (x.d === 'III') h.push(`<label class="nh">Đáp số<input data-o="da" value="${E(c.da)}"></label>`);
  if (x.d !== 'TL') h.push(`<label class="nh">Lời giải ngắn, không in trong đề<textarea data-o="gi">${E(c.gi)}</textarea></label>`);
  else h.push('<p class="phu">Hướng dẫn chấm của câu này viết ở bước 4.</p>');
  h.push(`<div class="dm"><button class="nut" data-lam="anh">${c.anh ? 'Đổi hình' : 'Thêm hình'}</button>${c.nl == null ? '<button class="nut" data-lam="themNL">Thêm văn bản đọc</button>' : ''}${c.de.trim() && !trongBo(x) ? '<button class="nut" data-lam="cat">Cất vào ngân hàng của tôi</button>' : ''}<button class="nut" data-lam="lenh1">Chép lệnh AI cho câu này</button><button class="nut xoa" data-lam="xoaCau">Xóa nội dung</button><span style="flex:1"></span><button class="nut chinh" data-lam="sau">Câu tiếp theo</button></div>`, `<p class="phu">Công thức đặt giữa hai dấu $, ví dụ $\\frac{1}{2}$, $\\vec{AB}$, $x^2$, $\\sqrt{3}$. Chữ đậm đặt giữa hai cặp dấu sao.</p>`);
  return h.join('');
}
function b3() {
  const T = D.tron, ds = lapDeTron(D);
  return `<div class="dm"><h2>Trộn mã đề</h2><button class="nut" data-lam="tronLai"${T.so < 2 ? ' disabled' : ''}>Trộn lại</button></div>
  <div class="tt"><label>Số mã đề<select data-tron="so">${[1, 2, 3, 4, 6, 8, 12].map(n => `<option value="${n}"${+T.so === n ? ' selected' : ''}>${n === 1 ? 'Chỉ dùng đề gốc' : n + ' mã đề'}</option>`).join('')}</select></label><label>${T.so < 2 ? 'Mã đề' : 'Mã đề đầu tiên'}<input type="number" data-tron="dau" value="${T.dau}" min="1" max="9990"></label></div>
  <div class="trong-khung"><label class="dong"><input type="checkbox" data-tron="cau" ${T.cau ? 'checked' : ''}>Đổi thứ tự câu trong từng phần</label><label class="dong"><input type="checkbox" data-tron="pa" ${T.pa ? 'checked' : ''}>Đổi thứ tự phương án A, B, C, D</label><label class="dong"><input type="checkbox" data-tron="y" ${T.y ? 'checked' : ''}>Đổi thứ tự ý a, b, c, d của câu Đúng – Sai</label></div>
  <p class="phu">Câu chỉ đổi chỗ trong phần của nó. Câu tự luận giữ nguyên thứ tự. Ma trận và bản đặc tả ghi vị trí câu theo đề gốc.</p>
  ${ds.length > 1 ? `<div class="dm"><h2>Câu của đề gốc nằm ở đâu</h2></div><div class="cuon"><table class="bang rong"><tr><th>Đề gốc</th>${ds.slice(1).map(d => `<th class="s">Mã ${d.ma}</th>`).join('')}</tr>${ds[0].phan.flatMap(p => p.cau.filter(q => q.x.d !== 'TL').map(q => `<tr><td><b>${q.goc}</b> ${E(dapAn(q))}</td>${ds.slice(1).map(d => { const z = d.phan.find(x => x.so === p.so).cau.find(x => x.goc === q.goc); return `<td class="s">Câu ${z.so}, ${E(dapAn(z))}</td>`; }).join('')}</tr>`)).join('')}</table></div>` : '<p class="tot">Đang dùng một đề gốc. Chọn số mã đề để trộn.</p>'}`;
}
function b4() {
  const k = K(), tl = k.cau.filter(x => x.d === 'TL'), ds = k.cau.filter(x => x.d === 'II');
  return `<div class="dm"><h2>Cách cho điểm</h2></div><div>${cachCham(D, k).map(s => `<p>${E(s)}</p>`).join('')}</div>
  ${ds.length && ds.every(x => x.diem === 1) ? `<label class="nh" style="max-width:520px">Điểm câu Đúng – Sai<select data-tt-de="ds"><option value="deu"${D.tt.ds !== 'bac' ? ' selected' : ''}>Mỗi ý đúng 0,25 điểm</option><option value="bac"${D.tt.ds === 'bac' ? ' selected' : ''}>Tăng dần: 0,1; 0,25; 0,5; 1 điểm</option></select></label>` : ''}
  ${tl.length ? '<div class="dm"><h2>Hướng dẫn chấm phần tự luận</h2></div>' : '<p class="tot">Đề không có câu tự luận. Đáp án trắc nghiệm đã có ở bên phải.</p>'}
  ${tl.map(x => { const c = D.ch[x.ma], s = diemHDC(c); return `<div class="trong-khung" data-hdc="${x.ma}"><p><b>${x.ma}.</b> ${c.de.trim() ? htmlChu(c.de) : '<i>chưa viết câu hỏi</i>'}</p>${c.hdc.map((h, i) => `<div class="h1c"><textarea data-ht="${i}" aria-label="Nội dung bước ${i + 1}">${E(h.t)}</textarea><input data-hp="${i}" value="${E(h.p)}" inputmode="decimal" aria-label="Điểm bước ${i + 1}" placeholder="điểm"><button class="nut xoa" data-hx="${i}" aria-label="Xóa bước ${i + 1}">✕</button></div>`).join('')}<div class="dm"><button class="nut" data-hthem>Thêm bước</button><b data-tong style="color:${s === x.diem ? 'var(--luc)' : 'var(--do)'}">Đã chia ${vnd(s)} trên ${vnd(x.diem)} điểm</b></div></div>`; }).join('')}`;
}
function b5() {
  const k = K(), l = kiemDe(D), nang = l.filter(x => x.nang).length, du = k.cau.filter(x => (D.soat[x.ma] || []).filter(Boolean).length === 3).length;
  return `<div class="dm"><h2>${nang ? `Còn ${nang} chỗ phải sửa` : l.length ? 'Không còn lỗi, có vài chỗ nên xem lại' : 'Đề khớp với ma trận'}</h2><button class="nut" data-tai="dc">Tải bảng đối chiếu (Word)</button></div>
  ${l.length ? `<div class="loi">${l.map(x => `<button class="${x.nang ? 'nang' : ''}" data-toi="${x.ma}" data-tb="${x.buoc}"><span>${E(x.t)}</span><b>Xem</b></button>`).join('')}</div>` : '<p class="tot">Đủ câu, đủ điểm, đủ đáp án.</p>'}
  <div class="trong-khung"><label class="nh" style="max-width:420px">Thầy cô tự làm hết đề trong bao nhiêu phút?<input data-phut type="number" min="1" value="${E(D.phut)}"></label><p class="phu">Công văn 8773 năm 2010 gợi ý khoảng 70% thời gian dành cho học sinh, tức là khoảng ${Math.round(D.tt.tg * .7)} phút.</p></div>
  <div class="dm"><h2>Người đọc lại đã soát ${du} trên ${k.cau.length} câu</h2></div>
  <p class="phu">Tự giải trước, sau đó mới xem đáp án. Đánh dấu khi đã kiểm tra xong từng điều.</p>
  <div class="cuon"><table class="bang"><tr><th>Câu</th><th>Mức, yêu cầu cần đạt</th><th class="s">Đáp án</th><th class="s">Mức độ</th><th class="s">Câu chữ</th></tr>${k.cau.map(x => `<tr><td><button class="nut" data-toi="${x.ma}" data-tb="2">${x.ma}</button></td><td>${x.d === 'II' ? x.y.map((y, i) => `<b>${YY[i]}) ${MUC[y.muc]}.</b> ${E(y.yc.join(' '))}`).join('<br>') : `<b>${[...new Set(x.y.map(y => MUC[y.muc]))].join(', ')}.</b> ${E([...new Set(x.y.flatMap(y => y.yc))].join(' '))}`}</td>${[0, 1, 2].map(i => `<td class="s"><input type="checkbox" data-soat="${x.ma},${i}" ${D.soat[x.ma]?.[i] ? 'checked' : ''} aria-label="${['Đáp án', 'Mức độ', 'Câu chữ'][i]} câu ${x.ma} đã đúng"></td>`).join('')}</tr>`).join('')}</table></div>`;
}

function veGiay() {
  const ds = lapDeTron(D); if (!ds.some(d => d.ma === maXem)) maXem = ds.length > 1 && buoc === 3 ? ds[1].ma : '';
  $('maDe').hidden = ds.length < 2 || the !== 'de'; $('maDe').innerHTML = ds.map(d => `<option value="${d.ma}"${d.ma === maXem ? ' selected' : ''}>${d.ma ? 'Mã đề ' + d.ma : 'Đề gốc'}</option>`).join('');
  $('the').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.the === the));
  const g = $('giay'), y = g.scrollTop; g.innerHTML = the === 'de' ? htmlDe(D, ds.find(d => d.ma === maXem)) : htmlDapAn(D, ds); g.scrollTop = y; toChon();
}
function toChon(cuon) { $('giay').querySelectorAll('.chon').forEach(x => x.classList.remove('chon')); const c = mo && buoc === 2 && $('giay').querySelector(`[data-ma="${mo}"]`); if (c) { c.classList.add('chon'); if (cuon) { const g = $('giay'), r = c.getBoundingClientRect(), v = g.getBoundingClientRect(); if (r.top < v.top || r.bottom > v.bottom) g.scrollTop += r.top - v.top - 90; } } }
function sangBuoc(n, ma) { buoc = n; if (ma) { mo = ma; moNH = null; } if (n === 4) the = 'da'; else if (n < 4) the = 'de'; if (n === 3 && D.tron.so > 1 && !maXem) maXem = String(D.tron.dau); if (n === 2) maXem = ''; ve(); if (n > 2) $('giay').scrollTop = 0; if (ma && n === 2) { $('c-' + ma.replace('.', '-'))?.scrollIntoView({ block: 'center' }); toChon(1); } else if (ma && n === 4) document.querySelector(`[data-hdc="${ma}"]`)?.scrollIntoView({ block: 'center' }); else scrollTo(0, 0); }

/* ---------- tải, chép ---------- */
async function taiVe(b, ten) { if (tai) { try { await tai.save({ filename: ten, data: b }); return true; } catch (e) { if (e.code === 'declined') return false; throw e; } } const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = ten; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); return true; }
async function taiWord(k) {
  const ds = lapDeTron(D), t = tenTepDe(D);
  try { const [b, n] = k === 'de' ? [wordDe(D, ds.length > 1 ? ds.slice(1) : ds), `De_${t}.docx`] : k === 'da' ? [wordDapAn(D, ds, 1), `DapAn_${t}.docx`] : [wordDoiChieu(D, ds), `DoiChieu_${t}.docx`]; if (!await taiVe(b, n)) return; const l = kiemDe(D).filter(x => x.nang).length; bao(l ? `Đã tải, nhưng đề còn ${l} chỗ phải sửa. Xem ở bước 5.` : `Đã tải ${n}`); }
  catch (e) { console.error(e); bao('Chưa tạo được tệp. Tải lại trang rồi thử lần nữa.'); }
}
async function chep(s) { try { await navigator.clipboard.writeText(s); } catch { const t = document.createElement('textarea'); t.value = s; document.body.append(t); t.select(); const o = document.execCommand('copy'); t.remove(); if (!o) throw Error(); } }
async function chepLenh(ds, noi) { try { await chep(lenhSoan(D, ds)); bao(noi); } catch { bao('Trình duyệt không cho chép.'); } }

/* ---------- mở ma trận ---------- */
async function giai(s) { const b = Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), d = new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw')); return new Response(d).text(); }
/* Chọn môn, lớp khác: cất bài đang làm, mở bài đã làm của môn đó, chưa có thì dựng khung theo ma trận gợi ý. */
function deMoi(mt, san) { const n = deTuMaTran(mt); n.san = san ? 1 : 0; return dungMau(n, mauTruong); }
function doiMon(mon, lop) {
  let k = `${mon}|${lop}`; if (!MA_TRAN_SAN[k]) k = Object.keys(MA_TRAN_SAN).find(z => z.endsWith('|' + lop) && lop === '10' && mon === 'Khoa học tự nhiên' && z.startsWith('Vật lí')) || `Toán|${lop}`;
  const kho = doc(KHO, {}); if (!D.mau) { kho[khoaMon()] = D; cat(KHO, kho); }
  const cu = kho[k]; doi(() => { const ky = D.tt.ky; D = cu?.v === 1 ? moiKieu(cu) : deMoi(structuredClone(MA_TRAN_SAN[k]), 1); if (!cu) { D.tt.ky = ky; D.mt.ky = ky; } mo = moNH = null; buoc = 1; the = 'de'; }); const [m, l] = k.split('|');
  bao(cu ? `Đã mở lại đề ${m} ${l} đang làm dở.` : `Đã dựng khung đề ${m} ${l}. Bấm Lấy câu từ ngân hàng để có đề nháp.`);
}
function nhan(d) {
  if (d?.kieu === 'mau-truong') { mauTruong = d; cat(MAU, d); doi(() => { dungMau(D, d); }, 'Đã dùng mẫu đề của trường.'); return; }
  if (d?.kieu === 'ngan-hang' && d.nh) { let n = 0; for (const k in d.nh) { const a = nhRieng[k] ||= [], co = new Set(a.map(q => q.id)); d.nh[k].forEach(q => { if (!co.has(q.id)) { a.push(q); n++; } }); } cat(RIENG, nhRieng); ve(); bao(`Đã thêm ${n} câu vào ngân hàng của tôi.`); return; }
  if (d?.v === 1 && d.mt && d.ch) { doi(() => { D = moiKieu(d); mo = null; }, 'Đã mở bài đã lưu.'); return; }
  if (!d?.chu_de?.some(c => c.don_vi?.some(v => v.cau?.length))) throw Error('trống');
  let giu = 0; const cu = D.mau, khac = khoaMon() !== `${d.mon}|${d.lop}`; if (khac && !cu) { const kho = doc(KHO, {}); kho[khoaMon()] = D; cat(KHO, kho); } doi(() => { const [n, g] = cu || khac || D.san ? [deMoi(d), 0] : doiMaTran(D, d); if (!cu) { const t = D.tt; ['so', 'truong', 'to', 'trai', 'phai', 'dongTS', 'het', 'cuoi', 'tenDang', 'cdDang'].forEach(z => { if (t[z] != null) n.tt[z] = t[z]; }); } D = n; giu = g; mo = null; buoc = 1; }); bao(giu ? `Đã mở ma trận mới, giữ lại ${giu} câu đã viết. Xem lại các câu này.` : `Đã mở ma trận: ${K().cau.length} câu.`);
}
function maTranMay() { try { const S = JSON.parse(localStorage.getItem('ma-tran-de-v3')); if (S?.q?.length) { delete S.phut; return sangSkill(S); } } catch {} return null; }
function hop(h) { $('hop').innerHTML = h; if (!$('hop').open) $('hop').showModal(); }
function hopMT() {
  const may = maTranMay();
  hop(`<div><h2>Mở ma trận</h2><div class="lua">${may ? `<button data-h="may"><b>Ma trận đang làm trên máy này</b>${E(may.ky)}, ${E(may.mon)} ${E(may.lop)}, lấy từ công cụ lập ma trận</button>` : ''}<button data-h="tep"><b>Tệp Word hoặc PDF</b>Ma trận, bản đặc tả của tổ. Công cụ đọc bảng rồi cho thầy cô xem lại</button><button data-h="tep"><b>Tệp .json</b>Ở công cụ lập ma trận, bấm Thêm, chọn Lưu thành tệp</button><button data-h="link"><b>Liên kết ma trận</b>Dán liên kết đồng nghiệp gửi từ công cụ lập ma trận</button><button data-h="ds"><b>Danh sách câu</b>Dùng khi ma trận chỉ có bản giấy</button></div><div class="cuoi"><button class="nut" data-h="dong">Đóng</button></div></div>`);
}
/* ---------- đọc ma trận từ tệp Word, PDF ---------- */
let TM = null;
async function moTepMT(f) {
  const p = TM = { f, khoi: null, kq: [], i: 0, ai: null, loi: '' }; hop(`<div><h2>Đang đọc ma trận</h2><p id="tienMT" role="status">${E(f.name)}</p></div>`);
  try { p.khoi = await docTep(f, (i, n) => { if ($('tienMT')) $('tienMT').textContent = `${f.name}, trang ${i} trên ${n}`; }); p.kq = docMaTran(p.khoi, f.name); if (!p.kq.length) p.loi = 'Không thấy bảng ma trận nào có đủ cột Biết, Hiểu, Vận dụng và các ô ghi mã câu hoặc số câu.'; }
  catch (e) { p.loi = e.message === 'PDF_ANH' ? 'Tệp PDF này là bản quét hoặc ảnh chụp, không có chữ để đọc. Dùng bản Word, bản PDF lưu thẳng từ Word, hoặc nhờ Gemini đọc.' : e instanceof LoiTep ? e.message : 'Không đọc được tệp này.'; p.quet = e.message === 'PDF_ANH'; p.hong = !p.quet; if (!(e instanceof LoiTep)) console.error(e); }
  if (TM === p && $('hop').open) p.kq.length ? veTepMT() : hongTepMT();
}
function hongTepMT() {
  const p = TM, ch = p.ai; hop(`<div><h2>Chưa đọc được ma trận</h2><p>${E(p.f.name)}</p><p class="do" role="alert">${E(p.loi)}</p>${ch ? '<p class="phu" role="status">Gemini đang đọc tệp, có thể mất đến một, hai phút.</p>' : p.hong ? '' : '<p class="phu">Nhờ Gemini đọc thì tệp được gửi tới Google bằng key của thầy cô.</p>'}<div class="cuoi"><button class="nut" data-h="dong">Đóng</button>${ch ? '' : `<button class="nut" data-h="tep">Chọn tệp khác</button><button class="nut" data-h="ds">Dán danh sách câu</button>${p.hong ? '' : '<button class="nut chinh" id="aiMT" type="button">Nhờ Gemini đọc</button>'}`}</div></div>`);
  if ($('aiMT')) $('aiMT').onclick = aiTepMT;
}
async function aiTepMT() {
  const p = TM, ve2 = () => p.kq.length ? veTepMT() : hongTepMT(); if (!layKey()) return hopKey(aiTepMT); const ct = p.ai = new AbortController(), hen = setTimeout(() => ct.abort(), 240000); p.loiAI = ''; ve2(); $('hop').addEventListener('close', () => ct.abort(), { once: true });
  try {
    if (!AI.dsmh.length) AI.dsmh = await dsMoHinh(layKey(), ct.signal); let loi, mt; const pdf = /\.pdf$/i.test(p.f.name) || p.quet;
    for (const m of AI.dsmh.slice(0, 4)) { try { mt = await docMaTranAI({ key: layKey(), mh: m.ma, f: p.f, khoi: pdf ? null : p.khoi, tin: ct.signal }); loi = null; break; } catch (e) { loi = e; if (!['luot', 'mohinh', 'tai'].includes(e.ma)) break; } } if (loi) throw loi;
    p.kq.unshift({ mt, ai: 1, bao: ['Bản này do Gemini đọc, có thể sai. So từng dòng với tệp gốc.'] }); p.i = 0;
  } catch (e) { p.loi = p.kq.length ? p.loi : e.message; p.loiAI = e.message; if (!(e instanceof LoiAI)) console.error(e); }
  clearTimeout(hen); p.ai = null; if (TM === p && $('hop').open && !ct.signal.aborted) ve2();
}
const cacMon = () => [...new Set(Object.keys(MA_TRAN_SAN).map(k => k.split('|')[0]))];
function veTepMT() {
  const p = TM, k = p.kq[p.i], mt = k.mt, X = khungDe(mt), y = X.cau.flatMap(x => x.y), tong = () => vnd(cg(y0(), q => q.diem)), y0 = () => mt.chu_de.flatMap(c => c.don_vi.flatMap(v => v.cau)), dm = m => vnd(cg(y0().filter(q => KEY_MUC[q.muc] === m), q => q.diem)), tomTat = () => `<b>${X.cau.length} câu, ${tong()} điểm.</b> ${X.phan.map(q => `Phần ${q.so} ${E(q.ten)}: ${q.cau.length} câu`).join('; ')}. Biết ${dm('NB')}, Hiểu ${dm('TH')}, Vận dụng ${dm('VD')} điểm.`;
  const thieu = mt.chu_de.flatMap(c => c.don_vi.filter(v => v.cau.some(q => !v.yccd[KEY_MUC[q.muc]]?.length)).map(v => v.ten)), bao2 = [...k.bao]; if (thieu.length && thieu.length < mt.chu_de.flatMap(c => c.don_vi).filter(v => v.cau.length).length) bao2.push(`Chưa có yêu cầu cần đạt ở đúng mức của câu: ${thieu.slice(0, 3).join('; ')}${thieu.length > 3 ? ` và ${thieu.length - 3} bài nữa` : ''}.`);
  const le = X.cau.filter(x => x.d === 'II' && x.y.length !== 4).map(x => x.ma); if (le.length) bao2.push(`Câu Đúng – Sai chưa đủ 4 ý: ${le.join(', ')}.`);
  let i = -1; const hang = mt.chu_de.map(c => c.don_vi.some(v => v.cau.length) ? `<tr class="cd"><td colspan="4">${E(c.ten || 'Chưa có tên chủ đề')}</td></tr>${c.don_vi.map(v => v.cau.map((q, j) => { i++; return `<tr>${j ? '' : `<td rowspan="${v.cau.length}">${E(v.ten)}</td>`}<td class="ma">${E(q.in)}</td><td><select data-tm="muc,${i}" aria-label="Mức của ${E(q.in)}">${[1, 2, 3, 4].map(m => `<option value="${m}"${m === q.muc ? ' selected' : ''}>${MUC[m]}</option>`).join('')}</select></td><td><input data-tm="diem,${i}" inputmode="decimal" value="${vnd(q.diem)}" aria-label="Điểm của ${E(q.in)}"></td></tr>`; }).join('')).join('')}` : '').join('');
  const sau = `<div class="cuoi"><button class="nut" type="button" data-h="dong">Đóng</button>${p.ai ? '' : `<button class="nut" type="button" id="aiMT">${k.ai ? 'Nhờ Gemini đọc lại' : 'Sai nhiều, nhờ Gemini đọc'}</button>`}<button class="nut chinh"${p.ai ? ' disabled' : ''}>Dựng khung đề</button></div>`;
  hop(`<form method="dialog" id="fMT"><h2>Xem lại ma trận vừa đọc</h2><p class="phu">${E(p.f.name)}</p>${p.kq.length > 1 ? `<label class="nh">Tệp có ${p.kq.length} bản đọc được, chọn bản cần dùng<select id="banMT">${p.kq.map((z, j) => `<option value="${j}"${j === p.i ? ' selected' : ''}>${j + 1}. ${E(z.mt.mon || 'Chưa rõ môn')} ${E(z.mt.lop)}, ${khungDe(z.mt).cau.length} câu${z.ai ? ', Gemini đọc' : ''}</option>`).join('')}</select></label>` : ''}
  <div class="tt bon"><label>Môn<input data-tm="mon" list="dsMon" value="${E(mt.mon)}" placeholder="Nhập môn"></label><label>Lớp<input data-tm="lop" inputmode="numeric" value="${E(mt.lop)}" placeholder="Nhập lớp"></label><label>Kì<select data-tm="ky">${[...new Set([...KI, mt.ky])].map(z => `<option${z === mt.ky ? ' selected' : ''}>${E(z)}</option>`).join('')}</select></label><label>Phút<input data-tm="thoi_gian" inputmode="numeric" value="${mt.thoi_gian || ''}" placeholder="Nhập phút"></label></div><datalist id="dsMon">${cacMon().map(m => `<option>${E(m)}</option>`).join('')}</datalist>
  <p id="tomMT">${tomTat()}</p><p id="lechMT" class="do" role="alert"></p>${bao2.length ? `<ul class="luuy">${bao2.map(b => `<li>${E(b)}</li>`).join('')}</ul>` : ''}${p.loiAI ? `<p class="do" role="alert">${E(p.loiAI)}</p>` : ''}${p.ai ? '<p class="phu" role="status">Gemini đang đọc tệp, có thể mất đến một, hai phút.</p>' : ''}
  <div class="bangMT" tabindex="0" aria-label="Các câu đọc được"><table><thead><tr><th>Bài</th><th>Mã câu</th><th>Mức</th><th>Điểm</th></tr></thead><tbody>${hang}</tbody></table></div>${sau}</form>`);
  const lech = () => { const t = cg(y0(), q => q.diem); $('lechMT').textContent = t === 10 ? '' : `Các ô cộng được ${vnd(t)} điểm, chưa đúng 10. Sửa ở bảng dưới, hoặc sửa tệp gốc rồi chọn lại.`; $('lechMT').hidden = t === 10; }; lech();
  $('fMT').querySelectorAll('[data-tm]').forEach(o => { o.oninput = () => { const [z, j] = o.dataset.tm.split(','); if (j) y0()[j][z] = z === 'muc' ? +o.value : docSo(o.value); else mt[z] = z === 'thoi_gian' ? +o.value || 0 : o.value.trim(); $('tomMT').innerHTML = tomTat(); lech(); }; });
  if ($('banMT')) $('banMT').onchange = e => { p.i = +e.target.value; veTepMT(); }; if ($('aiMT')) $('aiMT').onclick = aiTepMT;
  $('fMT').onsubmit = e => { e.preventDefault(); e.stopPropagation(); if (!mt.mon || !mt.lop) { $('lechMT').hidden = false; $('lechMT').textContent = 'Nhập môn và lớp trước khi dựng khung đề.'; return; } const m = structuredClone(mt); if (!m.thoi_gian) m.thoi_gian = 45; TM = null; $('hop').close(); nhan(m); };
}
const hopO = (kieu, ten, mota, nut) => hop(`<form method="dialog" data-kieu="${kieu}"><h2>${ten}</h2>${mota}<textarea id="oDan" autofocus aria-label="${ten}"></textarea><p class="phu" id="oBao" role="alert"></p><div class="cuoi"><button class="nut" type="button" data-h="dong">Đóng</button><button class="nut chinh">${nut}</button></div></form>`);
$('hop').addEventListener('submit', async e => {
  e.preventDefault(); const k = e.target.dataset.kieu, s = $('oDan').value.trim(), loi = t => { $('oBao').textContent = t; }; if (!s) return loi('Chưa có nội dung.');
  if (k === 'link') { const m = /#de=([\w-]+)/.exec(s); if (!m) return loi('Liên kết không có phần #de=. Nhờ người gửi chép lại từ mục Thêm, Chép liên kết.'); try { nhan(JSON.parse(await giai(m[1]))); $('hop').close(); } catch { loi('Liên kết bị thiếu hoặc hỏng.'); } }
  if (k === 'ds') { const [mt, l] = tuDanhSach(s, D.mau ? {} : D.tt); if (!mt.chu_de[0].don_vi.length) return loi('Chưa đọc được dòng nào. Mỗi dòng cần có mã câu và mức độ.'); if (l.length) return loi(`Chưa đọc được dòng ${l.join(', ')}. Sửa lại rồi bấm lần nữa.`); nhan(mt); $('hop').close(); }
  if (k === 'ai') { const { kq, la, thieu } = docKetQua(D, s), n = Object.keys(kq).length; if (!n) return loi('Chưa thấy câu nào. Mỗi câu phải bắt đầu bằng mã câu, ví dụ ### I.1.'); const de = Object.keys(kq).filter(m => D.ch[m].de.trim()).length; doi(() => { for (const m in kq) { D.ch[m] = { ...kq[m], ...(D.ch[m].anh ? { anh: D.ch[m].anh } : {}) }; delete D.soat[m]; } }); $('hop').close(); bao(`Đã nhận ${n} câu${de ? `, thay ${de} câu cũ` : ''}.${thieu.length ? ` Câu ${thieu.join(', ')} còn thiếu đáp án hoặc phương án.` : ''}${la.length ? ` Bỏ qua mã lạ: ${la.join(', ')}.` : ''} Thầy cô tự giải lại từng câu.`); }
});
$('hop').addEventListener('click', e => {
  const h = e.target.closest('[data-h]')?.dataset.h; if (!h) return; $('hop').close();
  if (h === 'tep') $('tep').click(); if (h === 'may') nhan(maTranMay());
  if (h === 'link') hopO('link', 'Dán liên kết ma trận', '', 'Mở');
  if (h === 'ds') hopO('ds', 'Dán danh sách câu', '<p>Mỗi dòng một câu: mã câu | mức độ | bài | yêu cầu cần đạt | điểm. Câu Đúng – Sai ghi từng ý. Có thể chép thẳng từ bảng Excel, Word.</p><pre class="yc" style="white-space:pre-wrap;margin:0">I.1 | Biết | Bài 2 | Nhận biết được các khái niệm cơ bản về tập hợp | 0,25\nII.1a | Biết | Bài 4 | Nhận biết được hệ bất phương trình | 0,25\nIV.1 | Vận dụng | Bài 6 | Vận dụng được cách giải tam giác | 1</pre>', 'Dựng khung đề');
});

/* ---------- sự kiện ---------- */
const cauMo = () => D.ch[mo];
document.addEventListener('click', e => {
  const b = e.target.closest('button,[data-ma],[data-dau]'); if (!b) return; const d = b.dataset; if ('dau' in d) { sangBuoc(1); $('mucDau').scrollIntoView({ block: 'start' }); return; }
  if (d.buoc) return sangBuoc(+d.buoc);
  if (d.lop) return D.mt.lop == d.lop ? 0 : doiMon(D.mt.mon, d.lop);
  if (b.id === 'lon' || b.id === 'thuNho') { const L = b.id === 'lon'; $('giay').classList.toggle('lon', L); $('thuNho').hidden = !L; document.body.style.overflow = L ? 'hidden' : ''; return; }
  if (d.aiBo) return moAI(null, nhomBo(D, rieng()).find(z => z.cau[0].ma === d.aiBo));
  if (d.chon) { const x = K().cau.find(z => z.ma === mo), q = timCau(D, x, rieng()).find(z => z.q.id === d.chon)?.q; if (q) { moNH = null; doi(() => { D.ch[mo] = raCau(q, x); delete D.soat[mo]; }, `Đã đưa vào câu ${mo}.`); } return; }
  if (d.mo) { mo = mo === d.mo ? null : d.mo; moNH = null; veBuoc(); toChon(1); if (mo) document.querySelector('.cau.mo textarea')?.focus({ preventScroll: true }); return; }
  if (d.ma) return sangBuoc(2, d.ma);
  if (d.toi != null && d.tb) return sangBuoc(+d.tb, d.toi || undefined);
  if (d.tai) return taiWord(d.tai);
  if (d.the) { the = d.the; veGiay(); $('giay').scrollTop = 0; return; }
  if (d.xem) { document.body.dataset.xem = d.xem; document.querySelectorAll('.doi-xem button').forEach(x => x.setAttribute('aria-pressed', x === b)); return; }
  if (d.ds) { const [i, v] = d.ds.split(','); doi(() => { cauMo().y[i].d = v === '1'; cauMo().sua = 1; }); return; }
  const hd = b.closest('[data-hdc]')?.dataset.hdc;
  if (d.hx != null) return doi(() => { const h = D.ch[hd].hdc; h.splice(+d.hx, 1); if (!h.length) h.push({ t: '', p: '' }); });
  if (d.hthem != null) { doi(() => D.ch[hd].hdc.push({ t: '', p: '' })); [...document.querySelectorAll(`[data-hdc="${hd}"] textarea`)].at(-1)?.focus(); return; }
  if (d.viec) { $('menu').open = false; if (d.viec === 'luu') taiVe(new Blob([JSON.stringify(D)], { type: 'application/json' }), `RaDe_${tenTepDe(D)}.json`).then(o => o && bao('Đã lưu. Lần sau chọn Mở tệp đã lưu để làm tiếp.')).catch(() => bao('Chưa lưu được tệp.')); if (d.viec === 'luuMau') taiVe(new Blob([JSON.stringify(mauTruong || layMau(D))], { type: 'application/json' }), 'MauDeCuaTruong.json').then(o => o && bao('Đã lưu. Gửi tệp này cho đồng nghiệp, mở bằng mục Mở tệp đã lưu.')).catch(() => bao('Chưa lưu được tệp.')); if (d.viec === 'luuNH') { if (!Object.values(nhRieng).some(a => a.length)) return bao('Ngân hàng của tôi chưa có câu nào. Mở một câu rồi bấm Cất vào ngân hàng của tôi.'); taiVe(new Blob([JSON.stringify({ kieu: 'ngan-hang', nh: nhRieng })], { type: 'application/json' }), 'NganHangCuaToi.json').then(o => o && bao('Đã lưu ngân hàng của tôi.')).catch(() => bao('Chưa lưu được tệp.')); } if (d.viec === 'key') hopKey(); if (d.viec === 'dongNH') { const a = rieng(); if (!a.length) return bao(`Ngân hàng của tôi chưa có câu môn ${D.mt.mon} ${D.mt.lop}.`); taiVe(new Blob([dongNganHang(khoaMon(), a)], { type: 'text/plain' }), `CauMoi_${tenTepDe(D).split('_')[0]}.txt`).then(o => o && bao('Đã lưu. Mở tệp, chép các dòng rồi dán vào tệp của môn này trong js/ngan-hang trên GitHub.')).catch(() => bao('Chưa lưu được tệp.')); } if (d.viec === 'mo') $('tep').click(); if (d.viec === 'mau') doi(() => { D = deMau(); mo = null; buoc = 1; }, 'Đã mở đề mẫu. Hoàn tác để về bài của thầy cô.'); if (d.viec === 'moi') doi(() => { const t = D.tt, g = D.san; D = deTuMaTran(D.mt); D.tt = t; D.san = g; mo = null; }, 'Đã xóa câu hỏi. Hoàn tác để lấy lại.'); return; }
  switch (d.lam || b.id) {
    case 'moMT': hopMT(); break;
    case 'lui': if (lichSu.length) { D = JSON.parse(lichSu.pop()); if (!D.ch[mo]) mo = null; luuMay(); ve(); } break;
    case 'in': window.print(); break;
    case 'lenh': { const t = K().cau.filter(x => !xong(D.ch[x.ma], x.d)).map(x => x.ma); chepLenh(t.length ? t : null, `Đã chép lệnh soạn ${t.length || K().cau.length} câu. Dán vào Gemini hoặc Claude, rồi chép kết quả về đây.`); break; }
    case 'lenh1': chepLenh([mo], `Đã chép lệnh soạn câu ${mo}.`); break;
    case 'danAI': hopO('ai', 'Dán câu AI soạn', '<p>Dán cả câu trả lời của Gemini hoặc Claude. Công cụ đọc mã câu rồi đưa vào đúng chỗ.</p>', 'Đưa vào đề'); break;
    case 'lay': { let k; doi(() => { k = layCaDe(D, rieng()); D.mau = 0; }); buoc = 2; mo = null; ve(); bao(`Đã lấy ${k.lay} câu.${k.con.length ? ` Còn ${k.con.join(', ')} chưa có câu đúng bài, đúng mức. Mở câu đó để chọn câu gần nhất hoặc tự viết.` : ' Thầy cô đọc lại từng câu trước khi dùng.'}`); break; }
    case 'layKhac': doi(() => { const cu = new Set(); K().cau.forEach(x => { const c = D.ch[x.ma]; if (c.nh && !c.sua) { cu.add(c.nh); D.ch[x.ma] = cauTrong(x.d); delete D.soat[x.ma]; } }); layCaDe(D, rieng()); mo = null; }, 'Đã đổi các câu lấy từ ngân hàng. Câu thầy cô đã sửa được giữ lại. Hoàn tác để lấy lại bộ cũ.'); break;
    case 'nh': moNH = moNH === mo ? null : mo; veBuoc(); break;
    case 'doiCau': { const x = K().cau.find(z => z.ma === mo), co = new Set(Object.values(D.ch).map(z => z.nh)), a = timCau(D, x, rieng()).filter(z => z.h === 0), i = a.findIndex(z => z.q.id === D.ch[mo].nh), v = [...a.slice(i + 1), ...a.slice(0, Math.max(i, 0))].find(z => !co.has(z.q.id)); if (v) doi(() => { D.ch[mo] = raCau(v.q, x); delete D.soat[mo]; }, `Đã đổi câu ${mo}.`); else { moNH = mo; veBuoc(); bao('Không còn câu nào đúng bài, đúng mức. Xem các câu gần nhất ở dưới.'); } break; }
    case 'themNL': doi(() => { cauMo().nl = ''; }); break;
    case 'cat': { const x = K().cau.find(z => z.ma === mo), n = catNH(thanhCau(x, cauMo())); bao(n ? `Đã cất. Ngân hàng của tôi có ${n} câu môn này.` : 'Trình duyệt không cho lưu. Dùng mục Lưu ngân hàng của tôi thành tệp.'); break; }
    case 'ai': moAI(); break;
    case 'ai1': moAI(mo); break;
    case 'luuMau': mauTruong = layMau(D); bao(cat(MAU, mauTruong) ? 'Đã lưu mẫu của trường. Đề mới lập trên máy này sẽ dùng mẫu này.' : 'Đã dùng cho lần mở này. Trình duyệt không cho lưu lâu dài.'); break;
    case 'xoaCau': { const x = K().cau.find(z => z.ma === mo); doi(() => { D.ch[mo] = cauTrong(x.d); delete D.soat[mo]; }, `Đã xóa câu ${mo}. Hoàn tác để lấy lại.`); break; }
    case 'anh': $('tepAnh').click(); break;
    case 'xoaAnh': doi(() => { delete cauMo().anh; }); break;
    case 'sau': { const a = K().cau, i = a.findIndex(x => x.ma === mo); if (a[i + 1]) sangBuoc(2, a[i + 1].ma); else sangBuoc(3); break; }
    case 'tronLai': doi(() => { D.tron.hat++; }); break;
  }
});
document.addEventListener('input', e => {
  const t = e.target, d = t.dataset, c = cauMo();
  if (d.td) go('td' + d.td, () => { D.tt[d.td] = t.value; });
  else if (d.tph) go('tph' + d.tph, () => { (D.tt.tenPhan ||= {})[d.tph] = t.value; });
  else if (d.ttDe && t.tagName === 'INPUT') go('tt' + d.ttDe, () => { D.tt[d.ttDe] = d.ttDe === 'tg' ? +t.value || 45 : t.value; });
  else if (d.cdan) go('cd' + d.cdan, () => { (D.tt.cdan ||= {})[d.cdan] = t.value; });
  else if (d.o) go(mo + d.o, () => { c[d.o] = t.value; c.sua = 1; delete D.soat[mo]; });
  else if (d.pa != null) go(mo + 'p' + d.pa, () => { c.pa[d.pa] = t.value; c.sua = 1; delete D.soat[mo]; });
  else if (d.y != null) go(mo + 'y' + d.y, () => { c.y[d.y].t = t.value; c.sua = 1; delete D.soat[mo]; });
  else if (d.ht != null || d.hp != null) { const k = t.closest('[data-hdc]'), m = k.dataset.hdc; go(m + (d.ht ?? 'p' + d.hp), () => { D.ch[m].hdc[d.ht ?? d.hp][d.ht != null ? 't' : 'p'] = t.value; }); const x = K().cau.find(z => z.ma === m), s = diemHDC(D.ch[m]), o = k.querySelector('[data-tong]'); o.textContent = `Đã chia ${vnd(s)} trên ${vnd(x.diem)} điểm`; o.style.color = s === x.diem ? 'var(--luc)' : 'var(--do)'; }
});
document.addEventListener('change', async e => {
  const t = e.target, d = t.dataset;
  if (d.de === 'ky') return doi(() => { D.tt.ky = t.value; D.mt.ky = t.value; }, D.san && t.value !== 'Cuối học kì I' ? 'Ma trận gợi ý và ngân hàng hiện có là của học kì I. Kì khác thì mở ma trận của tổ.' : '');
  if (d.de === 'mon') return doiMon(t.value, D.mt.lop);
  if (d.bo != null) { const g = nhomBo(D, rieng()).find(z => z.cau[0].ma === d.bo), b = g?.bo.find(z => z.id === t.value); if (b) { let n; doi(() => { n = datBo(D, g, b); }); bao(n ? `Đã lấy ${b.ten}. Còn ${n} câu thầy cô viết thêm.` : `Đã lấy ${b.ten} và ${g.cau.length} câu hỏi.`); } return; }
  if (t.id === 'loc') { loc = t.checked; return veBuoc(); }
  if (t.id === 'maDe') { maXem = t.value; return veGiay(); }
  if (d.co) return doi(() => { D.tt[d.co] = t.checked ? 1 : 0; });
  if (d.dung != null) return doi(() => { cauMo().da = +d.dung; cauMo().sua = 1; delete D.soat[mo]; });
  if (d.giu != null) return doi(() => { cauMo().giu = t.checked; });
  if (d.tron) return doi(() => { D.tron[d.tron] = t.type === 'checkbox' ? t.checked : Math.max(1, +t.value || 1); if (d.tron === 'so') maXem = +t.value > 1 ? String(D.tron.dau) : ''; });
  if (d.soat) { const [m, i] = d.soat.split(','); nho(); (D.soat[m] ||= [0, 0, 0])[i] = t.checked ? 1 : 0; luuMay(); const y = scrollY; ve(); scrollTo(0, y); return; }
  if (d.phut != null) return doi(() => { D.phut = t.value; });
  if (d.ttDe === 'ds') return doi(() => { D.tt.ds = t.value; });
  if (t.id === 'tep') { const f = t.files[0]; t.value = ''; if (f && !/\.json$/i.test(f.name) && f.type !== 'application/json') return moTepMT(f); if (f) try { nhan(JSON.parse(await f.text())); } catch (x) { bao('Không đọc được tệp này. Chọn tệp .json lưu từ công cụ lập ma trận hoặc từ công cụ này.'); } }
  if (t.id === 'tepAnh') { const f = t.files[0]; t.value = ''; if (!f) return; const i = new Image(); i.onload = () => { const s = Math.min(1, 1100 / i.width), c = document.createElement('canvas'); c.width = Math.round(i.width * s); c.height = Math.round(i.height * s); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height); const p = c.toDataURL('image/png'), j = c.toDataURL('image/jpeg', .88), u = p.length < 400000 ? p : j; doi(() => { cauMo().anh = { k: u === p ? 'png' : 'jpeg', b: u.split(',')[1], w: Math.min(420, Math.round(i.width / (devicePixelRatio > 1 ? 2 : 1))), h: 0 }; const a = cauMo().anh; a.h = Math.round(i.height * a.w / i.width); }); URL.revokeObjectURL(i.src); }; i.onerror = () => bao('Không mở được hình này. Dùng tệp PNG hoặc JPG.'); i.src = URL.createObjectURL(f); }
});
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); $('lui').click(); } });
document.addEventListener('pointerdown', e => { if (!e.target.closest('#menu')) $('menu').open = false; });

/* ---------- soạn bằng AI ---------- */
function catNH(q) { const a = nhRieng[khoaMon()] ||= []; a.push(q); return cat(RIENG, nhRieng) ? a.reduce((t, z) => t + (z.cau ? z.cau.length : 1), 0) : 0; }
let AI = { mh: '', dsmh: [], n: 3, them: '', kq: [], chay: null, loi: '', tien: '' };
function hopKey(sau) {
  const co = layKey();
  hop(`<form method="dialog" id="fKey"><h2>Key Gemini của thầy cô</h2><p>Mỗi người dùng key riêng, lấy ở trang Google AI Studio: đăng nhập tài khoản Google, bấm <b>Create API key</b>, chép key rồi dán vào ô dưới.</p><p><a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Mở Google AI Studio</a></p><label class="nh">Key<input id="oKey" type="password" autocomplete="off" spellcheck="false" placeholder="${co ? 'Đã có key, dán key khác nếu muốn đổi' : 'Dán key vào đây'}"></label><label class="dong"><input type="checkbox" id="nhoKey">Nhớ key trên máy này. Không chọn nếu dùng máy chung.</label><p class="phu">Key chỉ nằm trong trình duyệt này và chỉ gửi tới Google. Key không vào tệp đề, không vào liên kết, không đưa lên GitHub.</p><p id="oBao" class="do" role="alert"></p><div class="cuoi">${co ? '<button class="nut xoa" type="button" id="xoaKey">Xóa key</button>' : ''}<button class="nut" type="button" data-h="dong">Đóng</button><button class="nut chinh">Kiểm tra và dùng key</button></div></form>`);
  if ($('xoaKey')) $('xoaKey').onclick = () => { ghiKey(''); AI.dsmh = []; $('hop').close(); bao('Đã xóa key khỏi trình duyệt này.'); };
  $('fKey').onsubmit = async e => { e.preventDefault(); e.stopPropagation(); const v = $('oKey').value.trim() || co, nut = e.target.querySelector('.chinh'); if (!v) { $('oBao').textContent = 'Chưa dán key.'; return; } nut.disabled = true; nut.textContent = 'Đang kiểm tra…'; try { AI.dsmh = await dsMoHinh(v); if (!AI.dsmh.length) throw new LoiAI('Key này chưa dùng được mô hình soạn văn bản nào.'); AI.mh = ''; ghiKey(v, $('nhoKey').checked || !$('oKey').value.trim() && !!doc0()); if (sau) sau(); else { $('hop').close(); bao('Key dùng được.'); } } catch (x) { $('oBao').textContent = x.message; nut.disabled = false; nut.textContent = 'Kiểm tra và dùng key'; } };
}
const doc0 = () => { try { return localStorage.getItem(KHOA_KEY); } catch { return ''; } };
async function moAI(ma, nhom) {
  const dich = [khoaMon(), ma, nhom?.cau[0].ma].join(); if (AI.dich !== dich) AI.kq = []; AI.dich = dich; AI.ma = ma; AI.nhom = nhom; AI.loi = AI.tien = ''; const mo2 = () => veAI();
  if (!layKey()) return hopKey(mo2); veAI(); if (!AI.dsmh.length) try { AI.dsmh = await dsMoHinh(layKey()); veAI(); } catch (e) { AI.loi = e.message; veAI(); }
}
/* Các lượt gọi: một câu, một bài đọc, hoặc mọi câu còn trống (mỗi lượt tối đa sáu câu). */
function luotAI() {
  if (AI.nhom) return [{ ds: AI.nhom.cau.map(x => x.ma), nhom: AI.nhom }]; if (AI.ma) return [{ ds: [AI.ma] }];
  const G = nhomBo(D, rieng()), trong = x => !xong(D.ch[x.ma], x.d), r = G.filter(g => g.cau.every(trong)).map(g => ({ ds: g.cau.map(x => x.ma), nhom: g })), le = K().cau.filter(x => trong(x) && !G.some(g => g.cau.some(z => z.ma === x.ma))).map(x => x.ma);
  for (let i = 0; i < le.length; i += 6) r.push({ ds: le.slice(i, i + 6) }); return r;
}
const dapCau = (c, x) => x.d === 'I' ? `<div class="pa2">${c.pa.map((p, i) => `<span${i === c.da ? ' class="dung"' : ''}>${CHU[i]}. ${htmlDong(p)}</span>`).join('')}</div>` : x.d === 'II' ? c.y.map((y, i) => `<p>${YY[i]}) ${htmlDong(y.t)} <span class="dung">${y.d ? 'Đúng' : 'Sai'}</span></p>`).join('') : x.d === 'III' ? `<p>Đáp số: <span class="dung">${E(c.da)}</span></p>` : `<ul>${(c.hdc || c.buoc.map(t => ({ t }))).map(h => `<li>${htmlChu(h.t)}${h.p ? ` (${E(h.p)} điểm)` : ''}</li>`).join('')}</ul>`;
function veAI() {
  const x = AI.ma && K().cau.find(z => z.ma === AI.ma), L = AI.luot || luotAI(), tong = L.reduce((t, l) => t + l.ds.length, 0), ch = AI.chay;
  const dau = AI.nhom ? `Soạn văn bản và ${tong} câu hỏi` : x ? `Soạn câu ${x.ma}, ${[...new Set(x.y.map(y => MUC[y.muc]))].join(', ')}` : `Soạn ${tong} câu còn trống`;
  const the = AI.kq.map((k, i) => { const z = k.bo ? null : K().cau.find(q => q.ma === k.ma); return `<div class="kq"><p class="phu"><b>${k.bo ? E(k.bo.ten) : `${k.ma}, ${E(TD[z.d])}, ${[...new Set(z.y.map(y => MUC[y.muc]))].join(', ')}`}</b></p>${k.bo ? `<div class="vb">${htmlChu(k.bo.nl)}</div>${k.bo.kb ? `<details><summary>Lời bài nghe</summary><p>${htmlChu(k.bo.kb)}</p></details>` : ''}${k.bo.cau.map(q => `<div class="c1"><p>${htmlChu(q.c.de)}</p>${dapCau(q.c, q)}</div>`).join('')}` : `<p>${htmlChu(k.c.de)}</p>${dapCau(k.c, z)}${k.c.gi ? `<p class="phu">Lời giải: ${htmlChu(k.c.gi)}</p>` : ''}`}<div class="dm"><button type="button" class="nut" data-k="de,${i}" ${k.de ? 'disabled' : ''}>${k.de ? 'Đã đưa vào đề' : 'Đưa vào đề'}</button><button type="button" class="nut" data-k="nh,${i}" ${k.nh ? 'disabled' : ''}>${k.nh ? 'Đã cất vào ngân hàng' : 'Cất vào ngân hàng'}</button><button type="button" class="nut xoa" data-k="bo,${i}">Bỏ câu này</button></div></div>`; }).join('');
  const cuon = $('kqAI')?.scrollTop || 0;
  hop(`<form method="dialog" id="fAI"><h2>${dau}</h2>${x ? `<div class="yc">${[...new Map(x.y.map(y => [y.muc + y.yc.join(), y])).values()].map(y => `<p>${E(y.bai.replace(/\.\s*$/, ''))}. <b>${MUC[y.muc]}:</b> ${E(y.yc.join(' ') || 'chưa có yêu cầu cần đạt')}</p>`).join('')}</div>` : ''}
  <div class="tt"><label>Mô hình<select id="aiMH" ${ch ? 'disabled' : ''}><option value="">Tự chọn</option>${AI.dsmh.slice(0, 12).map(m => `<option value="${E(m.ma)}"${m.ma === AI.mh ? ' selected' : ''}>${E(m.ten)}</option>`).join('')}</select></label>${AI.nhom ? '' : `<label>Số câu để chọn cho mỗi ô<select id="aiN" ${ch ? 'disabled' : ''}>${[1, 2, 3, 5].map(n => `<option${n === AI.n ? ' selected' : ''}>${n}</option>`).join('')}</select></label>`}</div>
  <label class="nh">Yêu cầu riêng, có thể bỏ trống<textarea id="aiThem" style="min-height:62px" ${ch ? 'disabled' : ''} placeholder="Ví dụ: lấy bối cảnh ở Nghệ An, số liệu tính ra kết quả nguyên">${E(AI.them)}</textarea></label>
  ${AI.loi ? `<p class="do" role="alert">${E(AI.loi)}</p>` : ''}${ch ? `<p class="phu" role="status">${E(AI.tien)}</p>` : ''}
  ${the ? `<div id="kqAI" class="kq-ds">${the}</div><p class="phu">AI có thể ra sai đáp án. Thầy cô tự giải lại trước khi đưa vào đề hoặc cất vào ngân hàng.</p>` : ch ? '' : '<p class="phu">Không dùng để soạn đề chính thức chưa thi: với gói miễn phí, Google có thể dùng nội dung gửi lên để cải tiến sản phẩm. Không nhập tên, điểm của học sinh.</p>'}
  <div class="cuoi"><button class="nut" type="button" id="doiKey" ${ch ? 'disabled' : ''}>Đổi key</button><button class="nut" type="button" data-h="dong">Đóng</button>${ch ? '<button class="nut xoa" type="button" id="dungAI">Dừng</button>' : `<button class="nut chinh" ${tong ? '' : 'disabled'}>${AI.kq.length ? 'Soạn thêm' : 'Soạn'}</button>`}</div></form>`);
  if ($('kqAI')) $('kqAI').scrollTop = cuon;
  $('fAI').onsubmit = e => { e.preventDefault(); e.stopPropagation(); chayAI(); }; $('doiKey').onclick = () => hopKey(veAI); if ($('dungAI')) $('dungAI').onclick = () => AI.chay?.abort();
  $('aiThem').oninput = e => { AI.them = e.target.value; }; $('aiMH').onchange = e => { AI.mh = e.target.value; }; if ($('aiN')) $('aiN').onchange = e => { AI.n = +e.target.value; };
  $('fAI').querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { const [k, i] = b.dataset.k.split(','), q = AI.kq[i]; if (k === 'bo') AI.kq.splice(i, 1); if (k === 'de') duaVao(q); if (k === 'nh') { const z = q.bo || thanhCau(K().cau.find(v => v.ma === q.ma), q.c), n = catNH(structuredClone(z)); q.nh = 1; if (q.bo) q.trongNH = 1; bao(n ? `Đã cất. Ngân hàng của tôi có ${n} câu môn này.` : 'Trình duyệt không cho lưu lâu dài. Dùng mục Lưu ngân hàng của tôi thành tệp.'); veBuoc(); } veAI(); }; });
}
function duaVao(q) {
  doi(() => { D.mau = 0; if (q.bo) { const g = nhomBo(D, [...rieng(), q.bo]).find(z => z.cau[0].ma === AI.nhom?.cau[0].ma || gonBai(z.bai) === gonBai(q.bo.bai)); datBo(D, g, q.bo); } else { D.ch[q.ma] = structuredClone(q.c); delete D.soat[q.ma]; } });
  if (!q.bo) AI.kq.forEach(z => { if (z.ma === q.ma) z.de = 0; }); q.de = 1; bao(q.bo ? 'Đã đưa văn bản và câu hỏi vào đề.' : `Đã đưa vào câu ${q.ma}.`);
}
async function chayAI() {
  AI.loi = ''; AI.luot = luotAI(); if (!AI.luot.length) { AI.luot = null; return; } const ct = AI.chay = new AbortController(), key = layKey(), hen = setTimeout(() => ct.abort(), 300000); let xongN = 0;
  try {
    if (!AI.dsmh.length) AI.dsmh = await dsMoHinh(key, ct.signal);
    for (const l of AI.luot) {
      AI.tien = `Gemini đang soạn, lượt ${++xongN} trên ${AI.luot.length}. Mỗi lượt có thể mất đến một, hai phút.`; veAI();
      const thu = AI.mh ? [AI.mh] : AI.dsmh.slice(0, 4).map(m => m.ma); let loi;
      for (const mh of thu) { try { AI.kq.push(...await soanAI(D, { key, mh, ds: l.ds, n: AI.n, them: AI.them, nhom: l.nhom, tin: ct.signal })); loi = null; if (!AI.mh) AI.dsmh.sort((a, b) => (b.ma === mh) - (a.ma === mh)); break; } catch (e) { loi = e; if (!['luot', 'mohinh', 'tai'].includes(e.ma)) break; } }
      if (loi) throw loi; if (ct.signal.aborted) break;
    }
  } catch (e) { AI.loi = e instanceof LoiAI ? e.message : 'Có lỗi khi đọc kết quả. Thử lại lần nữa.'; if (!(e instanceof LoiAI)) console.error(e); }
  clearTimeout(hen); AI.chay = null; AI.luot = null; if ($('hop').open && $('fAI')) veAI(); else if (AI.kq.length) bao('Gemini đã soạn xong. Bấm lại nút Soạn bằng AI để xem.');
}
$('hop').addEventListener('close', () => { AI.chay?.abort(); });

/* ---------- mở trang ---------- */
function bat(d) {
  try { const c = d?.D || JSON.parse(localStorage.getItem(KHOA)); if (c?.v === 1 && c.mt && c.ch) D = moiKieu(c); } catch {}
  if (!D) D = deMau(); if (d?.buoc) { buoc = d.buoc; mo = d.mo; } ve();
  const m = /^#de=([\w-]+)/.exec(location.hash); if (m) { history.replaceState(null, '', location.pathname + location.search); giai(m[1]).then(s => nhan(JSON.parse(s))).catch(() => bao('Liên kết ma trận bị thiếu hoặc hỏng.')); }
}
const nong = window.claude?.hot; nong?.snapshot(() => ({ D, buoc, mo })); if (nong?.ready) nong.ready(bat); else bat(nong?.data);
if (window.claude?.use) { $('in').hidden = true; window.claude.use('downloads').then(t => { tai = t; }); }
}
