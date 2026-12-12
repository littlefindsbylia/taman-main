/* Warnai lalu Hidup · gambar lembar cetak, cari penanda di foto, luruskan foto, pisah bagian, dan animasikan.
   Berkas ini sama persis di azd-aamt (src/cerita/lembar_hidup.js) dan taman-main (js/cerita_lembar.js). */
(function (root) {
  'use strict';
  const LW = 1000, LH = 1414;                       // ruang lembar (A4 tegak)
  const PENANDA = [[70, 70], [930, 70], [70, 1344], [930, 1344]];
  const SISI = 60;
  const BIDANG = [100, 200, 900, 1200];             // kotak gambar
  const GARIS = '#2A2024';

  // ---------- lembar cetak ----------
  function gambarLembar(ctx, lembar, opsi) {
    opsi = opsi || {};
    const s = opsi.skala || 1;
    ctx.save(); ctx.scale(s, s);
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, LW, LH);
    ctx.fillStyle = '#000';
    PENANDA.forEach(([x, y]) => ctx.fillRect(x - SISI / 2, y - SISI / 2, SISI, SISI));
    ctx.fillStyle = GARIS; ctx.textAlign = 'center';
    ctx.font = '52px "Lilita One", "Arial Black", sans-serif';
    ctx.fillText(lembar.nama, LW / 2, 118);
    ctx.font = '26px "Patrick Hand", "Comic Sans MS", sans-serif'; ctx.fillStyle = '#6B5E52';
    ctx.fillText('Warnai lalu Hidup · warnai semuanya, lalu foto dengan Taman Main', LW / 2, 160);
    ctx.setLineDash([10, 10]); ctx.strokeStyle = '#CFC6B8'; ctx.lineWidth = 2;
    ctx.strokeRect(BIDANG[0], BIDANG[1], BIDANG[2] - BIDANG[0], BIDANG[3] - BIDANG[1]); ctx.setLineDash([]);
    ctx.strokeStyle = GARIS; ctx.lineWidth = opsi.tebal || 7; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    lembar.bagian.forEach(b => ctx.stroke(new Path2D(b.d)));
    ctx.fillStyle = '#3B2F2F'; ctx.textAlign = 'left'; ctx.font = '30px "Patrick Hand", "Comic Sans MS", sans-serif';
    ctx.fillText('Nama: ______________________', 120, 1268);
    ctx.textAlign = 'right'; ctx.fillStyle = '#8A7E72'; ctx.font = '22px "Patrick Hand", sans-serif';
    ctx.fillText(opsi.merek || '@littlefindsbylia · main.littlefindsbylia.my.id', 880, 1268);
    ctx.textAlign = 'center'; ctx.fillStyle = '#A99C8E'; ctx.font = '20px "Patrick Hand", sans-serif';
    ctx.fillText('Jangan menutupi atau mewarnai kotak hitam di keempat sudut.', LW / 2, 1310);
    ctx.restore();
  }

  // ---------- cari penanda di foto ----------
  // img: HTMLImageElement/Canvas. Hasil: 4 titik [x,y] dalam piksel gambar asli (urut kiri atas, kanan atas, kiri bawah, kanan bawah) atau null
  function cariPenanda(img) {
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const k = Math.min(1, 640 / Math.max(iw, ih)), w = Math.round(iw * k), h = Math.round(ih * k);
    const c = buatKanvas(w, h), x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(img, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data, n = w * h, g = new Uint8Array(n);
    let jum = 0; for (let i = 0; i < n; i++) { const v = (d[i * 4] * 299 + d[i * 4 + 1] * 587 + d[i * 4 + 2] * 114) / 1000; g[i] = v; jum += v; }
    // ambang lokal: gelap dibanding rata-rata kotak 31x31 (citra integral)
    const I = new Float64Array((w + 1) * (h + 1));
    for (let yy = 0; yy < h; yy++) { let baris = 0; for (let xx = 0; xx < w; xx++) { baris += g[yy * w + xx]; I[(yy + 1) * (w + 1) + xx + 1] = I[yy * (w + 1) + xx + 1] + baris; } }
    const r = Math.max(8, Math.round(Math.max(w, h) / 40)), gelap = new Uint8Array(n);
    for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
      const x0 = Math.max(0, xx - r), y0 = Math.max(0, yy - r), x1 = Math.min(w, xx + r + 1), y1 = Math.min(h, yy + r + 1);
      const s = I[y1 * (w + 1) + x1] - I[y0 * (w + 1) + x1] - I[y1 * (w + 1) + x0] + I[y0 * (w + 1) + x0];
      const rata = s / ((x1 - x0) * (y1 - y0));
      gelap[yy * w + xx] = (g[yy * w + xx] < rata * 0.72 && g[yy * w + xx] < 110) ? 1 : 0;
    }
    // komponen terhubung
    const lab = new Int32Array(n), calon = []; let id = 0; const tumpuk = [];
    const minA = Math.pow(Math.min(w, h) * 0.022, 2), maksA = Math.pow(Math.min(w, h) * 0.16, 2);
    for (let i = 0; i < n; i++) {
      if (!gelap[i] || lab[i]) continue;
      id++; lab[i] = id; tumpuk.push(i);
      let a = 0, sx = 0, sy = 0, mx = w, my = h, Mx = 0, My = 0;
      while (tumpuk.length) {
        const p = tumpuk.pop(), px = p % w, py = (p / w) | 0; a++; sx += px; sy += py;
        if (px < mx) mx = px; if (px > Mx) Mx = px; if (py < my) my = py; if (py > My) My = py;
        const t = [p - 1, p + 1, p - w, p + w];
        for (let j = 0; j < 4; j++) { const q = t[j]; if (q < 0 || q >= n || lab[q] || !gelap[q]) continue; if (j < 2 && ((q / w) | 0) !== py) continue; lab[q] = id; tumpuk.push(q); }
      }
      const bw = Mx - mx + 1, bh = My - my + 1, isi = a / (bw * bh), rasio = bw / bh;
      if (a >= minA && a <= maksA && isi > 0.72 && rasio > 0.55 && rasio < 1.8) calon.push({ x: sx / a, y: sy / a, a });
    }
    if (calon.length < 4) return null;
    const pilih = [c2 => -(c2.x + c2.y), c2 => c2.x - c2.y, c2 => c2.y - c2.x, c2 => c2.x + c2.y].map(f => calon.reduce((b, c2) => f(c2) > f(b) ? c2 : b));
    if (new Set(pilih).size < 4) return null;
    const luas = pilih.map(p => p.a), rasioLuas = Math.max(...luas) / Math.min(...luas);
    if (rasioLuas > 4) return null;
    return pilih.map(p => [p.x / k, p.y / k]);
  }
  function penandaAwal(iw, ih) { const m = Math.min(iw, ih) * 0.08; return [[m, m], [iw - m, m], [m, ih - m], [iw - m, ih - m]]; }

  // ---------- homografi ----------
  function homografi(dari, ke) {
    const A = [], B = [];
    for (let i = 0; i < 4; i++) {
      const [x, y] = dari[i], [u, v] = ke[i];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); B.push(u);
      A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); B.push(v);
    }
    const h = selesaikan(A, B); h.push(1); return h;
  }
  function selesaikan(A, B) {
    const n = B.length, M = A.map((r, i) => r.concat([B[i]]));
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      [M[c], M[p]] = [M[p], M[c]];
      for (let r = 0; r < n; r++) { if (r === c) continue; const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
    }
    return M.map((r, i) => r[n] / r[i]);
  }
  // luruskan foto ke ruang lembar dengan skala s (mis. 0.6 → 600 x 848)
  function luruskan(img, titik, s) {
    s = s || 0.6;
    const W = Math.round(LW * s), H = Math.round(LH * s);
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const kk = Math.min(1, 1800 / Math.max(iw, ih)), sw = Math.round(iw * kk), sh = Math.round(ih * kk);
    const sc = buatKanvas(sw, sh), sx = sc.getContext('2d', { willReadFrequently: true }); sx.drawImage(img, 0, 0, sw, sh);
    const sd = sx.getImageData(0, 0, sw, sh).data;
    const Hm = homografi(PENANDA.map(([x, y]) => [x * s, y * s]), titik.map(([x, y]) => [x * kk, y * kk]));
    const out = buatKanvas(W, H), ox = out.getContext('2d', { willReadFrequently: true }), od = ox.createImageData(W, H), o = od.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const z = Hm[6] * x + Hm[7] * y + 1, u = (Hm[0] * x + Hm[1] * y + Hm[2]) / z, v = (Hm[3] * x + Hm[4] * y + Hm[5]) / z;
      const i = (y * W + x) * 4;
      if (u < 0 || v < 0 || u >= sw - 1 || v >= sh - 1) { o[i] = o[i + 1] = o[i + 2] = 255; o[i + 3] = 255; continue; }
      const x0 = u | 0, y0 = v | 0, fx = u - x0, fy = v - y0, j = (y0 * sw + x0) * 4, j2 = j + sw * 4;
      for (let c = 0; c < 3; c++) o[i + c] = (sd[j + c] * (1 - fx) + sd[j + 4 + c] * fx) * (1 - fy) + (sd[j2 + c] * (1 - fx) + sd[j2 + 4 + c] * fx) * fy;
      o[i + 3] = 255;
    }
    putihkan(o, W, H, s);
    ox.putImageData(od, 0, 0);
    return out;
  }
  // samakan warna kertas jadi putih (cahaya lampu kuning, bayangan tipis)
  function putihkan(o, W, H, s) {
    const contoh = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]];
    const sampel = [];
    // pita tepi lembar di luar bidang gambar (antara penanda)
    for (let y = Math.round(180 * s); y < Math.round(1230 * s); y += 3) for (const x of [Math.round(40 * s), Math.round(960 * s)]) sampel.push((y * W + x) * 4);
    for (let x = Math.round(160 * s); x < Math.round(840 * s); x += 3) for (const y of [Math.round(178 * s), Math.round(1385 * s)]) sampel.push((y * W + x) * 4);
    const ch = [0, 1, 2].map(c => sampel.map(i => o[i + c]).sort((a, b) => a - b)[Math.floor(sampel.length * 0.7)] || 255);
    const f = ch.map(v => 250 / Math.max(80, v));
    for (let i = 0; i < o.length; i += 4) for (let c = 0; c < 3; c++) {
      let v = o[i + c] * f[c];
      o[i + c] = v > 255 ? 255 : v;
    }
    // sedikit menguatkan warna krayon
    for (let i = 0; i < o.length; i += 4) {
      const r = o[i], g = o[i + 1], b = o[i + 2], m = (r + g + b) / 3;
      if (m > 236) continue;
      o[i] = klem(m + (r - m) * 1.25); o[i + 1] = klem(m + (g - m) * 1.25); o[i + 2] = klem(m + (b - m) * 1.25);
    }
    void contoh;
  }
  const klem = v => v < 0 ? 0 : v > 255 ? 255 : v;

  // ---------- pisah bagian ----------
  function siapkan(lurus, lembar) {
    const W = lurus.width, H = lurus.height, s = W / LW;
    const tebal = 8 * s, bagian = [];
    const mask = buatKanvas(W, H), mx = mask.getContext('2d', { willReadFrequently: true });
    for (const b of lembar.bagian) {
      const p = new Path2D(b.d);
      mx.setTransform(1, 0, 0, 1, 0, 0); mx.clearRect(0, 0, W, H); mx.setTransform(s, 0, 0, s, 0, 0);
      mx.lineWidth = 14; mx.lineJoin = 'round'; mx.lineCap = 'round'; mx.strokeStyle = '#000'; mx.fillStyle = '#000';
      if (b.garis) mx.stroke(p); else { mx.fill(p); mx.stroke(p); }
      const d = mx.getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = 0, y1 = 0;
      for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (d[(y * W + x) * 4 + 3] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < x0) continue;
      x0 = Math.max(0, x0 - 4); y0 = Math.max(0, y0 - 4); x1 = Math.min(W, x1 + 4); y1 = Math.min(H, y1 + 4);
      const c = buatKanvas(x1 - x0, y1 - y0), cx = c.getContext('2d');
      cx.save(); cx.translate(-x0, -y0);
      if (b.garis) { cx.scale(s, s); cx.strokeStyle = GARIS; cx.lineWidth = 7; cx.lineCap = 'round'; cx.stroke(p); }
      else {
        cx.save(); cx.scale(s, s); cx.clip(p); cx.setTransform(1, 0, 0, 1, -x0, -y0); cx.drawImage(lurus, 0, 0); cx.restore();
        cx.scale(s, s); cx.strokeStyle = GARIS; cx.lineWidth = 7; cx.lineJoin = 'round'; cx.stroke(p);
      }
      cx.restore();
      bagian.push({ b, c, x: x0, y: y0, poros: b.poros ? [b.poros[0] * s, b.poros[1] * s] : [(x0 + x1) / 2, (y0 + y1) / 2], acak: Math.random() * 10 });
    }
    // latar: foto lurus dengan bagian ditutup warna latar terdekat supaya tidak ada bayangan ganda saat bergerak
    const latar = buatKanvas(W, H), lx = latar.getContext('2d', { willReadFrequently: true });
    lx.drawImage(lurus, 0, 0);
    const ld = lx.getImageData(0, 0, W, H).data, kumpul = [];
    for (let y = Math.round(BIDANG[1] * s) + 6; y < BIDANG[3] * s - 6; y += 7) for (let x = Math.round(BIDANG[0] * s) + 6; x < BIDANG[2] * s - 6; x += 7) {
      const i = (y * W + x) * 4; kumpul.push([ld[i], ld[i + 1], ld[i + 2]]);
    }
    kumpul.sort((a, b) => (b[0] + b[1] + b[2]) - (a[0] + a[1] + a[2]));
    const tengah = kumpul[Math.floor(kumpul.length * 0.35)] || [255, 255, 255];
    lx.save(); lx.scale(s, s); lx.fillStyle = 'rgb(' + tengah.join(',') + ')';
    lembar.bagian.forEach(b => { const p = new Path2D(b.d); if (!b.garis) { lx.fill(p); lx.lineWidth = 12; lx.strokeStyle = lx.fillStyle; lx.stroke(p); } else { lx.lineWidth = 14; lx.strokeStyle = lx.fillStyle; lx.stroke(p); } });
    lx.restore();
    const tokoh = bagian.filter(x => !x.b.lepas);
    const kotak = tokoh.reduce((k, x) => [Math.min(k[0], x.x), Math.min(k[1], x.y), Math.max(k[2], x.x + x.c.width), Math.max(k[3], x.y + x.c.height)], [W, H, 0, 0]);
    return { W, H, s, latar, bagian, pusat: [(kotak[0] + kotak[2]) / 2, (kotak[1] + kotak[3]) / 2], dasar: kotak[3], lembar };
  }

  // ---------- animasi ----------
  function gambarAnimasi(ctx, siap, t, opsi) {
    opsi = opsi || {};
    const { s } = siap, bx = BIDANG[0] * s, by = BIDANG[1] * s, bw = (BIDANG[2] - BIDANG[0]) * s, bh = (BIDANG[3] - BIDANG[1]) * s;
    const cw = ctx.canvas.width, chh = ctx.canvas.height, k = Math.min(cw / bw, chh / bh);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cw, chh);
    ctx.translate((cw - bw * k) / 2, (chh - bh * k) / 2); ctx.scale(k, k); ctx.translate(-bx, -by);
    ctx.beginPath(); ctx.rect(bx, by, bw, bh); ctx.clip();
    ctx.drawImage(siap.latar, 0, 0);
    suasana(ctx, siap, t, [bx, by, bw, bh]);
    const tk = gerakTokoh(siap.lembar.gerakTokoh, t, siap);
    siap.bagian.forEach(p => {
      ctx.save();
      if (!p.b.lepas) ctx.transform(...tk);
      ctx.transform(...gerakBagian(p, t, s));
      ctx.drawImage(p.c, p.x, p.y);
      ctx.restore();
    });
    ctx.restore();
  }
  function matriksPutar(a, px, py, sx, sy, tx, ty) {
    sx = sx == null ? 1 : sx; sy = sy == null ? 1 : sy;
    const c = Math.cos(a), si = Math.sin(a);
    // T(tx,ty) · T(p) · R(a) · S(sx,sy) · T(-p)
    const A = c * sx, B = si * sx, C = -si * sy, D = c * sy;
    return [A, B, C, D, px - A * px - C * py + (tx || 0), py - B * px - D * py + (ty || 0)];
  }
  function gerakTokoh(jenis, t, siap) {
    const [px, py] = siap.pusat, s = siap.s;
    if (jenis === 'renang') return matriksPutar(Math.sin(t * 1.6) * 0.04, px, py, 1, 1, Math.sin(t * 0.8) * 60 * s, Math.sin(t * 1.6) * 16 * s);
    if (jenis === 'melayang') return matriksPutar(Math.sin(t * 1.1) * 0.05, px, py, 1, 1, Math.sin(t * 0.7) * 50 * s, Math.sin(t * 1.5) * 30 * s);
    if (jenis === 'lompat') { const f = Math.abs(Math.sin(t * 2.4)), tekan = f < 0.15 ? 1 - (0.15 - f) : 1; return matriksPutar(0, px, siap.dasar, 2 - tekan, tekan, 0, -f * 70 * s); }
    if (jenis === 'goyang') return matriksPutar(Math.sin(t * 1.4) * 0.05, px, siap.dasar, 1 + Math.sin(t * 2.8) * 0.01, 1 - Math.sin(t * 2.8) * 0.01, 0, 0);
    return [1, 0, 0, 1, 0, 0];
  }
  function gerakBagian(p, t, s) {
    const [qx, qy] = p.poros, g = p.b.gerak, a = p.acak;
    if (g === 'kibas') return matriksPutar(Math.sin(t * 7 + a) * 0.32, qx, qy);
    if (g === 'kepak') { const f = 1 - 0.65 * Math.abs(Math.sin(t * 5)); return matriksPutar(0, qx, qy, f, 1); }
    if (g === 'goyang') return matriksPutar(Math.sin(t * 2.2 + a) * 0.14, qx, qy);
    if (g === 'lambai') return matriksPutar(Math.sin(t * 4.5 + a) * 0.45, qx, qy);
    if (g === 'kedip') { const f = ((t + a) % 3.2) < 0.16 ? 0.12 : 1; return matriksPutar(0, qx, qy, 1, f); }
    if (g === 'naik') { const tinggi = 520 * s, dy = -(((t * 70 * s) + a * 40 * s) % tinggi); return [1, 0, 0, 1, Math.sin(t * 2 + a) * 12 * s, dy]; }
    if (g === 'melayang') return [1, 0, 0, 1, Math.sin(t * 0.6 + a) * 26 * s, Math.sin(t * 1.3 + a) * 18 * s];
    if (g === 'gelinding') { const x = Math.sin(t * 0.8 + a) * 90 * s; return matriksPutar(x / (60 * s), qx, qy, 1, 1, x, 0); }
    return [1, 0, 0, 1, 0, 0];
  }
  function suasana(ctx, siap, t, kotak) {
    const [bx, by, bw, bh] = kotak, s = siap.s, j = siap.lembar.suasana;
    ctx.save();
    if (j === 'laut') {
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      for (let i = 0; i < 9; i++) { const x = bx + ((i * 97) % 800) * s + Math.sin(t + i) * 10 * s, y = by + bh - (((t * 40 + i * 120) * s) % bh); ctx.beginPath(); ctx.arc(x, y, (5 + i % 3 * 3) * s, 0, 7); ctx.fill(); }
    } else if (j === 'kebun' || j === 'taman') {
      for (let i = 0; i < 7; i++) { const x = bx + ((i * 131 + t * 30) % 800) * s, y = by + ((i * 173) % 900) * s + Math.sin(t * 2 + i) * 12 * s; ctx.globalAlpha = 0.4 + 0.4 * Math.abs(Math.sin(t * 2 + i)); ctx.fillStyle = i % 2 ? '#FFE27A' : '#FFFFFF'; bintang(ctx, x, y, 7 * s); }
    } else if (j === 'rumah') {
      for (let i = 0; i < 6; i++) { const x = bx + ((i * 151) % 800) * s, y = by + ((i * 97) % 400) * s; ctx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(t * 1.5 + i)); ctx.fillStyle = '#FFF7C2'; bintang(ctx, x, y, 8 * s); }
    } else if (j === 'angkasa') {
      for (let i = 0; i < 14; i++) { const x = bx + ((i * 157) % 800) * s, y = by + ((i * 241) % 1000) * s; ctx.globalAlpha = 0.2 + 0.6 * Math.abs(Math.sin(t * 1.8 + i * 1.3)); ctx.fillStyle = i % 3 ? '#FFFFFF' : '#FFE27A'; bintang(ctx, x, y, (5 + (i % 3) * 3) * s); }
      const f = (t * 0.3) % 1, sx = bx + (120 + f * 560) * s, sy = by + (90 + f * 240) * s;   // bintang jatuh
      ctx.globalAlpha = Math.sin(f * Math.PI) * 0.9; ctx.strokeStyle = '#FFF7C2'; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - 80 * s, sy - 34 * s); ctx.stroke();
    }
    ctx.restore(); void bw;
  }
  function bintang(ctx, x, y, r) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); }
  function buatKanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; }

  const API = { LW, LH, PENANDA, BIDANG, gambarLembar, cariPenanda, penandaAwal, homografi, luruskan, siapkan, gambarAnimasi };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.LembarHidup = API;
})(typeof window !== 'undefined' ? window : globalThis);
