/* Taman Main · Rumah Cerita: Kuis Kepribadian.
   Anak: "Kamu tokoh Kos Tanggal Tua yang mana?" (gratis dicoba).
   Orang tua: Kuis Lima Sifat memakai butir IPIP 50 (domain publik), di balik gerbang orang tua. Hasil bukan diagnosis. */
(function (TM) {
  'use strict';
  const el = TM.el, C = TM.cerita;
  let P = null, Q = null;

  C.bukaKuis = async function (p) {
    P = p;
    try { Q = await C.muatIsi(p); } catch (e) { TM.pakrt('Kuisnya belum bisa dibuka. Sambungkan internet sebentar, ya.', { pose: 'pikir' }); return; }
    menu();
  };

  function menu() {
    C.warna(['#7A4EA8', '#D9C2F0']);
    const simpan = C.kemajuanLain('kuis1'), A = Q.anak;
    const g = el('div', { class: 'gulir kuis-menu' });
    g.appendChild(el('div', { class: 'kepala' }, [el('div', { class: 'ik-besar', teks: '🔮' }), el('h1', { teks: 'Kuis Kepribadian' })]));
    g.appendChild(el('button', { class: 'kartu-main kartu-kuis', onclick: () => { TM.bunyi('klik'); kuisAnak(); } }, [
      el('div', { class: 'deret-mini' }, ['pipit', 'dodo', 'tata'].map(t => TM.img(C.potret(t)))),
      el('div', {}, [el('b', { teks: A.judul }), el('span', { teks: simpan.tokoh ? 'Hasil terakhir: ' + A.hasil[simpan.tokoh].nama + '. Main lagi?' : A.pembuka })]), el('div', { class: 'bt', teks: 'Main ›' })]));
    const D = Q.dewasa;
    g.appendChild(el('button', { class: 'kartu-main kartu-kuis', onclick: () => {
      TM.bunyi('klik');
      if (!D) return C.terkunci(P, 'Kuis untuk orang tua masih terkunci');
      TM.gerbang(() => kuisDewasa());
    } }, [el('div', { class: 'ik', teks: '🧭' }), el('div', {}, [el('b', { teks: (D && D.judul) || 'Kuis Lima Sifat untuk Orang Tua' }),
      el('span', { teks: D ? (simpan.dewasa ? 'Ada hasil tersimpan. Lihat atau ulangi.' : '50 pernyataan singkat, sekitar 7 menit') : '🔒 Terbuka dengan kode Kuis Kepribadian' })]), el('div', { class: 'bt', teks: D ? 'Mulai ›' : '🔒' })]));
    TM.kerangka(C.bilah(() => C.buka(), 'Kuis'), g);
    const r = document.querySelector('.pakrt'); if (r) r.classList.add('sembunyi');
  }

  // ---------- kuis anak ----------
  function kuisAnak() {
    const A = Q.anak, skor = {}; let i = 0;
    Object.keys(A.hasil).forEach(k => skor[k] = 0);
    const panggung = el('div', { class: 'panggung kuis-panggung' });
    const titik = el('div', { class: 'titik-kemajuan' }, A.soal.map(() => el('i')));
    TM.kerangka(C.bilah(menu, A.judul), el('div', { class: 'layar' }, [titik, panggung]));
    const r = document.querySelector('.pakrt'); if (r) r.classList.add('sembunyi');
    function soal() {
      if (i >= A.soal.length) return hasil();
      titik.querySelectorAll('i').forEach((t, j) => t.className = j < i ? 'ada' : j === i ? 'kini' : '');
      const s = A.soal[i];
      TM.kosongkan(panggung);
      panggung.appendChild(el('div', { class: 'kuis-tanya muncul' }, [el('small', { teks: 'Pertanyaan ' + (i + 1) + ' dari ' + A.soal.length }), el('h2', { teks: C.ganti(s.t) })]));
      const grid = el('div', { class: 'kuis-pilihan' });
      s.o.forEach((o, j) => grid.appendChild(el('button', { class: 'kuis-opsi', gaya: 'animation-delay:' + (j * 0.08) + 's', onclick: e => {
        TM.bunyi('pop'); Object.entries(o.s || {}).forEach(([k, v]) => skor[k] = (skor[k] || 0) + v);
        e.currentTarget.classList.add('dipilih'); grid.querySelectorAll('button').forEach(b => b.disabled = true);
        setTimeout(() => { i++; soal(); }, 450);
      } }, [C.ikon(o.ikon || 'bintang'), el('span', { teks: C.ganti(o.t) })])));
      panggung.appendChild(grid);
      if (TM.pengaturan.narasi !== false) TM.ucap(C.ganti(s.t));
    }
    async function hasil() {
      // seri dipecah acak supaya hasil tidak selalu sama
      const max = Math.max(...Object.values(skor)), calon = Object.keys(skor).filter(k => skor[k] === max), tokoh = TM.satu(calon);
      const h = A.hasil[tokoh], simpan = C.kemajuanLain('kuis1'); simpan.tokoh = tokoh; simpan.kapan = Date.now(); C.simpanLain('kuis1', simpan);
      TM.kosongkan(panggung);
      const acak = el('div', { class: 'kuis-acak' }, TM.img(C.potret('pipit')));
      panggung.appendChild(el('h2', { class: 'kuis-hitung', teks: 'Hmm, kamu mirip siapa, ya…' })); panggung.appendChild(acak);
      const urut = Object.keys(A.hasil);
      for (let n = 0; n < 14; n++) { acak.firstChild.src = C.potret(urut[n % urut.length]); TM.bunyi('klik'); await TM.tunggu(90 + n * 18); }
      TM.kosongkan(panggung);
      TM.bunyi('menang'); TM.konfeti();
      const kartu = el('div', { class: 'kuis-hasil', gaya: '--wh:' + h.warna }, [
        el('small', { teks: C.nama() + ', kamu mirip…' }),
        el('div', { class: 'kuis-potret' }, TM.img(C.potret(tokoh))),
        el('h1', { teks: h.nama }), el('div', { class: 'kuis-julukan', teks: h.judul }),
        el('p', { teks: C.ganti(h.teks) }),
        el('div', { class: 'kuis-kuat' }, h.kuat.map(k => el('span', { teks: '⭐ ' + k })))]);
      panggung.appendChild(kartu);
      panggung.appendChild(el('div', { class: 'baris', gaya: 'justify-content:center;gap:8px;margin-top:12px;flex-wrap:wrap' }, [
        el('button', { class: 'btn-dua', teks: '🔁 Ulangi', onclick: () => kuisAnak() }),
        el('button', { class: 'btn-utama', teks: '🖼️ Simpan kartu', onclick: async () => C.bagikan(await kartuGambar(tokoh, h), 'Kartu-Kuis-' + h.nama.replace(/\s+/g, '-') + '.png', 'Aku mirip ' + h.nama + '!') })]));
      if (TM.pengaturan.narasi !== false) TM.ucap('Kamu mirip ' + h.nama + '. ' + h.judul + '.');
    }
    soal();
  }

  // kartu hasil 1080×1350 untuk dibagikan (story / WhatsApp)
  async function kartuGambar(tokoh, h) {
    const cv = el('canvas', { width: 1080, height: 1350 }), x = cv.getContext('2d');
    await document.fonts.ready;
    const g = x.createLinearGradient(0, 0, 0, 1350); g.addColorStop(0, h.warna); g.addColorStop(1, '#FFF6E4');
    x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
    x.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 14; i++) { x.beginPath(); x.arc((i * 197) % 1080, (i * 331) % 1350, 30 + (i % 4) * 22, 0, 7); x.fill(); }
    x.fillStyle = '#fff'; x.beginPath(); x.arc(540, 470, 270, 0, 7); x.fill();
    x.lineWidth = 14; x.strokeStyle = '#3A222E'; x.stroke();
    const img = await new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = C.potret(tokoh); });
    if (img) x.drawImage(img, 330, 260, 420, 420);
    x.textAlign = 'center'; x.fillStyle = '#3A222E';
    x.font = '52px "Patrick Hand"'; x.fillText(C.nama() + ', kamu mirip', 540, 130);
    x.font = '110px "Lilita One"'; x.fillText(h.nama, 540, 870);
    x.font = '62px "Patrick Hand"'; x.fillText(h.judul, 540, 950);
    x.font = '44px "Patrick Hand"'; x.fillText(h.kuat.join('  ·  '), 540, 1040);
    x.fillStyle = '#3A222E'; x.fillRect(0, 1210, 1080, 140);
    x.fillStyle = '#FFD678'; x.font = '50px "Lilita One"'; x.fillText('Kamu tokoh Kos Tanggal Tua yang mana?', 540, 1272);
    x.fillStyle = '#fff'; x.font = '40px "Patrick Hand"'; x.fillText('Taman Main · @littlefindsbylia', 540, 1325);
    return new Promise(ok => cv.toBlob(ok, 'image/png'));
  }

  // ---------- kuis orang tua: Lima Sifat (IPIP 50) ----------
  function kuisDewasa() {
    const D = Q.dewasa, simpan = C.kemajuanLain('kuis1');
    if (simpan.dewasa && simpan.dewasa.selesai) return hasilDewasa(simpan.dewasa.jawab, true);
    const jawab = (simpan.dewasa && simpan.dewasa.jawab) || [];
    let i = Math.min(jawab.length, D.butir.length - 1);
    C.warna(['#26686A', '#A6DCD8']);
    const panggung = el('div', { class: 'gulir dewasa' });
    TM.kerangka(C.bilah(menu, 'Lima Sifat'), panggung);
    const r = document.querySelector('.pakrt'); if (r) r.classList.add('sembunyi');
    if (!jawab.length) {
      panggung.appendChild(el('div', { class: 'kotak-putih' }, [el('h2', { teks: D.judul }), el('p', { teks: D.pembuka }), el('p', { class: 'kecil catatan', teks: D.catatan }),
        el('div', { class: 'tengah' }, el('button', { class: 'btn-utama', teks: 'Mulai', onclick: () => tanya() }))]));
    } else tanya();
    function tanya() {
      if (i >= D.butir.length) { simpan.dewasa = { jawab, selesai: true, kapan: Date.now() }; C.simpanLain('kuis1', simpan); return hasilDewasa(jawab); }
      TM.kosongkan(panggung);
      const [teks] = D.butir[i];
      panggung.appendChild(el('div', { class: 'kotak-putih' }, [
        el('div', { class: 'batang' }, el('i', { gaya: 'width:' + Math.round(i / D.butir.length * 100) + '%' })),
        el('small', { teks: (i + 1) + ' / ' + D.butir.length }),
        el('h2', { class: 'pernyataan', teks: teks }),
        el('div', { class: 'skala' }, D.skala.map((s, j) => el('button', { class: 'skala-btn' + (jawab[i] === j + 1 ? ' aktif' : ''), onclick: () => {
          TM.bunyi('klik'); jawab[i] = j + 1; simpan.dewasa = { jawab, selesai: false }; C.simpanLain('kuis1', simpan); i++; tanya();
        } }, [el('b', { teks: String(j + 1) }), el('span', { teks: s })]))),
        i > 0 ? el('button', { class: 'btn-dua', gaya: 'font-size:16px;margin-top:10px', teks: '⬅ Sebelumnya', onclick: () => { i--; tanya(); } }) : null]));
    }
  }
  function hitungDewasa(jawab) {
    const D = Q.dewasa, jum = {}, n = {};
    D.butir.forEach(([, f, kunci], i) => { const v = jawab[i]; if (!v) return; jum[f] = (jum[f] || 0) + (kunci > 0 ? v : 6 - v); n[f] = (n[f] || 0) + 1; });
    const out = {};
    Object.keys(D.faktor).forEach(f => { const rata = n[f] ? jum[f] / n[f] : 3; out[f] = Math.round((rata - 1) / 4 * 100); });
    return out;
  }
  function hasilDewasa(jawab, lama) {
    const D = Q.dewasa, skor = hitungDewasa(jawab);
    C.warna(['#26686A', '#A6DCD8']);
    const g = el('div', { class: 'gulir dewasa' });
    const tingkat = v => v >= 65 ? 'tinggi' : v <= 35 ? 'rendah' : 'sedang';
    g.appendChild(el('div', { class: 'kotak-putih' }, [el('h2', { teks: 'Hasil Lima Sifat' }), el('p', { class: 'kecil', teks: 'Skor 0 sampai 100 menunjukkan kecenderungan, bukan baik atau buruk.' }),
      ...Object.entries(D.faktor).map(([f, info]) => el('div', { class: 'sifat' }, [
        el('div', { class: 'sifat-kepala' }, [el('b', { teks: info.nama }), el('span', { teks: skor[f] + ' · ' + tingkat(skor[f]) })]),
        el('div', { class: 'batang' }, el('i', { gaya: 'width:' + Math.max(4, skor[f]) + '%' })),
        el('p', { teks: info[tingkat(skor[f])] })])),
      el('p', { class: 'kecil catatan', teks: D.catatan }),
      el('div', { class: 'baris', gaya: 'justify-content:center;gap:8px;flex-wrap:wrap' }, [
        el('button', { class: 'btn-dua', teks: '🔁 Ulangi dari awal', onclick: () => { const s = C.kemajuanLain('kuis1'); delete s.dewasa; C.simpanLain('kuis1', s); kuisDewasa(); } }),
        el('button', { class: 'btn-utama', teks: '⬅ Kembali', onclick: menu })])]));
    TM.kerangka(C.bilah(menu, 'Lima Sifat'), g);
    const r = document.querySelector('.pakrt'); if (r) r.classList.add('sembunyi');
    if (!lama) { TM.bunyi('menang'); }
  }
})(window.TM);
