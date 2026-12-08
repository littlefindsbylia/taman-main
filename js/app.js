/* Taman Main · aplikasi: lobi, layar tema, layar permainan, Pojok Orang Tua */
(function (TM) {
  'use strict';
  const el = TM.el;
  TM.mesin = TM.mesin || {};
  const app = () => document.getElementById('aplikasi');
  const REKAM = /[?&]rekam=1/.test(location.search);
  let katalog = null;
  let tampilan = 'tema';        // 'tema' | 'permainan'
  let bersihMain = [];

  // ---------- data ----------
  async function muatKatalog() {
    const r = await fetch('tema/katalog.json', { cache: 'no-cache' });
    katalog = await r.json();
    TM.katalog = katalog;
    try { const baru = await TM.cobaUlangKode(katalog); if (baru.length) gambarLobi(); } catch (e) {}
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
  const bersihkan = () => { bersihMain.forEach(f => { try { f(); } catch (e) {} }); bersihMain = []; };

  // ---------- kerangka ----------
  function kerangka(bilah, isi) {
    bersihkan();
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    const a = TM.kosongkan(app());
    a.appendChild(el('div', { class: 'layar' }, [bilah, isi]));
    a.appendChild(el('div', { class: 'pakrt' }, [TM.img(TM.pakrtGambar), el('div', { class: 'gelembung' })]));
    a.appendChild(el('div', { class: 'tanda-air', teks: '@littlefindsbylia' }));
  }
  const tombolOrtu = () => REKAM ? el('span', { gaya: 'width:52px' }) :
    el('button', { class: 'bulat', title: 'Pojok Orang Tua', teks: '👪', onclick: () => { TM.bunyi('klik'); TM.gerbang(pojokOrtu); } });
  const tombolSuara = () => el('button', { class: 'bulat', title: 'Suara', teks: TM.pengaturan.suara ? '🔊' : '🔇', onclick: e => {
    TM.pengaturan.suara = !TM.pengaturan.suara; TM.pengaturan.efek = TM.pengaturan.suara; TM.simpanAtur();
    e.currentTarget.textContent = TM.pengaturan.suara ? '🔊' : '🔇'; if (!TM.pengaturan.suara && 'speechSynthesis' in window) speechSynthesis.cancel();
  } });

  // ---------- lobi ----------
  function gambarLobi(sapa) {
    TM.temaAktif = null;
    warnai(['#4CA4A5', '#8FD3D4']);
    const bilah = el('div', { class: 'bilah' }, [tombolSuara(), el('div', { class: 'tengah' }), tombolOrtu()]);
    const g = el('div', { class: 'gulir' });
    g.appendChild(el('div', { class: 'kepala' }, [el('h1', { teks: 'Taman Main' }), el('p', { teks: 'little finds by Lia' })]));
    g.appendChild(el('div', { class: 'tab' }, [
      el('button', { class: tampilan === 'tema' ? 'aktif' : '', teks: 'Pilih tema', onclick: () => { tampilan = 'tema'; TM.bunyi('klik'); gambarLobi(); } }),
      el('button', { class: tampilan === 'permainan' ? 'aktif' : '', teks: 'Pilih permainan', onclick: () => { tampilan = 'permainan'; TM.bunyi('klik'); gambarLobi(); } })
    ]));
    g.appendChild(pilihTingkat());
    if (!katalog) g.appendChild(el('p', { class: 'subjudul', teks: 'Memuat…' }));
    else if (tampilan === 'tema') isiRakTema(g, t => bukaTema(t));
    else isiRakPermainan(g);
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
    return el('button', { class: 'kartu-tema' + (buka ? '' : ' terkunci'), gaya: `background:linear-gradient(160deg,${t.warna[1]},${t.warna[0]})`, onclick: () => { TM.bunyi('klik'); klik(t); } }, [
      t.gratis ? el('span', { class: 'lencana gratis', teks: 'GRATIS' }) : !buka ? el('span', { class: 'lencana', teks: '🔒' }) : null,
      TM.img(t.ikon.includes('/') ? t.ikon : TM.gambarEmoji(t.ikon)),
      el('b', { teks: t.nama }), el('span', { teks: t.permainan.length + ' permainan' })
    ]);
  }
  function isiRakTema(g, klik, saring) {
    const rak = [['umum', 'Rak Umum', 'Tema sehari-hari untuk si kecil'], ['ktt', 'Seri Kos Tanggal Tua', 'Main bareng warga kos Pak RT']];
    rak.forEach(([id, nama, ket]) => {
      const daftar = katalog.tema.filter(t => (t.rak || 'umum') === id && (!saring || saring(t)));
      if (!daftar.length) return;
      g.appendChild(el('div', { class: 'rak' }, [nama, el('small', { teks: ket })]));
      g.appendChild(el('div', { class: 'grid' }, daftar.map(t => kartuTema(t, klik))));
    });
  }
  function isiRakPermainan(g) {
    const ada = new Set(); katalog.tema.forEach(t => t.permainan.forEach(p => ada.add(p)));
    g.appendChild(el('div', { class: 'daftar', gaya: 'margin-top:8px' }, Object.keys(TM.mesin).filter(id => ada.has(id)).map(id => {
      const m = TM.mesin[id];
      const n = katalog.tema.filter(t => t.permainan.includes(id)).length;
      return el('button', { class: 'kartu-main', onclick: () => { TM.bunyi('klik'); pilihTemaUntuk(id); } }, [
        el('div', { class: 'ik', teks: m.ikon }), el('div', {}, [el('b', { teks: m.nama }), el('span', { teks: m.ket })]),
        el('div', { class: 'bt', teks: n + ' tema ›' })
      ]);
    })));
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

  // ---------- layar tema ----------
  async function bukaTema(t) {
    if (!terbuka(t)) return terkunci(t);
    warnai(t.warna);
    const bilah = el('div', { class: 'bilah' }, [el('button', { class: 'bulat', teks: '⬅️', onclick: () => gambarLobi() }), el('div', { class: 'tengah', teks: t.nama }), tombolOrtu()]);
    const g = el('div', { class: 'gulir' });
    g.appendChild(el('div', { class: 'kepala' }, [TM.img(t.ikon.includes('/') ? t.ikon : TM.gambarEmoji(t.ikon), { gaya: 'width:90px;height:90px;object-fit:contain' })]));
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
    TM.pakrt('Tema ini masih digembok. Minta ayah atau bunda membukanya, ya.', { pose: 'pikir' });
    const tutup = TM.modal([
      el('div', { class: 'tengah' }, [TM.img(TM.gambarEmoji('gembok'), { gaya: 'width:80px' })]),
      el('h2', { class: 'tengah', teks: t.nama + ' masih terkunci' }),
      el('p', { class: 'tengah', teks: 'Minta orang tua membukanya di Pojok Orang Tua.' }),
      el('div', { class: 'baris', gaya: 'justify-content:center;margin-top:12px' }, [
        el('button', { class: 'btn-dua', teks: 'Nanti', onclick: () => tutup() }),
        el('button', { class: 'btn-utama', teks: '👪 Orang tua', onclick: () => { tutup(); TM.gerbang(() => pojokOrtu(t)); } })
      ])
    ]);
  }

  // ---------- layar permainan ----------
  async function mulaiMain(t, mesinId) {
    let tema;
    try { tema = await muatTema(t); } catch (e) { TM.pakrt('Tema belum bisa dibuka. Coba sambungkan internet sebentar.', { pose: 'pikir' }); return; }
    TM.temaAktif = tema; warnai(tema.warna);
    const m = TM.mesin[mesinId];
    const progres = el('div', { class: 'pil', teks: '' });
    const bilah = el('div', { class: 'bilah' }, [
      el('button', { class: 'bulat', teks: '⬅️', onclick: () => bukaTema(t) }),
      el('div', { class: 'tengah', teks: m.nama }), progres,
      el('button', { class: 'bulat', teks: '🔄', onclick: () => { TM.bunyi('klik'); mulaiMain(t, mesinId); } })
    ]);
    const panggung = el('div', { class: 'panggung' });
    kerangka(bilah, panggung);
    // sebagian tema memakai kelompok benda berbeda per permainan (mis. warga vs barang warung)
    const grup = tema.opsi && tema.opsi.grup && tema.opsi.grup[mesinId];
    const temaMain = grup ? Object.assign({}, tema, { item: tema.item.filter(x => [].concat(grup).includes(x.grup)) }) : tema;
    const api = {
      tema: temaMain, panggung, tingkat: TM.pengaturan.tingkat, mudah: TM.pengaturan.tingkat === 'mudah',
      progres: (i, n) => { progres.textContent = i + '/' + n; },
      bersih: f => bersihMain.push(f),
      soal: teks => { let s = panggung.querySelector('.soal'); if (!s) { s = el('div', { class: 'soal' }); panggung.prepend(s); } s.textContent = teks; return s; },
      selesai: bintangN => akhir(t, mesinId, bintangN)
    };
    try { m.mulai(api); } catch (e) { console.error(e); TM.pakrt('Ups, permainan ini belum bisa dimainkan.', { pose: 'pikir' }); }
  }
  function akhir(t, mesinId, n) {
    n = Math.max(1, Math.min(3, n || 3));
    catatBintang(t.id, mesinId, n);
    TM.bunyi('menang'); TM.konfeti();
    TM.pakrt(n === 3 ? 'Luar biasa! Tiga bintang untukmu!' : 'Hebat! Kamu sudah menyelesaikannya!', { pose: 'senang', lama: 5000 });
    const tema = cacheTema[t.id] || {};
    const isi = [
      el('div', { class: 'tengah bintang-akhir', teks: '⭐'.repeat(n) + '☆'.repeat(3 - n) }),
      el('h2', { class: 'tengah', teks: 'Selesai!' }),
      el('div', { class: 'baris', gaya: 'justify-content:center;margin-top:8px' }, [
        el('button', { class: 'btn-dua', teks: 'Pilih lain', onclick: () => { tutup(); bukaTema(t); } }),
        el('button', { class: 'btn-utama', teks: 'Main lagi', onclick: () => { tutup(); mulaiMain(t, mesinId); } })
      ])
    ];
    if (tema.cetak && !REKAM) isi.push(el('p', { class: 'tengah kecil', gaya: 'margin-top:14px' }, [
      el('button', { class: 'btn-dua', gaya: 'font-size:16px', teks: '🖨️ Mau versi cetaknya? (orang tua)', onclick: () => TM.gerbang(() => TM.bukaTautan(tema.cetak)) })
    ]));
    const tutup = TM.modal(isi, { lepas: false });
  }

  // ---------- Pojok Orang Tua ----------
  function pojokOrtu(sorot) {
    const L = (katalog && katalog.tautan) || {};
    const inp = el('input', { placeholder: 'contoh: HEWAN-7K3P9Q', autocapitalize: 'characters', autocomplete: 'off' });
    const pesan = el('div', { class: 'pesan' });
    const buka = async () => {
      if (!inp.value.trim()) return;
      pesan.textContent = 'Memeriksa kode…';
      const h = await TM.cobaKode(inp.value, katalog);
      if (h.galat) pesan.textContent = h.galat;
      else if (h.terbuka.length) { pesan.textContent = '✅ Terbuka: ' + h.terbuka.map(t => t.nama).join(', '); TM.bunyi('menang'); inp.value = ''; gambarLobi(); }
      else pesan.textContent = 'Kode tidak cocok, atau tema itu sudah terbuka. Periksa lagi huruf dan angkanya.';
    };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') buka(); });
    const daftarTema = katalog ? katalog.tema.map(t => {
      const b = terbuka(t);
      return el(b ? 'div' : 'a', { class: 'tautan', href: b ? null : (t.beli || L.lynk), target: '_blank', rel: 'noopener', gaya: sorot && sorot.id === t.id ? 'outline:3px solid var(--oranye)' : '' }, [
        TM.img(t.ikon.includes('/') ? t.ikon : TM.gambarEmoji(t.ikon), { gaya: 'width:36px;height:36px;object-fit:contain' }),
        el('div', {}, [el('b', { teks: t.nama }), el('div', { class: 'kecil', teks: t.permainan.length + ' permainan' })]),
        el('span', { class: 'ka', teks: t.gratis ? 'Gratis' : b ? '✅ Terbuka' : 'Beli ›' })
      ]);
    }) : [];
    const cetak = katalog ? katalog.tema.filter(t => t.cetak).map(t => el('a', { class: 'tautan', href: t.cetak, target: '_blank', rel: 'noopener' }, [
      el('span', { teks: '🖨️' }), el('div', {}, [el('b', { teks: 'Lembar cetak ' + t.nama })]), el('span', { class: 'ka', teks: '›' })])) : [];
    const pasang = el('div');
    if (TM.promptPasang) pasang.appendChild(el('button', { class: 'btn-utama', gaya: 'font-size:19px', teks: '📲 Pasang di HP ini', onclick: async () => { TM.promptPasang.prompt(); TM.promptPasang = null; } }));
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    pasang.appendChild(el('p', { teks: ios ? 'iPhone/iPad: buka di Safari, ketuk tombol Bagikan (kotak dengan panah), lalu pilih "Tambahkan ke Layar Utama".'
      : 'Android: ketuk menu ⋮ di Chrome, lalu pilih "Tambahkan ke layar utama" atau "Instal aplikasi".' }));
    pasang.appendChild(el('p', { class: 'kecil', teks: 'Setelah dibuka sekali, Taman Main bisa dimainkan tanpa internet.' }));
    const hapus = el('button', { class: 'btn-dua', gaya: 'font-size:16px', teks: 'Hapus kode & bintang di HP ini', onclick: () => {
      const t2 = TM.modal([el('h2', { teks: 'Yakin?' }), el('p', { teks: 'Semua kode dan bintang di HP ini akan dihapus. Simpan kartu akses Anda agar bisa memasukkan kode lagi.' }),
        el('div', { class: 'baris' }, [el('button', { class: 'btn-dua', teks: 'Batal', onclick: () => t2() }),
          el('button', { class: 'btn-utama', teks: 'Hapus', onclick: () => { ['kunci', 'kode', 'bintang'].forEach(TM.simpan.hapus); t2(); tutup(); gambarLobi(); } })])]);
    } });
    const tutup = TM.modal([
      el('h2', { teks: '👪 Pojok Orang Tua' }),
      el('h3', { teks: 'Masukkan kode akses' }),
      el('p', { class: 'kecil', teks: 'Kode ada di kartu akses PDF yang Anda terima setelah membeli.' }),
      el('div', { class: 'baris' }, [inp, el('button', { class: 'btn-utama', teks: 'Buka', onclick: buka })]), pesan,
      el('h3', { teks: 'Tema' }), ...daftarTema,
      cetak.length ? el('h3', { teks: 'Lembar cetak' }) : null, ...cetak,
      el('h3', { teks: 'Ikuti kami' }),
      el('a', { class: 'tautan', href: L.instagram || 'https://instagram.com/littlefindsbylia', target: '_blank', rel: 'noopener' }, [el('span', { teks: '📷' }), el('b', { teks: 'Instagram @littlefindsbylia' }), el('span', { class: 'ka', teks: '›' })]),
      el('a', { class: 'tautan', href: L.lynk || 'https://lynk.id/kap29', target: '_blank', rel: 'noopener' }, [el('span', { teks: '🛍️' }), el('b', { teks: 'Semua produk little finds by Lia' }), el('span', { class: 'ka', teks: '›' })]),
      el('h3', { teks: 'Pasang di HP' }), pasang,
      el('h3', { teks: 'Aman untuk anak' }),
      el('p', { teks: 'Tanpa iklan, tanpa login, dan tanpa mengumpulkan data anak. Kode dan bintang hanya tersimpan di HP ini.' }),
      el('h3', { teks: 'Suara' }),
      el('p', { class: 'kecil', teks: TM.adaSuaraIndonesia() ? 'Suara bahasa Indonesia aktif.' : 'Suara bahasa Indonesia belum terpasang di HP ini. Tulisan tetap muncul di gelembung Pak RT. Di Android, pasang lewat Setelan › Bahasa › Output teks-ke-ucapan.' }),
      el('div', { gaya: 'margin-top:10px' }, hapus),
      el('div', { class: 'tengah', gaya: 'margin-top:16px' }, el('button', { class: 'btn-utama', teks: 'Tutup', onclick: () => tutup() }))
    ]);
  }

  // ---------- mulai ----------
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); TM.promptPasang = e; });
  if (REKAM) document.addEventListener('pointerdown', e => {
    const r = el('div', { class: 'ripple', gaya: `left:${e.clientX}px;top:${e.clientY}px` }); document.body.appendChild(r); setTimeout(() => r.remove(), 600);
  }, true);
  document.addEventListener('pointerdown', () => { try { TM.bunyi && null; } catch (e) {} }, { once: true });

  async function mulai() {
    gambarLobi();
    try { await muatKatalog(); gambarLobi(true); }
    catch (e) { TM.pakrt('Sambungkan internet sekali dulu, ya, supaya Taman Main bisa disiapkan.', { pose: 'pikir', lama: 0 }); }
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  TM.keLobi = () => gambarLobi();
  document.addEventListener('DOMContentLoaded', mulai);
})(window.TM);
