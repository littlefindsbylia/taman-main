/* Taman Main · Rumah Cerita: Kuis Kepribadian.
   Anak: "Kamu tokoh Kos Tanggal Tua yang mana?" (gratis dicoba), lalu kuis hewan, cita-cita, dan kekuatan super (kode KUIS1).
   Orang tua: gaya mengatur uang dan gaya menemani bermain (hiburan), plus Lima Sifat.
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

  const gbrHasil = (A, k, su) => { const h = A.hasil[k]; return h && h.ikon ? TM.gambarEmoji(h.ikon) : C.potret(k, su || 'senang'); };
  const idKuis = A => A.id || 'kuis_anak';

  function menu() {
    C.warna(['#7A4EA8', '#D9C2F0']);
    const simpan = C.kemajuanLain('kuis1'), A = Q.anak, hasil = simpan.hasil || {};
    const g = el('div', { class: 'gulir kuis-menu' });
    g.appendChild(el('div', { class: 'kepala' }, [el('div', { class: 'ik-besar', teks: '🔮' }), el('h1', { teks: 'Kuis Kepribadian' })]));
    // ----- untuk anak -----
    g.appendChild(el('div', { class: 'kuis-untuk', teks: '🧒 Untuk anak' }));
    const kAnak = hasil[idKuis(A)] || simpan.tokoh;
    g.appendChild(el('button', { class: 'kartu-main kartu-kuis', onclick: () => { TM.bunyi('klik'); kuisMain(A); } }, [
      el('div', { class: 'deret-mini' }, ['pipit', 'dodo', 'tata'].map(t => TM.img(C.potret(t)))),
      el('div', {}, [el('b', { teks: A.judul }), el('span', { teks: kAnak && A.hasil[kAnak] ? 'Hasil terakhir: ' + A.hasil[kAnak].nama + '. Main lagi?' : A.soal.length + ' pertanyaan, ' + Object.keys(A.hasil).length + ' tokoh' })]), el('div', { class: 'bt', teks: 'Main ›' })]));
    const lain = Q.lain || null, daftar = lain || Q.daftar || [];
    daftar.filter(k => k.untuk !== 'dewasa').forEach(k => g.appendChild(kartuLain(k, !!lain, hasil)));
    // ----- untuk orang tua -----
    g.appendChild(el('div', { class: 'kuis-untuk', teks: '💛 Untuk Ayah Bunda' }));
    const D = Q.dewasa;
    g.appendChild(el('button', { class: 'kartu-main kartu-kuis' + (D ? '' : ' terkunci'), onclick: () => {
      TM.bunyi('klik');
      if (!D) return C.terkunci(P, 'Kuis untuk orang tua masih terkunci');
      TM.gerbang(() => kuisDewasa());
    } }, [el('div', { class: 'ik', teks: '🧭' }), el('div', {}, [el('b', { teks: (D && D.judul) || 'Kuis Lima Sifat untuk Orang Tua' }),
      el('span', { teks: D ? (simpan.dewasa ? 'Ada hasil tersimpan. Lihat atau ulangi.' : '50 pernyataan singkat, sekitar 7 menit') : '🔒 Terbuka dengan kode Kuis Kepribadian' })]), el('div', { class: 'bt', teks: D ? 'Mulai ›' : '🔒' })]));
    daftar.filter(k => k.untuk === 'dewasa').forEach(k => g.appendChild(kartuLain(k, !!lain, hasil)));
    TM.kerangka(C.bilah(() => C.buka(), 'Kuis'), g);
    const r = document.querySelector('.pakrt'); if (r) r.classList.add('sembunyi');
  }
  function kartuLain(k, buka, hasil) {
    const dewasa = k.untuk === 'dewasa', h = buka && hasil[k.id] && k.hasil[hasil[k.id]];
    const jml = buka ? k.soal.length : k.jumlah;
    return el('button', { class: 'kartu-main kartu-kuis' + (buka ? '' : ' terkunci'), onclick: () => {
      TM.bunyi('klik');
      if (!buka) return C.terkunci(P, 'Kuis ini terbuka dengan kode Kuis Kepribadian');
      if (dewasa) TM.gerbang(() => kuisMain(k)); else kuisMain(k);
    } }, [el('div', { class: 'ik' }, C.ikon(k.ikon || 'bintang', 'width:52px;height:52px')),
      el('div', {}, [el('b', { teks: k.judul }), el('span', { teks: !buka ? '🔒 Terbuka dengan kode Kuis Kepribadian' : h ? 'Hasil terakhir: ' + h.nama + '. Main lagi?' : jml + ' pertanyaan' })]),
      el('div', { class: 'bt', teks: buka ? 'Main ›' : '🔒' })]);
  }

  // ---------- kuis pilihan ganda (anak dan orang tua) ----------
  function kuisMain(A) {
    const dewasa = A.untuk === 'dewasa', skor = {}; let i = 0;
    const warna = A.warna || ['#7A4EA8', '#D9C2F0'];
    C.warna(warna);
    Object.keys(A.hasil).forEach(k => skor[k] = 0);
    const panggung = el('div', { class: 'panggung kuis-panggung' });
    const titik = el('div', { class: 'titik-kemajuan' }, A.soal.map(() => el('i')));
    const isi = [titik];
    if (A.pembuka && A.id) isi.push(el('p', { class: 'kuis-pembuka', gaya: 'text-align:center;margin:0 12px 6px;opacity:.85', teks: A.pembuka }));
    isi.push(panggung);
    TM.kerangka(C.bilah(menu, A.judul), el('div', { class: 'layar' }, isi));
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
      if (!dewasa && TM.pengaturan.narasi !== false) TM.ucap(C.ganti(s.t));
    }
    async function hasil() {
      // seri dipecah acak supaya hasil tidak selalu sama
      const max = Math.max(...Object.values(skor)), calon = Object.keys(skor).filter(k => skor[k] === max), kunci = TM.satu(calon);
      const h = A.hasil[kunci], simpan = C.kemajuanLain('kuis1');
      simpan.hasil = simpan.hasil || {}; simpan.hasil[idKuis(A)] = kunci; if (!A.id) simpan.tokoh = kunci;
      simpan.kapan = Date.now(); C.simpanLain('kuis1', simpan);
      TM.kosongkan(panggung);
      const urut = Object.keys(A.hasil);
      const acak = el('div', { class: 'kuis-acak' }, TM.img(gbrHasil(A, urut[0], 'biasa')));
      panggung.appendChild(el('h2', { class: 'kuis-hitung', teks: dewasa ? 'Menghitung hasil…' : 'Hmm, kamu mirip siapa, ya…' })); panggung.appendChild(acak);
      for (let n = 0; n < 14; n++) { acak.firstChild.src = gbrHasil(A, urut[n % urut.length], 'biasa'); TM.bunyi('klik'); await TM.tunggu(90 + n * 18); }
      TM.kosongkan(panggung);
      TM.bunyi('menang'); TM.konfeti();
      const kartu = el('div', { class: 'kuis-hasil', gaya: '--wh:' + h.warna }, [
        el('small', { teks: dewasa ? 'Gaya Anda' : C.nama() + ', kamu…' }),
        el('div', { class: 'kuis-potret' }, TM.img(gbrHasil(A, kunci), h.ikon ? { class: 'kuis-ikon-hasil' } : null)),
        el('h1', { teks: h.nama }), el('div', { class: 'kuis-julukan', teks: h.judul }),
        el('p', { teks: C.ganti(h.teks) }),
        el('div', { class: 'kuis-kuat' }, h.kuat.map(k => el('span', { teks: '⭐ ' + k })))]);
      panggung.appendChild(kartu);
      if (dewasa) panggung.appendChild(el('p', { class: 'kecil catatan', gaya: 'text-align:center;margin:10px 16px', teks: 'Untuk hiburan dan bahan obrolan keluarga, bukan tes psikologi.' }));
      panggung.appendChild(el('div', { class: 'baris', gaya: 'justify-content:center;gap:8px;margin-top:12px;flex-wrap:wrap' }, [
        el('button', { class: 'btn-dua', teks: '🔁 Ulangi', onclick: () => kuisMain(A) }),
        el('button', { class: 'btn-dua', teks: '🔮 Kuis lain', onclick: menu }),
        el('button', { class: 'btn-utama', teks: '🖼️ Simpan kartu', onclick: async () => C.bagikan(await kartuGambar(A, kunci, h), 'Kartu-Kuis-' + h.nama.replace(/\s+/g, '-') + '.png', (dewasa ? 'Gaya saya: ' : 'Aku ') + h.nama + '!') })]));
      if (!dewasa && TM.pengaturan.narasi !== false) TM.ucap((A.id ? 'Kamu ' : 'Kamu mirip ') + h.nama + '. ' + h.judul + '.');
    }
    soal();
  }

  // kartu hasil 1080×1350 untuk dibagikan (story / WhatsApp)
  async function kartuGambar(A, kunci, h) {
    const dewasa = A.untuk === 'dewasa';
    const cv = el('canvas', { width: 1080, height: 1350 }), x = cv.getContext('2d');
    await document.fonts.ready;
    const g = x.createLinearGradient(0, 0, 0, 1350); g.addColorStop(0, h.warna); g.addColorStop(1, '#FFF6E4');
    x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
    x.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 14; i++) { x.beginPath(); x.arc((i * 197) % 1080, (i * 331) % 1350, 30 + (i % 4) * 22, 0, 7); x.fill(); }
    x.fillStyle = '#fff'; x.beginPath(); x.arc(540, 470, 270, 0, 7); x.fill();
    x.lineWidth = 14; x.strokeStyle = '#3A222E'; x.stroke();
    const img = await new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = gbrHasil(A, kunci); });
    if (img) { const sk = Math.min(420 / img.width, 420 / img.height), w = img.width * sk, t = img.height * sk; x.drawImage(img, 540 - w / 2, 470 - t / 2, w, t); }
    const pas = (teks, ukuran, font, lebar) => { let u = ukuran; do { x.font = u + 'px ' + font; u -= 4; } while (x.measureText(teks).width > lebar && u > 20); };
    x.textAlign = 'center'; x.fillStyle = '#3A222E';
    const atas = dewasa ? 'Gaya saya' : A.id ? C.nama() + ', aku' : C.nama() + ', kamu mirip';
    pas(atas, 52, '"Patrick Hand"', 960); x.fillText(atas, 540, 130);
    pas(h.nama, 110, '"Lilita One"', 980); x.fillText(h.nama, 540, 870);
    pas(h.judul, 62, '"Patrick Hand"', 980); x.fillText(h.judul, 540, 950);
    const kuat = h.kuat.join('  ·  '); pas(kuat, 44, '"Patrick Hand"', 980); x.fillText(kuat, 540, 1040);
    x.fillStyle = '#3A222E'; x.fillRect(0, 1210, 1080, 140);
    x.fillStyle = '#FFD678'; pas(A.judul, 50, '"Lilita One"', 1010); x.fillText(A.judul, 540, 1272);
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
