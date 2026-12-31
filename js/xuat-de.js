/* Xuất Word: đề (đề gốc hoặc các mã đề), đáp án và hướng dẫn chấm, bảng đối chiếu. Công thức xuất thành công thức của Word. */
'use strict';
const WE = {
  chay: (s, { b, i, u, sz } = {}) => s === '' ? '' : `<w:r><w:rPr>${b ? '<w:b/><w:bCs/>' : ''}${i ? '<w:i/><w:iCs/>' : ''}${u ? '<w:u w:val="single"/>' : ''}${sz ? `<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/>` : ''}</w:rPr><w:t xml:space="preserve">${thoatX(s)}</w:t></w:r>`,
  dong: (s, o = {}) => tachDong(s).map(x => x.toan != null ? raOMML(x.toan) : WE.chay(x.s, { ...o, b: o.b || x.b, u: x.u })).join(''),
  p: (x, { gian, jc, truoc = 0, sau = 0, giu, ngat, tab, thut, vien } = {}) => `<w:p><w:pPr>${giu ? '<w:keepNext/>' : ''}<w:keepLines/>${ngat ? '<w:pageBreakBefore/>' : ''}${vien ? '<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="000000"/></w:pBdr>' : ''}${tab ? `<w:tabs>${tab.map(t => `<w:tab w:val="left" w:pos="${t}"/>`).join('')}</w:tabs>` : ''}<w:spacing w:before="${truoc}" w:after="${sau}"${gian ? ` w:line="${gian}" w:lineRule="auto"` : ''}/>${thut ? `<w:ind w:left="${thut}"/>` : ''}${jc ? `<w:jc w:val="${jc}"/>` : ''}</w:pPr>${x}</w:p>`,
  tab: '<w:r><w:tab/></w:r>',
  o: (nd, w, { gop, nen, giua, doc } = {}) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${gop ? `<w:gridSpan w:val="${gop}"/>` : ''}${doc ? `<w:vMerge${doc === 1 ? ' w:val="restart"' : ''}/>` : ''}${nen ? `<w:shd w:val="clear" w:color="auto" w:fill="${nen}"/>` : ''}<w:vAlign w:val="${giua ? 'center' : 'top'}"/></w:tcPr>${nd || '<w:p/>'}</w:tc>`,
  bang: (hang, cot, vien = 1, lui) => `<w:tbl><w:tblPr><w:tblW w:w="${cot.reduce((a, b) => a + b)}" w:type="dxa"/>${lui == null ? '<w:jc w:val="center"/>' : `<w:tblInd w:w="${lui}" w:type="dxa"/>`}<w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(c => `<w:${c} w:val="${vien ? 'single' : 'nil'}" w:sz="4" w:space="0" w:color="000000"/>`).join('')}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="${lui == null ? 80 : 0}" w:type="dxa"/><w:right w:w="${lui == null ? 80 : 0}" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${cot.map(c => `<w:gridCol w:w="${c}"/>`).join('')}</w:tblGrid>${hang.map(h => `<w:tr><w:trPr><w:cantSplit/>${h.dau ? '<w:tblHeader/>' : ''}</w:trPr>${h.o.join('')}</w:tr>`).join('')}</w:tbl>`,
};
const NS_W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
const RONG_DE = 10065; /* bề rộng chữ, A4 dọc, lề trái 2 cm, lề phải 1,25 cm như đề gốc */
function goiWord() {
  const anh = [], chan = [];
  return {
    than: [],
    anh(a) { const n = anh.push(a), w = Math.min(a.w, 480), h = Math.round(a.h * w / a.w), cx = w * 9525, cy = h * 9525; return WE.p(`<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${n}" name="Hinh ${n}"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${n}" name="Hinh ${n}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rA${n}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`, { jc: 'center', truoc: 60, sau: 60, giu: 1 }); },
    phanMuc(chu, ngang) { const n = chan.push([chu, ngang ? 14800 : RONG_DE]); return `<w:sectPr><w:footerReference w:type="default" r:id="rC${n}"/><w:pgSz ${ngang ? 'w:w="16838" w:h="11906" w:orient="landscape"' : 'w:w="11906" w:h="16838"'}/>${ngang ? '<w:pgMar w:top="850" w:right="992" w:bottom="850" w:left="992" w:header="400" w:footer="450" w:gutter="0"/>' : '<w:pgMar w:top="1247" w:right="707" w:bottom="1134" w:left="1134" w:header="709" w:footer="567" w:gutter="0"/>'}<w:pgNumType w:start="1"/></w:sectPr>`; },
    dong(cuoi) {
      const D = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', C = 'application/vnd.openxmlformats-officedocument.wordprocessingml.';
      const truong = t => `<w:r><w:rPr><w:sz w:val="26"/><w:szCs w:val="26"/></w:rPr><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:rPr><w:sz w:val="26"/><w:szCs w:val="26"/></w:rPr><w:instrText xml:space="preserve"> ${t} </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:rPr><w:sz w:val="26"/><w:szCs w:val="26"/></w:rPr><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>`;
      const tep = {
        '[Content_Types].xml': `${D}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="${C}document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${C}styles+xml"/>${chan.map((_, i) => `<Override PartName="/word/footer${i + 1}.xml" ContentType="${C}footer+xml"/>`).join('')}</Types>`,
        '_rels/.rels': `${D}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="word/document.xml"/></Relationships>`,
        'word/document.xml': `${D}<w:document ${NS_W}><w:body>${this.than.join('')}${cuoi}</w:body></w:document>`,
        'word/styles.xml': `${D}<w:styles ${NS_W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="vi-VN"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="${this.gian || 276}" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>`,
        'word/_rels/document.xml.rels': `${D}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/styles" Target="styles.xml"/>${chan.map((_, i) => `<Relationship Id="rC${i + 1}" Type="${R}/footer" Target="footer${i + 1}.xml"/>`).join('')}${anh.map((a, i) => `<Relationship Id="rA${i + 1}" Type="${R}/image" Target="media/hinh${i + 1}.${a.k}"/>`).join('')}</Relationships>`,
      };
      chan.forEach(([t, rong], i) => { tep[`word/footer${i + 1}.xml`] = `${D}<w:ftr ${NS_W}><w:p><w:pPr><w:pBdr><w:top w:val="single" w:sz="6" w:space="1" w:color="auto"/></w:pBdr><w:tabs><w:tab w:val="right" w:pos="${rong}"/></w:tabs></w:pPr>${WE.chay(t, { sz: 26 })}${WE.tab}${WE.chay('Trang ', { sz: 26 })}${truong('PAGE')}${WE.chay('/', { sz: 26 })}${truong('SECTIONPAGES')}</w:p></w:ftr>`; });
      anh.forEach((a, i) => { tep[`word/media/hinh${i + 1}.${a.k}`] = Uint8Array.from(atob(a.b), c => c.charCodeAt(0)); });
      return goiZip(tep);
    },
  };
}
function goiZip(tep) {
  const T = goiZip.T ||= Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n; });
  const crc = b => { let c = -1; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; }, ma = new TextEncoder(), phan = [], muc = []; let vt = 0;
  const so = (...a) => { const d = new DataView(new ArrayBuffer(a.reduce((t, [, n]) => t + n, 0))); let i = 0; for (const [v, n] of a) { n === 2 ? d.setUint16(i, v, true) : d.setUint32(i, v, true); i += n; } return new Uint8Array(d.buffer); };
  for (const [ten, nd] of Object.entries(tep)) {
    const t = ma.encode(ten), b = typeof nd === 'string' ? ma.encode(nd) : nd, c = crc(b), chung = [[20, 2], [0x800, 2], [0, 2], [0, 2], [0x5B21, 2], [c, 4], [b.length, 4], [b.length, 4], [t.length, 2], [0, 2]];
    phan.push(so([0x04034b50, 4], ...chung), t, b); muc.push(so([0x02014b50, 4], [20, 2], ...chung, [0, 2], [0, 2], [0, 2], [0, 4], [vt, 4]), t); vt += 30 + t.length + b.length;
  }
  const cd = muc.reduce((a, x) => a + x.length, 0), n = Object.keys(tep).length;
  return new Blob([...phan, ...muc, so([0x06054b50, 4], [0, 2], [0, 2], [n, 2], [n, 2], [cd, 4], [vt, 4], [0, 2])], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}
