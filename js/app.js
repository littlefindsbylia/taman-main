/* Taman Main · aplikasi: lobi tiga gerbang, layar tema/dunia, layar permainan, Buku Stiker, batas waktu, Pojok Orang Tua */
(function (TM) {
  'use strict';
  const el = TM.el;
  TM.mesin = TM.mesin || {};
  const app = () => document.getElementById('aplikasi');
  const REKAM = /[?&]rekam=1/.test(location.search);
  let katalog = null;
  let tampilan = 'tema';        // 'tema' | 'permainan'
  let bersihMain = [];
  const DUNIA_BAWAAN = {
    1: { nama: 'Taman Main', warna: ['#4CA4A5', '#8FD3D4'], ikon: 'pohon' },
    2: { nama: 'Taman Petualangan', warna: ['#2F8F4E', '#A7E38E'], ikon: 'tenda', ket: 'Petualangan di luar rumah' },
    3: { nama: 'Rumah Pak RT', warna: ['#C0612B', '#FFC98A'], ikon: 'rumah_kebun', ket: 'Bermain di dalam rumah Pak RT' }
  };
  const infoDunia = n => Object.assign({}, DUNIA_BAWAAN[n] || {}, (katalog && katalog.dunia && katalog.dunia[n]) || {});
  const duniaDari = t => t.dunia || 1;
  const srcIkon = ik => ik.includes('/') ? ik : TM.gambarEmoji(ik);

  // ---------- data ----------
  async function muatKatalog() {
    const r = await fetch('tema/katalog.json', { cache: 'no-cache' });
    katalog = await r.json();
    TM.katalog = katalog;
    try { const baru = await TM.cobaUlangKode(katalog); if (baru.length) gambarLobi(); } catch (e) {}
    if (TM.cerita) TM.cerita.muatKatalog().catch(() => {});
  }
  const terbuka = t => t.gratis || !!TM.kunciTema()[t.id];
  const cacheTema = {};
  async function muatTema(t) {
    if (cacheTema[t.id]) return cacheTema[t.id];
    let data;
    if (t.gratis) data = await (await fetch('tema/' + t.id + '.json')).json();
    else {
      const k = TM.kunciTema()[t.id]; if (!k) throw new Error('terkunci');
      const berkas = await (await fetch('tema/' + t.id + '.enc')).json();
      data = await TM.dekripTema(berkas, k);
    }
    data.id = t.id; data.nama = data.nama || t.nama; data.warna = data.warna || t.warna;
    data.item = data.item || []; data.opsi = data.opsi || {};
    data.beli = t.beli; data.cetak = t.cetak;
    cacheTema[t.id] = data;
    if (t.suara) TM.muatKlip(t.id);
    return data;
  }
  function warnai(w) {
    const a = app(); a.style.setProperty('--warna1', (w && w[0]) || '#4CA4A5'); a.style.setProperty('--warna2', (w && w[1]) || '#8FD3D4');
  }
  const bintang = () => TM.simpan.ambil('bintang', {});
  function catatBintang(temaId, mesinId, n) {
    const b = bintang(); const k = temaId + '/' + mesinId; b[k] = Math.max(b[k] || 0, n); TM.simpan.taruh('bintang', b);
  }
  const stikerku = () => TM.simpan.ambil('stiker', {});
  const bersihkan = () => { bersihMain.forEach(f => { try { f(); } catch (e) {} }); bersihMain = []; };

  // ---------- kerangka ----------
  function kerangka(bilah, isi) {
    bersihkan();
    TM.diam();
    const a = TM.kosongkan(app());
    a.appendChild(el('div', { class: 'layar' }, [bilah, isi]));
    a.appendChild(el('div', { class: 'pakrt' }, [TM.img(TM.pakrtGambar), el('div', { class: 'gelembung' })]));
    a.appendChild(el('div', { class: 'tanda-air', teks: '@littlefindsbylia' }));
  }
  const tombolOrtu = () => REKAM ? el('span', { gaya: 'width:52px' }) :
    el('button', { class: 'bulat', title: 'Pojok Orang Tua', teks: '👪', onclick: () => { TM.bunyi('klik'); TM.gerbang(pojokOrtu); } });
  const tombolSuara = () => el('button', { class: 'bulat', title: 'Suara', teks: TM.pengaturan.suara ? '🔊' : '🔇', onclick: e => {
    TM.pengaturan.suara = !TM.pengaturan.suara; TM.pengaturan.efek = TM.pengaturan.suara; TM.simpanAtur();
    e.currentTarget.textContent = TM.pengaturan.suara ? '🔊' : '🔇'; if (!TM.pengaturan.suara) TM.diam();
  } });
  const tombolStiker = () => el('button', { class: 'bulat', title: 'Buku Stiker', teks: '📒', onclick: () => { TM.bunyi('klik'); bukuStiker(); } });
  // dipakai Rumah Cerita (js/cerita_*.js)
  TM.kerangka = kerangka; TM.tombolOrtu = tombolOrtu; TM.tombolSuara = tombolSuara;
  TM.bersihNanti = f => bersihMain.push(f);

  // ---------- lobi (Gerbang 1) ----------
  function gambarLobi(sapa) {
    TM.temaAktif = null;
    warnai(['#4CA4A5', '#8FD3D4']);
    const bilah = el('div', { class: 'bilah' }, [tombolSuara(), tombolStiker(), el('div', { class: 'tengah' }), tombolOrtu()]);
    const g = el('div', { class: 'gulir' });
    g.appendChild(el('div', { class: 'kepala' }, [el('h1', { teks: 'Taman Main' }), el('p', { teks: 'little finds by Lia' })]));
    g.appendChild(el('div', { class: 'tab' }, [
      el('button', { class: tampilan === 'tema' ? 'aktif' : '', teks: 'Pilih tema', onclick: () => { tampilan = 'tema'; TM.bunyi('klik'); gambarLobi(); } }),
      el('button', { class: tampilan === 'permainan' ? 'aktif' : '', teks: 'Pilih permainan', onclick: () => { tampilan = 'permainan'; TM.bunyi('klik'); gambarLobi(); } })
    ]));
    g.appendChild(pilihTingkat());
    if (!katalog) g.appendChild(el('p', { class: 'subjudul', teks: 'Memuat…' }));
    else {
      if (tampilan === 'tema') isiRakTema(g, t => bukaTema(t));
      else isiRakPermainan(g);
      isiPintu(g);
    }
    kerangka(bilah, g);
    if (sapa) setTimeout(() => TM.pakrt('Halo! Aku Pak RT. Ayo pilih mau main apa!', { pose: 'sapa' }), 400);
  }
  function pilihTingkat() {
    const w = el('div', { class: 'tingkat' });
    [['mudah', 'Mudah (4–5 th)'], ['sedang', 'Sedang (6–7 th)']].forEach(([k, n]) => w.appendChild(el('button', {
      class: TM.pengaturan.tingkat === k ? 'aktif' : '', teks: n,
      onclick: () => { TM.pengaturan.tingkat = k; TM.simpanAtur(); TM.bunyi('klik'); w.querySelectorAll('button').forEach(b => b.classList.toggle('aktif', b.textContent === n)); }
    })));
    return w;
  }
  function kartuTema(t, klik) {
    const buka = terbuka(t);
    const info = duniaDari(t) > 1 ? (TM.mesin[t.mesin] ? TM.mesin[t.mesin].ket : '') : t.permainan.length + ' permainan';
    return el('button', { class: 'kartu-tema' + (buka ? '' : ' terkunci'), gaya: `background:linear-gradient(160deg,${t.warna[1]},${t.warna[0]})`, onclick: () => { TM.bunyi('klik'); klik(t); } }, [
      t.gratis ? el('span', { class: 'lencana gratis', teks: 'GRATIS' }) : !buka ? el('span', { class: 'lencana', teks: '🔒' }) : null,
      TM.img(srcIkon(t.ikon)),
      el('b', { teks: t.nama }), el('span', { teks: info })
    ]);
  }
  function isiRakTema(g, klik, saring) {
    const rak = [['umum', 'Rak Umum', 'Tema sehari-hari untuk si kecil'], ['ktt', 'Seri Kos Tanggal Tua', 'Main bareng warga kos Pak RT']];
    rak.forEach(([id, nama, ket]) => {
      const daftar = katalog.tema.filter(t => duniaDari(t) === 1 && (t.rak || 'umum') === id && (!saring || saring(t)));
      if (!daftar.length) return;
      g.appendChild(el('div', { class: 'rak' }, [nama, el('small', { teks: ket })]));
      g.appendChild(el('div', { class: 'grid' }, daftar.map(t => kartuTema(t, klik))));
    });
  }
  function isiRakPermainan(g) {
    const ada = new Set(); katalog.tema.filter(t => duniaDari(t) === 1).forEach(t => t.permainan.forEach(p => ada.add(p)));
    g.appendChild(el('div', { class: 'daftar', gaya: 'margin-top:8px' }, Object.keys(TM.mesin).filter(id => ada.has(id)).map(id => {
      const m = TM.mesin[id];
      const n = katalog.tema.filter(t => duniaDari(t) === 1 && t.permainan.includes(id)).length;
      return el('button', { class: 'kartu-main', onclick: () => { TM.bunyi('klik'); pilihTemaUntuk(id); } }, [
        el('div', { class: 'ik', teks: m.ikon }), el('div', {}, [el('b', { teks: m.nama }), el('span', { teks: m.ket })]),
        el('div', { class: 'bt', teks: n + ' tema ›' })
      ]);
    })));
  }
  // pintu menuju Gerbang 2 dan 3
  function isiPintu(g) {
    const ada = [2, 3].filter(n => katalog.tema.some(t => duniaDari(t) === n));
    if (!ada.length && !TM.cerita) return;
    g.appendChild(el('div', { class: 'rak' }, ['Pintu Petualangan', el('small', { teks: 'Buka pintunya dan lihat isinya!' })]));
    const wadah = el('div', { class: 'pintu-wadah' }, ada.map(n => {
      const d = infoDunia(n), isi = katalog.tema.filter(t => duniaDari(t) === n);
      const buka = isi.filter(terbuka).length;
      return el('button', { class: 'pintu', gaya: `background:linear-gradient(160deg,${d.warna[1]},${d.warna[0]})`, onclick: () => { TM.bunyi('balik'); gambarDunia(n); } }, [
        el('div', { class: 'daun-pintu' }, [TM.img(srcIkon(d.ikon)), el('span', { class: 'gagang' })]),
        el('div', {}, [el('b', { teks: d.nama }), el('span', { teks: (d.ket || '') }), el('span', { class: 'kecil', teks: isi.length + ' permainan · ' + (buka === isi.length ? 'semua terbuka' : buka + ' terbuka') })])
      ]);
    }));
    // pintu Rumah Cerita: cerita pilih jalur, kuis, warnai lalu hidup, buku suara
    if (TM.cerita) wadah.appendChild(el('button', { class: 'pintu pintu-cerita', gaya: 'background:linear-gradient(160deg,#FFC98A,#C0612B)', onclick: () => { TM.bunyi('balik'); TM.cerita.buka(); } }, [
      el('div', { class: 'daun-pintu' }, [el('span', { gaya: 'font-size:46px', teks: '📖' }), el('span', { class: 'gagang' })]),
      el('div', {}, [el('b', { teks: 'Rumah Cerita' }), el('span', { teks: 'Kamu jadi tokoh utamanya!' }), el('span', { class: 'kecil', teks: 'Cerita petualangan, kuis, warnai lalu hidup, buku suara' })])
    ]));
    g.appendChild(wadah);
  }
  function pilihTemaUntuk(mesinId) {
    const m = TM.mesin[mesinId];
    const bilah = el('div', { class: 'bilah' }, [el('button', { class: 'bulat', teks: '⬅️', onclick: () => gambarLobi() }), el('div', { class: 'tengah', teks: m.nama }), tombolOrtu()]);
    const g = el('div', { class: 'gulir' });
    g.appendChild(el('p', { class: 'subjudul', teks: 'Main pakai tema apa?' }));
    isiRakTema(g, t => terbuka(t) ? mulaiMain(t, mesinId) : terkunci(t), t => t.permainan.includes(mesinId));
    kerangka(bilah, g);
    TM.pakrt(m.nama + '! Pilih temanya, ya.', { pose: 'tunjuk' });
  }

  // ---------- Gerbang 2 & 3 ----------
  function gambarDunia(n) {
    const d = infoDunia(n);
    warnai(d.warna);
    const bilah = el('div', { class: 'bilah' }, [el('button', { class: 'bulat', teks: '⬅️', onclick: () => gambarLobi() }), tombolStiker(), el('div', { class: 'tengah', teks: d.nama }), tombolOrtu()]);
    const g = el('div', { class: 'gulir' });
    g.appendChild(el('div', { class: 'kepala' }, [TM.img(srcIkon(d.ikon), { gaya: 'width:90px;height:90px;object-fit:contain' }), el('p', { teks: d.ket || '' })]));
    g.appendChild(pilihTingkat());
    const isi = katalog.tema.filter(t => duniaDari(t) === n);
    const rak = [['belajar', 'Main sambil belajar'], ['bebas', 'Bermain bebas']];
    rak.forEach(([id, nama]) => {
      const daftar = isi.filter(t => (t.rak || 'belajar') === id); if (!daftar.length) return;
      g.appendChild(el('div', { class: 'rak' }, nama));
      g.appendChild(el('div', { class: 'grid' }, daftar.map(t => kartuTema(t, t2 => terbuka(t2) ? mulaiMain(t2, t2.mesin) : terkunci(t2)))));
    });
    kerangka(bilah, g);
    TM.pakrt('Selamat datang di ' + d.nama + '! Ayo pilih permainannya.', { pose: 'sapa' });
  }

  // ---------- layar tema (Gerbang 1) ----------
  async function bukaTema(t) {
    if (!terbuka(t)) return terkunci(t);
    if (duniaDari(t) > 1) return mulaiMain(t, t.mesin);
    warnai(t.warna);
    const bilah = el('div', { class: 'bilah' }, [el('button', { class: 'bulat', teks: '⬅️', onclick: () => gambarLobi() }), el('div', { class: 'tengah', teks: t.nama }), tombolOrtu()]);
    const g = el('div', { class: 'gulir' });
    g.appendChild(el('div', { class: 'kepala' }, [TM.img(srcIkon(t.ikon), { gaya: 'width:90px;height:90px;object-fit:contain' })]));
    g.appendChild(pilihTingkat());
    const b = bintang();
    g.appendChild(el('div', { class: 'daftar' }, t.permainan.filter(id => TM.mesin[id]).map(id => {
      const m = TM.mesin[id], n = b[t.id + '/' + id] || 0;
      return el('button', { class: 'kartu-main', onclick: () => { TM.bunyi('klik'); mulaiMain(t, id); } }, [
        el('div', { class: 'ik', teks: m.ikon }), el('div', {}, [el('b', { teks: m.nama }), el('span', { teks: m.ket })]),
        el('div', { class: 'bt', teks: n ? '⭐'.repeat(n) : 'Main ›' })
      ]);
    })));
    kerangka(bilah, g);
    TM.pakrt('Tema ' + t.nama + '. Mau main yang mana?', { pose: 'tunjuk' });
  }
  function terkunci(t) {
    TM.pakrt('Ini masih digembok. Minta ayah atau bunda membukanya, ya.', { pose: 'pikir' });
    const tutup = TM.modal([
      el('div', { class: 'tengah' }, [TM.img(srcIkon(t.ikon), { gaya: 'width:80px;height:80px;object-fit:contain' })]),
      el('h2', { class: 'tengah', teks: t.nama + ' masih terkunci 🔒' }),
      el('p', { class: 'tengah', teks: perGerbang() ? t.nama + ' bagian dari ' + infoDunia(duniaDari(t)).nama + '. Minta orang tua membuka aksesnya di Pojok Orang Tua.' : 'Minta orang tua membukanya di Pojok Orang Tua.' }),
      el('div', { class: 'baris', gaya: 'justify-content:center;margin-top:12px' }, [
        el('button', { class: 'btn-dua', teks: 'Nanti', onclick: () => tutup() }),
        el('button', { class: 'btn-utama', teks: '👪 Orang tua', onclick: () => { tutup(); TM.gerbang(() => pojokOrtu(t)); } })
      ])
    ]);
  }

  // ---------- layar permainan ----------
  const kembaliDari = t => duniaDari(t) > 1 ? () => gambarDunia(duniaDari(t)) : () => bukaTema(t);
  async function mulaiMain(t, mesinId) {
    let tema;
    try { tema = await muatTema(t); } catch (e) { TM.pakrt('Belum bisa dibuka. Coba sambungkan internet sebentar.', { pose: 'pikir' }); return; }
    if (waktuHabis()) return istirahat();
    TM.temaAktif = tema; warnai(tema.warna);
    const m = TM.mesin[mesinId];
    if (!m) { TM.pakrt('Permainan ini perlu pembaruan aplikasi. Tutup lalu buka lagi, ya.', { pose: 'pikir' }); return; }
    const progres = el('div', { class: 'pil', teks: '' });
    const bilah = el('div', { class: 'bilah' }, [
      el('button', { class: 'bulat', teks: '⬅️', onclick: kembaliDari(t) }),
      el('div', { class: 'tengah', teks: duniaDari(t) > 1 ? t.nama : m.nama }), progres,
      el('button', { class: 'bulat', teks: '🔄', onclick: () => { TM.bunyi('klik'); mulaiMain(t, mesinId); } })
    ]);
    const panggung = el('div', { class: 'panggung' });
    kerangka(bilah, panggung);
    // sebagian tema memakai kelompok benda berbeda per permainan (mis. warga vs barang warung)
    const grup = tema.opsi && tema.opsi.grup && tema.opsi.grup[mesinId];
    const temaMain = grup ? Object.assign({}, tema, { item: tema.item.filter(x => [].concat(grup).includes(x.grup)) }) : tema;
    const api = {
      tema: temaMain, panggung, tingkat: TM.pengaturan.tingkat, mudah: TM.pengaturan.tingkat === 'mudah',
      progres: (i, n) => { progres.textContent = n ? i + '/' + n : String(i); },
      bersih: f => bersihMain.push(f),
      soal: teks => { let s = panggung.querySelector('.soal'); if (!s) { s = el('div', { class: 'soal' }); panggung.prepend(s); } s.textContent = teks; return s; },
      selesai: bintangN => akhir(t, mesinId, bintangN)
    };
    try { m.mulai(api); } catch (e) { console.error(e); TM.pakrt('Ups, permainan ini belum bisa dimainkan.', { pose: 'pikir' }); }
  }
  function akhir(t, mesinId, n) {
    n = Math.max(1, Math.min(3, n || 3));
    catatBintang(t.id, mesinId, n);
    const st = stikerku(), baru = !st[t.id];
    if (baru) { st[t.id] = Date.now(); TM.simpan.taruh('stiker', st); }
    TM.bunyi('menang'); TM.konfeti();
    TM.pakrt(n === 3 ? 'Luar biasa! Tiga bintang untukmu!' : 'Hebat! Kamu sudah menyelesaikannya!', { pose: 'senang', lama: 5000 });
    const tema = cacheTema[t.id] || {};
    const isi = [
      el('div', { class: 'tengah bintang-akhir', teks: '⭐'.repeat(n) + '☆'.repeat(3 - n) }),
      el('h2', { class: 'tengah', teks: 'Selesai!' }),
      baru ? el('div', { class: 'stiker-baru' }, [el('div', { class: 'stiker' }, TM.img(srcIkon(t.ikon))), el('b', { teks: 'Stiker baru: ' + t.nama + '!' }), el('span', { class: 'kecil', teks: 'Lihat di Buku Stiker 📒' })]) : null,
      el('div', { class: 'baris', gaya: 'justify-content:center;margin-top:8px' }, [
        el('button', { class: 'btn-dua', teks: 'Pilih lain', onclick: () => { tutup(); kembaliDari(t)(); } }),
        el('button', { class: 'btn-utama', teks: 'Main lagi', onclick: () => { tutup(); mulaiMain(t, mesinId); } })
      ])
    ];
    if (tema.cetak && !REKAM) isi.push(el('p', { class: 'tengah kecil', gaya: 'margin-top:14px' }, [
      el('button', { class: 'btn-dua', gaya: 'font-size:16px', teks: '🖨️ Mau versi cetaknya? (orang tua)', onclick: () => TM.gerbang(() => TM.bukaTautan(tema.cetak)) })
    ]));
    const tutup = TM.modal(isi, { lepas: false });
  }
  TM.mulaiMain = mulaiMain;

  // ---------- Buku Stiker ----------
  function bukuStiker() {
    if (!katalog) return;
    const st = stikerku();
    const total = katalog.tema.length, punya = katalog.tema.filter(t => st[t.id]).length;
    const halaman = [1, 2, 3].filter(n => katalog.tema.some(t => duniaDari(t) === n)).map(n => {
      const d = infoDunia(n), isi = katalog.tema.filter(t => duniaDari(t) === n);
      return el('div', { class: 'halaman-stiker', gaya: `background:linear-gradient(160deg,${d.warna[1]}55,${d.warna[0]}33)` }, [
        el('h3', { teks: d.nama }),
        el('div', { class: 'grid-stiker' }, isi.map(t => el('div', { class: 'stiker' + (st[t.id] ? '' : ' belum'), title: t.nama }, [
          TM.img(srcIkon(t.ikon)), el('span', { teks: st[t.id] ? t.nama : (terbuka(t) ? '?' : '🔒') })
        ])))
      ]);
    });
    const hd = katalog.hadiah || [], hk = TM.simpan.ambil('hadiah', {});
    if (hd.length) halaman.push(el('div', { class: 'halaman-stiker', gaya: 'background:linear-gradient(160deg,#FFE6A855,#F7B26A33)' }, [
      el('h3', { teks: '🎁 Stiker Hadiah dari Buku Cetak' }),
      el('div', { class: 'grid-stiker' }, hd.map(h => el('div', { class: 'stiker' + (hk[h.id] ? '' : ' belum'), title: h.nama }, [
        TM.img(srcIkon(h.ikon)), el('span', { teks: hk[h.id] ? h.nama : '?' })]))),
      el('p', { class: 'kecil', teks: 'Selesaikan misi di buku cetak little finds by Lia, lalu pindai QR-nya.' })]));
    const tutup = TM.modal([
      el('h2', { teks: '📒 Buku Stiker' }),
      el('p', { teks: 'Selesaikan permainan untuk mengumpulkan stiker! (' + punya + '/' + total + ')' }),
      ...halaman,
      el('div', { class: 'tengah', gaya: 'margin-top:12px' }, el('button', { class: 'btn-utama', teks: 'Tutup', onclick: () => tutup() }))
    ]);
    TM.pakrt(punya ? 'Wah, koleksimu sudah ' + punya + ' stiker!' : 'Ayo kumpulkan stiker pertamamu!', { pose: 'senang' });
  }

  // ---------- tautan dari QR buku cetak ----------
  // ?main=<idTema>[&m=<idPermainan>] membuka permainan; ?hadiah=<id> memberi stiker hadiah.
  function prosesTautan() {
    const q = new URLSearchParams(location.search), idMain = q.get('main'), idHadiah = q.get('hadiah'), idM = q.get('m'), idCerita = q.get('cerita');
    if (!idMain && !idHadiah && !idCerita) return;
    try { q.delete('main'); q.delete('hadiah'); q.delete('m'); q.delete('cerita'); history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '')); } catch (e) {}
    // ?cerita=1 membuka Rumah Cerita; ?cerita=jld1 langsung ke jilidnya (dari kartu akses atau halaman promo)
    if (idCerita && TM.cerita) {
      (async () => { await TM.cerita.muatKatalog(); const p = TM.cerita.cari(idCerita); if (p && p.jenis === 'jilid') TM.cerita.bukaJilid(p); else TM.cerita.buka(); })();
      return;
    }
    if (idHadiah) {
      const h = (katalog.hadiah || []).find(x => x.id === idHadiah);
      if (!h) { TM.pakrt('Stiker hadiah ini belum tersedia. Coba lagi nanti, ya.', { pose: 'pikir' }); return; }
      const hk = TM.simpan.ambil('hadiah', {}), baru = !hk[h.id];
      if (baru) { hk[h.id] = Date.now(); TM.simpan.taruh('hadiah', hk); }
      TM.bunyi('menang');
      const tutup = TM.modal([
        el('div', { class: 'stiker-baru' }, [el('div', { class: 'stiker' }, TM.img(srcIkon(h.ikon))), el('b', { teks: (baru ? 'Stiker hadiah baru: ' : 'Kamu sudah punya: ') + h.nama + '!' }),
          el('span', { class: 'kecil', teks: h.sumber ? 'Dari buku ' + h.sumber : 'Dari buku cetak' })]),
        el('div', { class: 'tengah', gaya: 'margin-top:12px' }, [el('button', { class: 'btn-dua', teks: '📒 Buku Stiker', onclick: () => { tutup(); bukuStiker(); } }), ' ', el('button', { class: 'btn-utama', teks: 'Asyik!', onclick: () => tutup() })])]);
      TM.pakrt(baru ? 'Hebat! Misimu di buku selesai. Ini stiker hadiahnya!' : 'Stiker ini sudah ada di Buku Stiker-mu.', { pose: 'senang' });
      return;
    }
    const t = katalog.tema.find(x => x.id === idMain);
    if (!t) return;
    if (!terbuka(t)) return terkunci(t);
    if (duniaDari(t) > 1) return mulaiMain(t, t.mesin);
    if (idM && t.permainan.includes(idM)) return mulaiMain(t, idM);
    bukaTema(t);
  }

  // ---------- batas waktu main ----------
  const hariIni = () => new Date().toISOString().slice(0, 10);
  function catatanWaktu() { const w = TM.simpan.ambil('waktu', {}); return w.hari === hariIni() ? w : { hari: hariIni(), detik: 0, tambah: 0 }; }
  function waktuHabis() {
    const b = +TM.pengaturan.batas || 0; if (!b || REKAM) return false;
    const w = catatanWaktu(); return w.detik >= (b + (w.tambah || 0)) * 60;
  }
  let modalIstirahat = null;
  function istirahat() {
    if (modalIstirahat) return;
    bersihkan(); TM.diam();
    TM.pose('pikir');
    modalIstirahat = TM.modal([
      el('div', { class: 'tengah', gaya: 'font-size:64px' }, '😴'),
      el('h2', { class: 'tengah', teks: 'Waktunya istirahat, ya!' }),
      el('p', { class: 'tengah', teks: 'Pak RT juga mau tidur siang. Kita main lagi besok!' }),
      el('div', { class: 'tengah', gaya: 'margin-top:12px' }, el('button', { class: 'btn-dua', gaya: 'font-size:16px', teks: '👪 Tambah 10 menit (orang tua)', onclick: () => TM.gerbang(() => {
        const w = catatanWaktu(); w.tambah = (w.tambah || 0) + 10; TM.simpan.taruh('waktu', w);
        const m = modalIstirahat; modalIstirahat = null; m(); gambarLobi();
      }) }))
    ], { lepas: false });
    TM.gumam('Hoaam, waktunya istirahat ya!');
    gambarLobi();
  }
  setInterval(() => {
    if (document.hidden || !TM.pengaturan.batas || REKAM) return;
    const w = catatanWaktu(); w.detik += 10; TM.simpan.taruh('waktu', w);
    if (waktuHabis()) istirahat();
  }, 10000);

  const perGerbang = () => !katalog || katalog.modeJual !== 'item';
  // ---------- Pojok Orang Tua ----------
  function pojokOrtu(sorot) {
    const L = (katalog && katalog.tautan) || {};
    const inp = el('input', { placeholder: 'contoh: HEWAN-7K3P9Q', autocapitalize: 'characters', autocomplete: 'off' });
    const pesan = el('div', { class: 'pesan' });
    const buka = async () => {
      if (!inp.value.trim()) return;
      pesan.textContent = 'Memeriksa kode…';
      const h = katalog ? await TM.cobaKode(inp.value, katalog) : { terbuka: [] };
      if (TM.cerita && !h.galat) { try { h.terbuka = h.terbuka.concat((await TM.cerita.cobaKode(inp.value)).terbuka); } catch (e) {} }
      if (h.galat) pesan.textContent = h.galat;
      else if (h.terbuka.length) { pesan.textContent = '✅ Terbuka: ' + h.terbuka.map(t => t.nama).join(', '); TM.bunyi('menang'); inp.value = ''; setTimeout(() => { tutup(); gambarLobi(); }, 1600); }
      else pesan.textContent = 'Kode tidak cocok, atau semuanya sudah terbuka. Periksa lagi huruf dan angkanya.';
    };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') buka(); });
    const baris = t => {
      const b = terbuka(t), d = infoDunia(duniaDari(t));
      return el(b ? 'div' : 'a', { class: 'tautan', href: b ? null : (t.beli || d.beli || L.lynk), target: '_blank', rel: 'noopener', gaya: sorot && sorot.id === t.id ? 'outline:3px solid var(--oranye)' : '' }, [
        TM.img(srcIkon(t.ikon), { gaya: 'width:36px;height:36px;object-fit:contain' }),
        el('div', {}, [el('b', { teks: t.nama }), el('div', { class: 'kecil', teks: duniaDari(t) > 1 ? (TM.mesin[t.mesin] ? TM.mesin[t.mesin].ket : '') : t.permainan.length + ' permainan' })]),
        el('span', { class: 'ka', teks: t.gratis ? 'Gratis' : b ? '✅ Terbuka' : 'Beli ›' })
      ]);
    };
    const ringkas = t => el('div', { class: 'tautan', gaya: 'padding:6px 10px;margin:3px 0' }, [
      TM.img(srcIkon(t.ikon), { gaya: 'width:28px;height:28px;object-fit:contain' }), el('span', { teks: t.nama }),
      el('span', { class: 'ka', teks: t.gratis ? 'Gratis' : terbuka(t) ? '✅' : '🔒' })]);
    const daftar = !katalog ? [] : perGerbang() ? [1, 2, 3].flatMap(n => {
      const isi = katalog.tema.filter(t => duniaDari(t) === n); if (!isi.length) return [];
      const d = infoDunia(n), kunci = isi.filter(t => !t.gratis && !terbuka(t)).length;
      const beli = n === 1 ? (L.semua || L.lynk) : (d.beli || L.lynk);
      return [el('h3', { teks: (n === 1 ? '🌳 ' : n === 2 ? '🏕️ ' : '🏠 ') + d.nama }),
        kunci ? el('a', { class: 'tautan', href: beli, target: '_blank', rel: 'noopener', gaya: 'background:#FFF3D6' + (sorot && duniaDari(sorot) === n ? ';outline:3px solid var(--oranye)' : '') }, [el('span', { teks: '🔑' }),
          el('div', {}, [el('b', { teks: 'Akses ' + d.nama }), el('div', { class: 'kecil', teks: kunci + ' masih terkunci · buka semuanya sekaligus' })]), el('span', { class: 'ka', teks: 'Beli ›' })])
          : el('div', { class: 'tautan', gaya: 'background:#E6F8EC' }, [el('span', { teks: '✅' }), el('b', { teks: 'Semua sudah terbuka' })]),
        ...isi.map(ringkas)];
    }) : [1, 2, 3].flatMap(n => {
      const isi = katalog.tema.filter(t => duniaDari(t) === n); if (!isi.length) return [];
      const d = infoDunia(n);
      return [el('h3', { teks: (n === 1 ? '🌳 ' : n === 2 ? '🏕️ ' : '🏠 ') + d.nama }),
        d.beli ? el('a', { class: 'tautan', href: d.beli, target: '_blank', rel: 'noopener', gaya: 'background:#FFF3D6' }, [el('span', { teks: '🔑' }), el('b', { teks: 'Buka seluruh ' + d.nama }), el('span', { class: 'ka', teks: 'Beli ›' })]) : null,
        ...isi.map(baris)];
    });
    const adaKunci = katalog && katalog.tema.some(t => !t.gratis && !terbuka(t));
    if ((L.induk || perGerbang()) && adaKunci) daftar.unshift(el('a', { class: 'tautan', href: L.induk || L.lynk, target: '_blank', rel: 'noopener', gaya: 'background:#FFE7C2' }, [el('span', { teks: '🗝️' }), el('div', {}, [el('b', { teks: 'Kunci Induk' }), el('div', { class: 'kecil', teks: 'Membuka ketiga gerbang sekaligus' })]), el('span', { class: 'ka', teks: 'Beli ›' })]));
    const cetak = katalog ? katalog.tema.filter(t => t.cetak).map(t => el('a', { class: 'tautan', href: t.cetak, target: '_blank', rel: 'noopener' }, [
      el('span', { teks: '🖨️' }), el('div', {}, [el('b', { teks: 'Lembar cetak ' + t.nama })]), el('span', { class: 'ka', teks: '›' })])) : [];
    // suara
    const gaya = el('select', { onchange: e => { TM.pengaturan.gaya = e.target.value; TM.simpanAtur(); } }, [
      el('option', { value: 'gumam', teks: 'Pak RT bergumam, kata penting diucapkan (disarankan)' }),
      el('option', { value: 'bicara', teks: 'Pak RT berbicara dengan suara HP' })]);
    gaya.value = TM.pengaturan.gaya || 'gumam';
    const vs = TM.daftarSuara();
    const pilihSuara = el('select', { onchange: e => { TM.pengaturan.suaraNama = e.target.value; TM.simpanAtur(); TM.pilihSuara(); } },
      [el('option', { value: '', teks: 'Otomatis (terbaik yang tersedia)' })].concat(vs.map(v => el('option', { value: v.name, teks: v.name }))));
    pilihSuara.value = TM.pengaturan.suaraNama || '';
    const batas = el('select', { onchange: e => { TM.pengaturan.batas = +e.target.value; TM.simpanAtur(); } },
      [[0, 'Tanpa batas'], [15, '15 menit per hari'], [30, '30 menit per hari'], [45, '45 menit per hari'], [60, '60 menit per hari']].map(([v, n]) => el('option', { value: v, teks: n })));
    batas.value = String(TM.pengaturan.batas || 0);
    const sisa = () => { const b = +TM.pengaturan.batas; if (!b) return ''; const w = catatanWaktu(); return 'Sudah main hari ini: ' + Math.floor(w.detik / 60) + ' menit.'; };
    const pasang = el('div');
    if (TM.promptPasang) pasang.appendChild(el('button', { class: 'btn-utama', gaya: 'font-size:19px', teks: '📲 Pasang di HP ini', onclick: async () => { TM.promptPasang.prompt(); TM.promptPasang = null; } }));
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    pasang.appendChild(el('p', { teks: ios ? 'iPhone/iPad: buka di Safari, ketuk tombol Bagikan (kotak dengan panah), lalu pilih "Tambahkan ke Layar Utama".'
      : 'Android: ketuk menu ⋮ di Chrome, lalu pilih "Tambahkan ke layar utama" atau "Instal aplikasi".' }));
    pasang.appendChild(el('p', { class: 'kecil', teks: 'Setelah dibuka sekali, Taman Main bisa dimainkan tanpa internet.' }));
    const hapus = el('button', { class: 'btn-dua', gaya: 'font-size:16px', teks: 'Hapus kode, bintang, stiker & kemajuan cerita di HP ini', onclick: () => {
      const t2 = TM.modal([el('h2', { teks: 'Yakin?' }), el('p', { teks: 'Semua kode, bintang, stiker, kemajuan cerita, foto warnai, dan rekaman suara di HP ini akan dihapus. Simpan kartu akses Anda agar bisa memasukkan kode lagi.' }),
        el('div', { class: 'baris' }, [el('button', { class: 'btn-dua', teks: 'Batal', onclick: () => t2() }),
          el('button', { class: 'btn-utama', teks: 'Hapus', onclick: () => { ['kunci', 'kode', 'bintang', 'stiker', 'hadiah'].concat(TM.cerita ? TM.cerita.semuaKunciSimpan() : []).forEach(TM.simpan.hapus); if (TM.cerita) TM.cerita.idb.kosongkan(); t2(); tutup(); gambarLobi(); } })])]);
    } });
    const tutup = TM.modal([
      el('h2', { teks: '👪 Pojok Orang Tua' }),
      el('h3', { teks: 'Masukkan kode akses' }),
      el('p', { class: 'kecil', teks: 'Kode ada di kartu akses PDF yang Anda terima setelah membeli.' }),
      el('div', { class: 'baris' }, [inp, el('button', { class: 'btn-utama', teks: 'Buka', onclick: buka })]), pesan,
      ...daftar,
      ...(TM.cerita ? TM.cerita.barisOrtu() : []),
      cetak.length ? el('h3', { teks: 'Lembar cetak' }) : null, ...cetak,
      el('h3', { teks: 'Batas waktu main' }), batas, el('p', { class: 'kecil', teks: sisa() || 'Bila diaktifkan, Pak RT mengajak istirahat saat waktunya habis.' }),
      el('h3', { teks: 'Suara' }), gaya,
      el('p', { class: 'kecil', gaya: 'margin-top:8px', teks: vs.length ? 'Pilih suara bahasa Indonesia di HP ini:' : 'Suara bahasa Indonesia belum terpasang di HP ini. Tulisan tetap muncul di gelembung Pak RT. Di Android: Setelan › Bahasa › Output teks-ke-ucapan.' }),
      vs.length ? el('div', { class: 'baris' }, [pilihSuara, el('button', { class: 'btn-dua', teks: '▶ Coba', onclick: () => TM.ucap('Halo! Ayo main bersama Pak RT.') })]) : null,
      el('h3', { teks: 'Ikuti kami' }),
      el('a', { class: 'tautan', href: L.instagram || 'https://instagram.com/littlefindsbylia', target: '_blank', rel: 'noopener' }, [el('span', { teks: '📷' }), el('b', { teks: 'Instagram @littlefindsbylia' }), el('span', { class: 'ka', teks: '›' })]),
      el('a', { class: 'tautan', href: L.lynk || 'https://lynk.id/kap29', target: '_blank', rel: 'noopener' }, [el('span', { teks: '🛍️' }), el('b', { teks: 'Semua produk little finds by Lia' }), el('span', { class: 'ka', teks: '›' })]),
      el('h3', { teks: 'Pasang di HP' }), pasang,
      el('h3', { teks: 'Aman untuk anak' }),
      el('p', { teks: 'Tanpa iklan, tanpa login, dan tanpa mengumpulkan data anak. Kode, bintang, stiker, nama si kecil, foto warnai, dan rekaman suara hanya tersimpan di HP ini.' }),
      el('div', { gaya: 'margin-top:10px' }, hapus),
      el('div', { class: 'tengah', gaya: 'margin-top:16px' }, el('button', { class: 'btn-utama', teks: 'Tutup', onclick: () => tutup() }))
    ]);
  }

  // ---------- mulai ----------
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); TM.promptPasang = e; });
  if (REKAM) document.addEventListener('pointerdown', e => {
    const r = el('div', { class: 'ripple', gaya: `left:${e.clientX}px;top:${e.clientY}px` }); document.body.appendChild(r); setTimeout(() => r.remove(), 600);
  }, true);

  async function mulai() {
    gambarLobi();
    try { await muatKatalog(); gambarLobi(true); if (waktuHabis()) istirahat(); else prosesTautan(); }
    catch (e) { TM.pakrt('Sambungkan internet sekali dulu, ya, supaya Taman Main bisa disiapkan.', { pose: 'pikir', lama: 0 }); }
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  TM.keLobi = () => gambarLobi();
  TM.pojokOrtu = sorot => pojokOrtu(sorot);
  document.addEventListener('DOMContentLoaded', mulai);
})(window.TM);
