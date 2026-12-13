/* Taman Main · Rumah Cerita: Warnai lalu Hidup.
   Cetak lembar, warnai, foto, lalu gambar si kecil bergerak. Semua diproses di HP, tidak ada foto yang dikirim. */
(function (TM) {
  'use strict';
  const el = TM.el, C = TM.cerita, LH = window.LembarHidup;
  let P = null, W = null, animasi = 0;
  const berhenti = () => { cancelAnimationFrame(animasi); animasi = 0; };

  C.bukaWarnai = async function (p) {
    P = p;
    try { W = await C.muatIsi(p); } catch (e) { TM.pakrt('Lembarnya belum bisa dibuka. Sambungkan internet sebentar, ya.', { pose: 'pikir' }); return; }
    menu();
  };
  const tutupRT = () => { const r = document.querySelector('.pakrt'); if (r) r.classList.add('sembunyi'); };
  const kanvasLembar = (lb, lebar) => {
    const c = el('canvas', { width: lebar, height: Math.round(lebar * LH.LH / LH.LW), class: 'lembar-mini' });
    const gb = () => LH.gambarLembar(c.getContext('2d'), lb, { skala: lebar / LH.LW, tebal: lebar < 400 ? 10 : 7 });
    gb(); document.fonts.ready.then(gb);
    return c;
  };

  async function menu() {
    berhenti();
    C.warna(['#E8574B', '#FFC2A8']);
    const g = el('div', { class: 'gulir warnai-menu' });
    g.appendChild(el('div', { class: 'kepala' }, [el('div', { class: 'ik-besar', teks: '🖍️' }), el('h1', { teks: 'Warnai lalu Hidup' }), el('p', { teks: 'Warnai lembarnya, foto, lalu lihat gambarmu bergerak!' })]));
    g.appendChild(el('div', { class: 'langkah-tiga' }, [['🖨️', 'Cetak'], ['🖍️', 'Warnai'], ['📸', 'Foto'], ['✨', 'Bergerak!']].map(([i, t], n) => el('div', {}, [el('b', { teks: i }), el('span', { teks: (n + 1) + '. ' + t })]))));
    g.appendChild(el('div', { class: 'rak' }, 'Pilih lembar'));
    const grid = el('div', { class: 'grid grid-lembar' });
    W.lembar.forEach(lb => grid.appendChild(el('button', { class: 'kartu-lembar', onclick: () => { TM.bunyi('klik'); detail(lb); } }, [kanvasLembar(lb, 300), el('b', { teks: lb.nama })])));
    if (W.cicip) {
      const kunci = W.kunci || [], judul = kunci.length ? kunci.length + ' lembar lagi' : 'Kupu-kupu, Pak RT, Pipit, dan lainnya';
      const ket = kunci.length ? kunci.slice(0, 3).join(', ') + ', dan lainnya di versi lengkap' : 'di versi lengkap';
      grid.appendChild(el('button', { class: 'kartu-lembar terkunci', onclick: () => C.terkunci(P, 'Lembar lain masih terkunci') }, [el('div', { class: 'ik-besar', teks: '🔒' }), el('b', { teks: judul }), el('span', { teks: ket })]));
    }
    g.appendChild(grid);
    const simpanan = (await C.idb.kunci('warnai')).sort().reverse();
    if (simpanan.length) {
      g.appendChild(el('div', { class: 'rak' }, ['🖼️ Galeri gambarku', el('small', { teks: 'Ketuk untuk melihatnya bergerak lagi' })]));
      const gal = el('div', { class: 'grid grid-galeri' });
      for (const k of simpanan.slice(0, 24)) {
        const d = await C.idb.ambil('warnai', k); if (!d) continue;
        const lb = W.lembar.find(l => l.id === d.lembar); if (!lb) continue;
        const img = TM.img(URL.createObjectURL(d.foto), { class: 'galeri-foto' });
        gal.appendChild(el('button', { class: 'kartu-galeri', onclick: async () => { TM.bunyi('klik'); const lurus = await keKanvas(d.foto); hidup(lb, lurus, k); } }, [img, el('span', { teks: lb.nama })]));
      }
      g.appendChild(gal);
    }
    TM.kerangka(C.bilah(() => { berhenti(); C.buka(); }, 'Warnai lalu Hidup'), g);
    tutupRT();
  }

  // ---------- satu lembar ----------
  function detail(lb) {
    berhenti();
    const g = el('div', { class: 'gulir warnai-detail' });
    const masuk = el('input', { type: 'file', accept: 'image/*', capture: 'environment', gaya: 'display:none' });
    const galeri = el('input', { type: 'file', accept: 'image/*', gaya: 'display:none' });
    const terima = inp => inp.addEventListener('change', () => { const f = inp.files && inp.files[0]; if (f) prosesFoto(lb, f); inp.value = ''; });
    terima(masuk); terima(galeri);
    g.appendChild(el('div', { class: 'detail-lembar' }, [kanvasLembar(lb, 520)]));
    g.appendChild(el('div', { class: 'aksi-lembar' }, [
      el('button', { class: 'btn-utama besar-btn', teks: '📸 Foto hasil warnaiku', onclick: () => { TM.bunyi('klik'); masuk.click(); } }),
      el('button', { class: 'btn-dua', teks: '🖼️ Ambil dari galeri HP', onclick: () => galeri.click() }),
      el('div', { class: 'baris', gaya: 'justify-content:center;gap:8px;flex-wrap:wrap' }, [
        el('button', { class: 'btn-dua', teks: '🖨️ Cetak (orang tua)', onclick: () => TM.gerbang(() => cetak(lb)) }),
        el('button', { class: 'btn-dua', teks: '⬇️ Unduh lembar', onclick: async () => C.bagikan(await gambarPenuh(lb), 'Warnai-' + lb.id + '.png', lb.nama) })]),
      el('p', { class: 'kecil tengah', teks: 'Tips memotret: taruh kertas di meja yang terang, foto dari atas, dan pastikan keempat kotak hitam di sudut terlihat.' }),
      masuk, galeri]));
    TM.kerangka(C.bilah(menu, lb.nama), g);
    tutupRT();
  }
  const gambarPenuh = lb => new Promise(ok => {
    const c = el('canvas', { width: 2000, height: 2828 });
    document.fonts.ready.then(() => { LH.gambarLembar(c.getContext('2d'), lb, { skala: 2 }); c.toBlob(ok, 'image/png'); });
  });
  async function cetak(lb) {
    const blob = await gambarPenuh(lb), url = URL.createObjectURL(blob);
    const f = el('iframe', { gaya: 'position:fixed;width:0;height:0;border:0;left:-10px' });
    document.body.appendChild(f);
    const d = f.contentWindow.document;
    d.open(); d.write('<!DOCTYPE html><html><head><style>@page{size:A4;margin:0}html,body{margin:0}img{width:100%;height:auto;display:block}</style></head><body><img src="' + url + '"></body></html>'); d.close();
    const img = d.querySelector('img');
    const jalan = () => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { C.bagikan(blob, 'Warnai-' + lb.id + '.png', lb.nama); } setTimeout(() => { f.remove(); URL.revokeObjectURL(url); }, 60000); };
    if (img.complete) setTimeout(jalan, 200); else img.onload = () => setTimeout(jalan, 200);
  }

  // ---------- foto → titik sudut ----------
  const muatGambar = src => new Promise((ok, gagal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = gagal; i.src = src; });
  async function keKanvas(blob) { const i = await muatGambar(URL.createObjectURL(blob)); const c = el('canvas', { width: i.width, height: i.height }); c.getContext('2d').drawImage(i, 0, 0); return c; }

  async function prosesFoto(lb, file) {
    const tunggu = TM.modal([el('div', { class: 'tengah', gaya: 'font-size:56px' }, '🔍'), el('h2', { class: 'tengah', teks: 'Mencari kotak hitam di sudut…' })], { lepas: false });
    let img;
    try { img = await muatGambar(URL.createObjectURL(file)); } catch (e) { tunggu(); TM.pakrt('Fotonya tidak bisa dibuka. Coba foto lagi, ya.', { pose: 'pikir' }); return; }
    await TM.tunggu(60);
    let titik = null;
    try { titik = LH.cariPenanda(img); } catch (e) { titik = null; }
    tunggu();
    atur(lb, img, titik || LH.penandaAwal(img.naturalWidth, img.naturalHeight), !!titik);
  }

  function atur(lb, img, titik, otomatis) {
    const g = el('div', { class: 'gulir warnai-atur' });
    g.appendChild(el('p', { class: 'subjudul', teks: otomatis ? 'Kotak hitamnya ketemu! Geser lingkaran bila belum pas.' : 'Geser keempat lingkaran ke kotak hitam di sudut kertas.' }));
    const wadah = el('div', { class: 'atur-wadah' });
    const foto = TM.img(img.src, { class: 'atur-foto' });
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'atur-garis');
    const poli = document.createElementNS('http://www.w3.org/2000/svg', 'polygon'); svg.appendChild(poli);
    wadah.appendChild(foto); wadah.appendChild(svg);
    const pegangan = titik.map((t, i) => { const h = el('div', { class: 'pegangan', teks: ['↖', '↗', '↙', '↘'][i] }); wadah.appendChild(h); return h; });
    const skala = () => foto.clientWidth / img.naturalWidth;
    function letak() {
      const s = skala(); if (!s) return;
      pegangan.forEach((h, i) => { h.style.left = titik[i][0] * s + 'px'; h.style.top = titik[i][1] * s + 'px'; });
      svg.setAttribute('width', foto.clientWidth); svg.setAttribute('height', foto.clientHeight);
      poli.setAttribute('points', [0, 1, 3, 2].map(i => titik[i][0] * s + ',' + titik[i][1] * s).join(' '));
    }
    pegangan.forEach((h, i) => {
      h.addEventListener('pointerdown', e => {
        e.preventDefault(); h.setPointerCapture(e.pointerId); h.classList.add('pegang');
        const r = foto.getBoundingClientRect();
        const gerak = ev => { const s = skala(); titik[i] = [Math.max(0, Math.min(img.naturalWidth, (ev.clientX - r.left) / s)), Math.max(0, Math.min(img.naturalHeight, (ev.clientY - r.top) / s))]; letak(); };
        const lepas = () => { h.classList.remove('pegang'); h.removeEventListener('pointermove', gerak); h.removeEventListener('pointerup', lepas); h.removeEventListener('pointercancel', lepas); };
        h.addEventListener('pointermove', gerak); h.addEventListener('pointerup', lepas); h.addEventListener('pointercancel', lepas);
      });
    });
    foto.addEventListener('load', letak);
    g.appendChild(wadah);
    g.appendChild(el('div', { class: 'tengah', gaya: 'margin-top:14px' }, el('button', { class: 'btn-utama besar-btn', teks: '✨ Hidupkan gambarku!', onclick: async () => {
      TM.bunyi('naik');
      const t = TM.modal([el('div', { class: 'tengah', gaya: 'font-size:56px' }, '🪄'), el('h2', { class: 'tengah', teks: 'Sim salabim…' })], { lepas: false });
      await TM.tunggu(50);
      let lurus; try { lurus = LH.luruskan(img, titik, 0.6); } catch (e) { t(); TM.pakrt('Ups, belum berhasil. Coba foto ulang, ya.', { pose: 'pikir' }); return; }
      t(); hidup(lb, lurus, null);
    } })));
    TM.kerangka(C.bilah(() => detail(lb), 'Atur foto'), g);
    // daftar pembersih SETELAH kerangka: kerangka menjalankan semua pembersih lama saat layar berganti
    window.addEventListener('resize', letak); TM.bersihNanti(() => window.removeEventListener('resize', letak));
    tutupRT();
    setTimeout(letak, 50);
  }

  // ---------- gambar bergerak ----------
  const tunjukRT = (teks, pose, lama) => { const r = document.querySelector('.pakrt'); if (r) r.classList.remove('sembunyi'); TM.pakrt(teks, { pose: pose || 'pikir', lama: lama || 5000 }); };
  // gambar diam (foto yang sudah diluruskan, bidang gambarnya saja) bila animasi gagal
  function gambarDiam(ctx, lurus) {
    const s = lurus.width / LH.LW, B = LH.BIDANG, bx = B[0] * s, by = B[1] * s, bw = (B[2] - B[0]) * s, bh = (B[3] - B[1]) * s;
    const cw = ctx.canvas.width, chh = ctx.canvas.height, k = Math.min(cw / bw, chh / bh);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cw, chh);
    ctx.drawImage(lurus, bx, by, bw, bh, (cw - bw * k) / 2, (chh - bh * k) / 2, bw * k, bh * k);
  }

  function hidup(lb, lurus, kunciSimpan) {
    berhenti();
    const g = el('div', { class: 'layar warnai-hidup' });
    const kv = el('canvas', { class: 'kanvas-hidup', width: 800, height: 1000 });
    const ctx = kv.getContext('2d');
    let siap = null, mulai = performance.now(), kejut = 0, rusak = false;
    try { siap = LH.siapkan(lurus, lb); } catch (e) { siap = null; console.error('Warnai lalu Hidup: siapkan', e); }
    const gagalGerak = e => {
      if (rusak) return; rusak = true; berhenti(); console.error('Warnai lalu Hidup: animasi', e);
      try { gambarDiam(ctx, lurus); } catch (e2) {}
      tunjukRT('Ups, gambarnya belum bisa bergerak di HP ini. Gambarmu tetap bisa disimpan, ya.');
    };
    const gambar = t => { try { LH.gambarAnimasi(ctx, siap, t); return true; } catch (e) { gagalGerak(e); return false; } };
    const loop = now => {
      if (!gambar((now - mulai) / 1000 + kejut)) return;
      animasi = requestAnimationFrame(loop);
    };
    kv.addEventListener('click', e => {
      TM.bunyi('pop'); kejut += 0.6;
      const rb = kv.parentNode.getBoundingClientRect();
      const b = el('div', { class: 'kilau-ketuk', gaya: `left:${e.clientX - rb.left}px;top:${e.clientY - rb.top}px`, teks: TM.satu(['✨', '⭐', '💖', '🌟']) });
      kv.parentNode.appendChild(b); setTimeout(() => b.remove(), 900);
    });
    const tombolSimpan = el('button', { class: 'btn-utama', teks: kunciSimpan ? '📲 Simpan ke HP' : '💾 Simpan ke galeri', onclick: e => simpan(e.currentTarget) });
    async function simpan(tb) {
      tb.disabled = true;
      try {
        if (!kunciSimpan) {
          const blob = await new Promise(ok => lurus.toBlob(ok, 'image/jpeg', 0.88));
          if (!blob) throw new Error('foto kosong');
          const k = Date.now().toString(36);
          if (!(await C.idb.taruh('warnai', k, { lembar: lb.id, foto: blob, kapan: Date.now() }))) { tb.disabled = false; tunjukRT('Penyimpanan HP penuh. Hapus beberapa gambar lama, ya.'); return; }
          kunciSimpan = k; TM.bunyi('koin');
          tunjukRT('Tersimpan di Galeri gambarku! Minta ayah atau bunda menyimpannya juga ke HP.', 'senang', 4000);
        }
        tb.textContent = '📲 Simpan ke HP';
        tb.disabled = false;
        // juga ke galeri HP (lewat gerbang orang tua): gambar warnaan yang sedang tampil
        const png = await new Promise(ok => kv.toBlob(ok, 'image/png'));
        if (png) C.bagikan(png, 'Warnai-lalu-Hidup-' + lb.id + '.png', lb.nama + ' buatan ' + C.nama());
      } catch (e2) { console.error('Warnai lalu Hidup: simpan', e2); tb.disabled = false; tunjukRT('Gambarnya belum bisa disimpan. Coba sekali lagi, ya.'); }
    }
    const tombolVideo = el('button', { class: 'btn-dua', teks: '🎬 Jadikan video', onclick: () => { if (rusak || !siap) { tunjukRT('Gambarnya belum bergerak, jadi videonya belum bisa dibuat. Coba foto ulang, ya.'); return; } rekamVideo(kv, lb); } });
    const aksi = el('div', { class: 'baris aksi-hidup' }, [tombolSimpan, kv.captureStream && formatVideoKanvas() ? tombolVideo : null,
      kunciSimpan ? el('button', { class: 'btn-dua', teks: '🗑️', title: 'Hapus dari galeri', onclick: () => TM.gerbang(async () => { await C.idb.taruh('warnai', kunciSimpan, null); menu(); }) }) : null]);
    g.appendChild(el('div', { class: 'bingkai-hidup' }, kv));
    g.appendChild(aksi);
    TM.kerangka(C.bilah(menu, lb.nama), g);
    // animasi dimulai SETELAH kerangka: kerangka menjalankan pembersih lama (termasuk berhenti) saat layar berganti
    TM.bersihNanti(berhenti);
    tutupRT();
    if (!siap) { gagalGerak(new Error('lembar tidak bisa disiapkan')); return; }
    if (gambar(0)) animasi = requestAnimationFrame(loop);
    if (rusak) return;
    TM.bunyi('menang'); TM.konfeti();
    setTimeout(() => { if (!rusak) tunjukRT('Wah, ' + lb.nama + ' buatan ' + C.nama() + ' hidup! Ketuk untuk kejutan.', 'senang', 3500); }, 600);
  }

  // rekaman kanvas tanpa suara: pilih format video saja (tanpa codec suara)
  function formatVideoKanvas() {
    const daftar = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    return (window.MediaRecorder && MediaRecorder.isTypeSupported && daftar.find(t => MediaRecorder.isTypeSupported(t))) || '';
  }
  async function rekamSekali(kv, jenis, detik) {
    const st = kv.captureStream(30), rek = new MediaRecorder(st, { mimeType: jenis, videoBitsPerSecond: 3000000 }), potong = [];
    rek.ondataavailable = e => { if (e.data && e.data.size) potong.push(e.data); };
    const selesai = new Promise(ok => { rek.onstop = ok; rek.onerror = ok; });
    rek.start(250); await TM.tunggu(detik * 1000);
    if (rek.state !== 'inactive') rek.stop();
    await selesai;
    st.getTracks().forEach(tr => tr.stop());
    return new Blob(potong, { type: jenis.split(';')[0] });
  }
  async function rekamVideo(kv, lb) {
    const jenis = formatVideoKanvas(); if (!jenis) { tunjukRT('Video belum bisa dibuat di HP ini.'); return; }
    const t = TM.modal([el('div', { class: 'tengah', gaya: 'font-size:56px' }, '🎬'), el('h2', { class: 'tengah', teks: 'Merekam 8 detik…' }), el('p', { class: 'tengah kecil', teks: 'Biarkan layar menyala, ya.' })], { lepas: false });
    try {
      let pakai = jenis, blob = await rekamSekali(kv, jenis, 8);
      // sebagian HP gagal merekam mp4: coba webm sekali bila hasilnya kosong
      if (!blob.size && jenis.includes('mp4') && window.MediaRecorder.isTypeSupported('video/webm')) { pakai = 'video/webm'; blob = await rekamSekali(kv, pakai, 8); }
      t();
      if (!blob.size) { tunjukRT('Videonya kosong. Coba sekali lagi, ya.'); return; }
      C.bagikan(blob, 'Warnai-lalu-Hidup-' + lb.id + (pakai.includes('mp4') ? '.mp4' : '.webm'), lb.nama + ' buatan ' + C.nama());
    } catch (e) { t(); console.error('Warnai lalu Hidup: video', e); tunjukRT('Video belum bisa dibuat di HP ini.'); }
  }
})(window.TM);