/* Số cột xếp bốn phương án: đo bằng số kí tự sau khi bỏ lệnh LaTeX. */
const doDai = s => String(s).replace(/\\(frac|dfrac)\{([^}]*)\}\{([^}]*)\}/g, (_, __, a, b) => a.length > b.length ? a : b).replace(/\\[a-zA-Z]+/g, 'x').replace(/[${}*]/g, '').length;
const soCot = pa => { const m = Math.max(...pa.map(doDai)); return m <= 17 ? 4 : m <= 40 ? 2 : 1; };

function dauDe2(D, ma) {
  const t = D.tt, w = [4821, 6378], g = (s, o) => WE.p(WE.chay(s, o), { jc: 'center', gian: 276 }), L = ben => dongDau(D, ben, ma).map(x => g(x.s, { b: x.b, i: x.i, u: x.u })).join('');
  return WE.bang([{ o: [WE.o(ma === null ? g(t.so) + g(t.truong, { b: 1, u: 1 }) : L('trai'), w[0]),
    WE.o(ma === null ? g('ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM', { b: 1 }) + dongDau(D, 'phai').slice(0, 2).map(x => g(x.s, { b: x.b, i: x.i, u: x.u })).join('') : L('phai'), w[1])] }], w, 0, -572);
}
const dongHet = s => tachDong(s).map(x => WE.chay(x.s, { b: x.b, i: !x.b })).join('');
function wordDe(D, ds) {
  const G = goiWord(); let cuoi = ''; G.gian = 312;
  ds.forEach((d, n) => {
    const T = G.than, md = d.ma || maMot(D), nhan = md ? `Mã đề ${md}` : '';
    T.push(dauDe2(D, d.ma), WE.p(WE.chay(D.tt.dongTS ?? KIEU_DE.dongTS), { truoc: 200, sau: 60 }));
    for (const p of d.phan) {
      const lech = lechSo(D, d.phan, p.so), hd = huongDanPhan(D, p);
      T.push(WE.p(WE.chay(tieuPhan(D, p), { b: 1 }), { giu: 1, jc: 'center' }), ...(hd.trim() ? [WE.p(WE.dong(hd, { i: 1 }), { giu: 1, jc: 'both' })] : []));
      for (const q of p.cau) {
        if (q.nl) theoSo(q.nl, q.c.dien ? lech : 0).split('\n').forEach((l, i, a) => T.push(l.trim() ? WE.p(WE.dong(l), { truoc: i ? 0 : 80, jc: /^\*\*[^*]+\*\*$/.test(l) ? 'center' : 'both', giu: i < 2 }) : WE.p('')));
        const L = cauIn(D, q).split('\n'), diem = q.x.d === 'TL' ? ` (${vnd(q.x.diem)} điểm)` : '';
        L.forEach((l, i) => T.push(WE.p((i ? '' : WE.chay(`Câu ${q.so + lech}.${diem} `, { b: 1 })) + WE.dong(l), { jc: 'both', giu: q.x.d !== 'III' && q.x.d !== 'TL' || i < L.length - 1 })));
        if (q.c.anh) T.push(G.anh(q.c.anh));
        if (q.x.d === 'I') { const pa = q.tt.map(i => q.c.pa[i]), k = soCot(pa), w = RONG_DE / k; for (let i = 0; i < 4; i += k) T.push(WE.p(pa.slice(i, i + k).map((x, j) => (j ? WE.tab : '') + WE.chay(CHU[i + j] + '. ', { b: 1 }) + WE.dong(chamCuoi(D, x))).join(''), { tab: Array.from({ length: k - 1 }, (_, j) => Math.round(w * (j + 1))), giu: i + k < 4 })); }
        if (q.x.d === 'II') q.tt.forEach((i, j) => T.push(WE.p(WE.chay(YY[j] + ') ') + WE.dong(q.c.y[i]?.t || ''), { jc: 'both', giu: j < 3 })));
      }
    }
    T.push(WE.p(''), WE.p(dongHet(D.tt.het ?? KIEU_DE.het), { jc: 'center' }), ...(D.tt.cuoi ?? KIEU_DE.cuoi).split('\n').filter(x => x.trim()).map(x => WE.p(WE.chay(x, { i: 1 }))));
    const s = G.phanMuc(nhan); if (n < ds.length - 1) T.push(`<w:p><w:pPr>${s}</w:pPr></w:p>`); else cuoi = s;
  });
  return G.dong(cuoi);
}
const tieuPhan = (D, p) => `PHẦN ${p.so}. ${tenPhan(D, p).toLocaleUpperCase('vi')}${D.tt.inDiem ? ` (${vnd(cg(p.cau, q => (q.x || q).diem))} điểm)` : ''}`;
/* Câu (n) thuộc một bài điền chỗ trống: câu đầu của bài giữ dấu dien. */
const dienCua = (D, q) => /^\(\d+\)$/.test(q.c.de) && khungDe(D.mt).cau.some(x => x.phan === q.x.phan && x.y[0].bai === q.x.y[0].bai && D.ch[x.ma]?.dien);
/* Câu điền chỗ trống chỉ cần số câu; câu trả lời ngắn thêm chỗ ghi đáp án. */
const cauIn = (D, q) => dienCua(D, q) ? q.x.d === 'I' ? '' : '........................................' : q.c.de;
/* Bảng đáp án các mã đề của một phần: mỗi dòng một mã. */
function bangDapAn(ds, so, D0) {
  const co = ds.length > 1 ? ds.slice(1) : ds, p = co[0].phan.find(x => x.so === so), n = p.cau.length;
  return { ten: p.ten, lech: lechSo(D0, co[0].phan, so), d: p.cau[0].x.d, n, hang: co.map(d => [d.ma || 'Đề', ...d.phan.find(x => x.so === so).cau.map(dapAn)]) };
}
function wordDapAn(D, ds, loiGiai) {
  const G = goiWord(), T = G.than, K = khungDe(D.mt), M = (s, o) => WE.p(WE.chay(s, { b: 1 }), { truoc: 160, sau: 60, giu: 1, ...o }), g = (s, w, o = {}) => WE.o(WE.p(WE.chay(String(s), { b: o.b, sz: 23 }), { jc: 'center' }), w, { giua: 1, nen: o.nen });
  T.push(dauDe2(D, null), M('I. CÁCH CHO ĐIỂM')); cachCham(D, K).forEach(s => T.push(WE.p(WE.chay('- ' + s), { jc: 'both' })));
  T.push(M('II. ĐÁP ÁN PHẦN TRẮC NGHIỆM'));
  for (const p of K.phan) {
    if (p.cau.every(x => x.d === 'TL')) continue; const b = bangDapAn(ds, p.so, D), moi = b.d === 'I' ? 10 : b.d === 'II' ? 4 : 6;
    T.push(M(`Phần ${p.so}. ${tenPhan(D, p)}`));
    for (let i = 0; i < b.n; i += moi) { const k = Math.min(moi, b.n - i), w = [1500, ...Array(k).fill(Math.floor(8400 / k))]; T.push(WE.bang([{ dau: 1, o: [g(ds.length > 1 ? 'Mã đề' : 'Câu', w[0], { b: 1, nen: 'E7ECF4' }), ...Array.from({ length: k }, (_, j) => g(`${ds.length > 1 ? 'Câu ' : ''}${i + j + 1 + b.lech}`, w[1], { b: 1, nen: 'E7ECF4' }))] }, ...b.hang.map(h => ({ o: [g(ds.length > 1 ? h[0] : 'Đáp án', w[0], { b: 1 }), ...h.slice(1 + i, 1 + i + k).map(x => g(x, w[1]))] }))], w), WE.p('', { sau: 40 })); }
  }
  const tl = K.cau.filter(x => x.d === 'TL');
  if (tl.length) {
    T.push(M('III. HƯỚNG DẪN CHẤM PHẦN TỰ LUẬN')); const w = [1100, 7600, 1200], h = [{ dau: 1, o: ['Câu', 'Nội dung', 'Điểm'].map((x, i) => g(x, w[i], { b: 1, nen: 'E7ECF4' })) }];
    tl.forEach(x => { const c = D.ch[x.ma]; c.hdc.forEach((z, i) => h.push({ o: [WE.o(i ? '' : WE.p(WE.chay(`Câu ${x.so}`, { b: 1 }), { jc: 'center' }) + WE.p(WE.chay(`${vnd(x.diem)} điểm`, { i: 1, sz: 22 }), { jc: 'center' }), w[0], { doc: i ? 2 : 1 }), WE.o(z.t.split('\n').map(l => WE.p(WE.dong(l))).join(''), w[1]), g(vnd(docSo(z.p)), w[2])] })); });
    T.push(WE.bang(h, w), WE.p(''));
  }
  if (loiGiai) { T.push(M('IV. LỜI GIẢI PHẦN TRẮC NGHIỆM, THEO ĐỀ GỐC')); K.cau.filter(x => x.d !== 'TL' && D.ch[x.ma]?.gi).forEach(x => T.push(WE.p(WE.chay(`Câu ${x.so + lechSo(D, K.phan, x.phan)}. `, { b: 1 }) + WE.dong(D.ch[x.ma].gi.replace(/\n/g, ' ')), { jc: 'both', truoc: 30 }))); }
  const kb = K.cau.filter(x => D.ch[x.ma]?.kb); if (kb.length) { T.push(M(`${loiGiai ? 'V' : 'IV'}. LỜI BÀI NGHE`)); kb.forEach(x => { T.push(M(`Dùng cho các câu từ câu ${x.so + lechSo(D, K.phan, x.phan)}`)); D.ch[x.ma].kb.split('\n').forEach(l => T.push(WE.p(WE.dong(l), { jc: 'both' }))); }); }
  return G.dong(G.phanMuc('Đáp án và hướng dẫn chấm'));
}
function wordDoiChieu(D, ds) {
  const G = goiWord(), T = G.than, K = khungDe(D.mt), ma = ds.slice(1), w = [900, 1900, 1150, 2500, 0, 1050, 900]; w[4] = 14800 - cg(w) - (ma.length ? 1900 : 0); if (ma.length) w.push(1900);
  const g = (s, i, o = {}) => WE.o(String(s).split('\n').map(l => WE.p(WE.chay(l, { b: o.b, sz: 22 }), { jc: o.trai ? undefined : 'center' })).join(''), w[i], { nen: o.nen, giua: 1 }), h = [{ dau: 1, o: ['Mã câu', 'Dạng câu', 'Mức độ', 'Bài', 'Yêu cầu cần đạt', 'Đáp án', 'Điểm', ...(ma.length ? ['Vị trí trong các mã đề'] : [])].map((x, i) => g(x, i, { b: 1, nen: 'E7ECF4' })) }];
  K.cau.forEach(x => { const c = D.ch[x.ma]; (x.d === 'II' ? x.y : [null]).forEach((y, i) => { const z = y || x.y[0]; h.push({ o: [g(`${x.ma}${y ? YY[i] : ''}${!i && x.so + lechSo(D, K.phan, x.phan) !== +/(\d+)$/.exec(x.ma)?.[1] ? `\n(câu ${x.so + lechSo(D, K.phan, x.phan)})` : ''}`, 0, { b: 1 }), g(TD[x.d], 1), g(y ? MUC[y.muc] : [...new Set(x.y.map(k => MUC[k.muc]))].join(', '), 2), g(z.bai, 3, { trai: 1 }), g((y ? y.yc : [...new Set(x.y.flatMap(k => k.yc))]).join('\n') || '[cần bổ sung]', 4, { trai: 1 }), g(x.d === 'I' ? CHU[c.da] || '?' : x.d === 'II' ? c.y[i]?.d == null ? '?' : c.y[i].d ? 'Đúng' : 'Sai' : x.d === 'III' ? c.da || '?' : 'HDC', 5), g(vnd(y ? y.diem : x.diem), 6), ...(ma.length ? [g(i ? '' : ma.map(d => { const q = d.phan.find(p => p.so === x.phan).cau.find(q => q.goc === x.ma); return `${d.ma}: câu ${q.so + lechSo(D, d.phan, x.phan)}`; }).join('\n'), 7)] : [])] }); }); });
  h.push({ o: [WE.o(WE.p(WE.chay('Tổng cộng', { b: 1, sz: 22 })), cg(w.slice(0, 6)), { gop: 6 }), g(vnd(cg(K.cau, x => x.diem)), 6, { b: 1 }), ...(ma.length ? [g('', 7)] : [])] });
  T.push(WE.p(WE.chay(`BẢNG ĐỐI CHIẾU ĐỀ VỚI MA TRẬN VÀ BẢN ĐẶC TẢ`, { b: 1, sz: 28 }), { jc: 'center' }), WE.p(WE.chay(`${D.tt.ky}, môn ${D.tt.mon} ${D.tt.lop}, năm học ${D.tt.nam}`), { jc: 'center', sau: 120 }), WE.bang(h, w), WE.p(WE.chay('Người ra đề: ..............................          Người phản biện: ..............................          Tổ trưởng: ..............................'), { truoc: 300, jc: 'center' }));
  return G.dong(G.phanMuc('Bảng đối chiếu', 1));
}

/* ---------- Bản xem trước ---------- */
function htmlDe(D, d) {
  const md = d.ma || maMot(D), L = ben => dongDau(D, ben, md).map(x => `<p>${x.s ? `${x.b ? '<b>' : ''}${x.i ? '<i>' : ''}${x.u ? '<u>' : ''}${thoatX(x.s)}${x.u ? '</u>' : ''}${x.i ? '</i>' : ''}${x.b ? '</b>' : ''}` : '&nbsp;'}</p>`).join('');
  const h = [`<div class="dd" data-dau title="Bấm để sửa đầu đề"><div>${L('trai')}</div><div>${L('phai')}</div></div><p class="hoten">${thoatX(D.tt.dongTS ?? KIEU_DE.dongTS)}</p>`];
  for (const p of d.phan) {
    const lech = lechSo(D, d.phan, p.so), hd = huongDanPhan(D, p);
    h.push(`<p class="ph giua"><b>${thoatX(tieuPhan(D, p))}</b></p>${hd.trim() ? `<p><i>${htmlDong(hd)}</i></p>` : ''}`);
    for (const q of p.cau) {
      const c = q.c, trong = !c.de.trim();
      if (q.nl) h.push(`<div class="nl" data-ma="${q.goc}">${theoSo(q.nl, c.dien ? lech : 0).split('\n').map(l => l.trim() ? `<p${/^\*\*[^*]+\*\*$/.test(l) ? ' class="giua"' : ''}>${htmlDong(l)}</p>` : '<p>&nbsp;</p>').join('')}</div>`);
      h.push(`<div class="cq${trong ? ' trong' : ''}" data-ma="${q.goc}"><p><b>Câu ${q.so + lech}.${q.x.d === 'TL' ? ` (${vnd(q.x.diem)} điểm)` : ''}</b> ${trong ? '<i>chưa viết</i>' : htmlChu(cauIn(D, q))}</p>${c.anh ? `<img src="data:image/${c.anh.k};base64,${c.anh.b}" width="${Math.min(c.anh.w, 480)}" alt="Hình của câu ${q.so}">` : ''}`);
      if (q.x.d === 'I' && !trong) { const pa = q.tt.map(i => c.pa[i]); h.push(`<div class="pa c${soCot(pa)}">${pa.map((x, i) => `<span><b>${CHU[i]}.</b> ${htmlDong(chamCuoi(D, x))}</span>`).join('')}</div>`); }
      if (q.x.d === 'II' && !trong) h.push(`<div class="yy">${q.tt.map((i, j) => `<p>${YY[j]}) ${htmlDong(c.y[i]?.t || '')}</p>`).join('')}</div>`);
      h.push('</div>');
    }
  }
  h.push(`<div class="het"><p class="giua"><i>${htmlDong(D.tt.het ?? KIEU_DE.het)}</i></p>${(D.tt.cuoi ?? KIEU_DE.cuoi).split('\n').filter(x => x.trim()).map(x => `<p><i>${thoatX(x)}</i></p>`).join('')}</div>`); return h.join('');
}
function htmlDapAn(D, ds) {
  const K = khungDe(D.mt), h = [`<p class="tde"><b>ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM</b><br>${thoatX(D.tt.ky)}, môn ${thoatX(D.tt.mon)} ${thoatX(D.tt.lop)}, năm học ${thoatX(D.tt.nam)}</p><p><b>I. Cách cho điểm</b></p>${cachCham(D, K).map(s => `<p>- ${thoatX(s)}</p>`).join('')}<p class="ph"><b>II. Đáp án phần trắc nghiệm</b></p>`];
  for (const p of K.phan) { if (p.cau.every(x => x.d === 'TL')) continue; const b = bangDapAn(ds, p.so, D); h.push(`<p class="ph"><b>Phần ${p.so}. ${thoatX(tenPhan(D, p))}</b></p><div class="cuon"><table><tr><th>${ds.length > 1 ? 'Mã đề' : 'Câu'}</th>${Array.from({ length: b.n }, (_, i) => `<th>${i + 1 + b.lech}</th>`).join('')}</tr>${b.hang.map(r => `<tr><th>${ds.length > 1 ? r[0] : 'Đáp án'}</th>${r.slice(1).map(x => `<td${x.includes('?') ? ' class="thieu"' : ''}>${thoatX(x)}</td>`).join('')}</tr>`).join('')}</table></div>`); }
  const tl = K.cau.filter(x => x.d === 'TL'); if (tl.length) h.push(`<p class="ph"><b>III. Hướng dẫn chấm phần tự luận</b></p><table class="hdc"><tr><th>Câu</th><th>Nội dung</th><th>Điểm</th></tr>${tl.map(x => { const c = D.ch[x.ma]; return c.hdc.map((z, i) => `<tr>${i ? '' : `<th rowspan="${c.hdc.length}">Câu ${x.so}<br><i>${vnd(x.diem)} điểm</i></th>`}<td>${htmlChu(z.t) || '<i>chưa viết</i>'}</td><td>${z.p ? vnd(docSo(z.p)) : ''}</td></tr>`).join(''); }).join('')}</table>`);
  const kb = K.cau.filter(x => D.ch[x.ma]?.kb); if (kb.length) h.push(`<p class="ph"><b>Lời bài nghe</b></p>${kb.map(x => `<p><b>Dùng cho các câu từ câu ${x.so + lechSo(D, K.phan, x.phan)}</b></p><p>${htmlChu(D.ch[x.ma].kb)}</p>`).join('')}`);
  return h.join('');
}
if (typeof module !== 'undefined') module.exports = { wordDe, wordDapAn, wordDoiChieu, htmlDe, htmlDapAn };
