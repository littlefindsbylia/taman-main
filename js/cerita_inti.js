/* Taman Main · Rumah Cerita (inti): katalog produk cerita, kode akses, isi terkunci atau cicip, profil si kecil, kemajuan, penyimpanan di HP.
   Semua data anak (nama, kemajuan, foto, rekaman) hanya di HP ini. */
(function (TM) {
  'use strict';
  const el = TM.el;
  const C = TM.cerita = TM.cerita || {};
  C.katalog = null;
  const cacheIsi = {};

  // ---------- katalog ----------
  C.muatKatalog = async function () {
    const tokoh = C.muatTokoh();
    try {
      const r = await fetch('cerita/katalog.json', { cache: 'no-cache' });
      if (!r.ok) throw new Error(r.status);
      C.katalog = await r.json();
    } catch (e) { if (!C.katalog) C.katalog = null; }
    if (C.katalog) { try { await C.cobaUlang(); } catch (e) {} }
    await tokoh;
    return C.katalog;
  };
  // avatar tokoh dari Pabrik Cerita (pustaka ilustrasi): { pipit: { biasa: 'pipit_melambai', senang: …, pikir: …, kaget: …, bingung: … } }
  C.TOK = TM.simpan.ambil('cerita_tokoh', {});
  C.muatTokoh = async function () {
    try {
      const r = await fetch('cerita/tokoh.json', { cache: 'no-cache' });
      if (!r.ok) return;
      const j = await r.json();
      C.TOK = (j && j.tokoh) || {}; TM.simpan.taruh('cerita_tokoh', C.TOK);
      // simpan gambarnya lebih dulu supaya tetap tampil tanpa internet
      const semua = new Set(); Object.values(C.TOK).forEach(m => Object.values(m).forEach(v => semua.add(v)));
      semua.forEach(v => { const i = new Image(); i.src = 'cerita/tokoh/' + v + '.webp'; });
    } catch (e) {}
  };
  C.produk = () => (C.katalog && C.katalog.produk) || [];
  C.cari = id => C.produk().find(p => p.id === id);
  C.jilidSemua = () => C.produk().filter(p => p.jenis === 'jilid').sort((a, b) => a.jilid - b.jilid);

  // ---------- kode akses ----------
  C.kunci = () => TM.simpan.ambil('kunci_cerita', {});
  C.terbuka = id => !!C.kunci()[id];
  C.cobaKode = async function (kode) {
    if (!C.katalog) await C.muatKatalog();
    if (!C.katalog || !window.crypto || !crypto.subtle) return { terbuka: [] };
    const kunci = C.kunci(), terbuka = [];
    for (const p of C.produk()) {
      if (kunci[p.id] || !p.kunci || !p.kunci.length) continue;
      for (const b of p.kunci) {
        const k = await TM.bukaBungkus(kode, b);
        if (k) { kunci[p.id] = k; terbuka.push(p); delete cacheIsi[p.id]; break; }
      }
    }
    if (terbuka.length) {
      TM.simpan.taruh('kunci_cerita', kunci);
      const daftar = TM.simpan.ambil('kode_cerita', []), n = TM.normalKode(kode);
      if (!daftar.includes(n)) { daftar.push(n); TM.simpan.taruh('kode_cerita', daftar); }
    }
    return { terbuka };
  };
  // kode paket lama dicoba lagi saat ada produk baru di katalog
  C.cobaUlang = async function () {
    let baru = [];
    for (const k of TM.simpan.ambil('kode_cerita', [])) baru = baru.concat((await C.cobaKode(k)).terbuka);
    return baru;
  };

  // ---------- isi produk ----------
  C.muatIsi = async function (p) {
    const id = p.id, k = C.kunci()[id];
    if (cacheIsi[id] && (!!cacheIsi[id].cicip) === !k) return cacheIsi[id];
    let isi;
    if (k) {
      try { isi = await TM.dekripTema(await (await fetch('cerita/' + id + '.enc')).json(), k); }
      catch (e) { isi = null; }
    }
    if (!isi) { isi = await (await fetch('cerita/' + id + '.cicip.json')).json(); isi.cicip = true; }
    cacheIsi[id] = isi;
    return isi;
  };

  // ---------- profil si kecil ----------
  C.BAJU = ['#3D8BEB', '#F472B6', '#3BB273', '#F08C3C', '#8E6CCF', '#EF5B5B'];
  C.profil = () => Object.assign({ nama: '', hero: 'perempuan', baju: '#F472B6' }, TM.simpan.ambil('cerita_profil', {}));
  C.simpanProfil = p => TM.simpan.taruh('cerita_profil', p);
  C.nama = () => C.profil().nama || 'Kawan';
  C.ganti = t => String(t || '').replace(/\{nama\}/g, C.nama());

  // ---------- kemajuan per jilid ----------
  C.kemajuan = jid => Object.assign({ bab: {}, akhir: {}, benda: {}, lencana: {}, terakhir: null }, TM.simpan.ambil('cerita_jilid_' + jid, {}));
  C.simpanKemajuan = (jid, k) => TM.simpan.taruh('cerita_jilid_' + jid, k);
  C.kemajuanLain = id => TM.simpan.ambil('cerita_' + id, {});
  C.simpanLain = (id, v) => TM.simpan.taruh('cerita_' + id, v);
  // kunci penyimpanan yang dihapus bersama tombol "Hapus" di Pojok Orang Tua
  C.semuaKunciSimpan = () => {
    const k = ['kunci_cerita', 'kode_cerita', 'cerita_profil', 'cerita_tokoh', 'cerita_kuis1', 'cerita_hidup1', 'cerita_suara1'];
    try { for (let i = 0; i < localStorage.length; i++) { const n = localStorage.key(i); if (n && n.startsWith('tm_cerita_jilid_')) k.push(n.slice(3)); } } catch (e) {}
    return k;
  };

  // ---------- gambar & ikon ----------
  // ikon: id gambar Taman Main (huruf kecil) atau satu emoji biasa
  C.ikon = (ik, gaya) => /^[a-z0-9_]+$/.test(ik || '') ? TM.img(TM.gambarEmoji(ik), { class: 'ik-c', gaya: gaya || '' }) : el('span', { class: 'ik-c ik-emoji', gaya: gaya || '', teks: ik || '⭐' });
  // potret tokoh: pose dari pustaka bila ada (suasana: biasa, senang, pikir, kaget, bingung), kalau tidak gambar lama
  C.pose = (id, suasana) => { const m = C.TOK && C.TOK[id]; return m ? (m[suasana] || m.biasa || null) : null; };
  C.adaGambar = id => !!C.pose(id, 'biasa');
  C.potret = (id, suasana) => { const p = C.pose(id, suasana || 'biasa'); return p ? 'cerita/tokoh/' + p + '.webp' : 'aset/warga/' + id + '.webp'; };
  // suasana dari kalimat yang diucapkan
  C.suasana = teks => {
    const t = String(teks || '');
    if (/^(hah|eh|astaga|lho|loh|hiii*|aduh|waduh|ups|hiyaa*)\b/i.test(t) || /\?!|!\?/.test(t)) return 'kaget';
    if (/\b(bingung|kok|hmm+)\b/i.test(t)) return 'bingung';
    if (/\?/.test(t)) return 'pikir';
    if (/!|\b(wah|wow|hore+|yey|asyik|hebat|berhasil|terima kasih)\b/i.test(t)) return 'senang';
    return 'biasa';
  };
  C.NAMA = { pak_rt: 'Pak RT', pipit: 'Pipit', dodo: 'Dodo', tata: 'Tata', bu_sigap: 'Bu Sigap', mbah_kapan: 'Mbah Kapan', pak_irit: 'Pak Irit', bu_tagih: 'Bu Tagih', narator: '', hero: '' };
  C.namaPenutur = id => id === 'hero' ? C.nama() : (C.NAMA[id] != null ? C.NAMA[id] : id);

  // si kecil sebagai tokoh utama: digambar dengan SVG, bisa berkedip
  C.heroSvg = function (opsi) {
    const pf = Object.assign(C.profil(), opsi || {}), w = pf.baju || '#F472B6', g = pf.hero === 'laki';
    const O = '#3A222E', kulit = '#F4C7A1', rambut = '#3A222E';
    const kepalaRambut = g
      ? `<path d="M52 92c-4-40 26-62 50-62s56 18 50 60c-8-14-20-22-34-26 4 8 2 14-2 18-6-12-18-18-32-18 2 6 0 12-6 14-6-6-14-6-26 14z" fill="${rambut}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>`
      : `<path d="M44 120c-10-56 18-92 58-92s70 36 58 92c-6-10-10-26-12-40-20 6-50 6-78-10-4 20-14 34-26 50z" fill="${rambut}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>` +
        `<circle cx="146" cy="58" r="10" fill="${w}" stroke="${O}" stroke-width="4"/><circle cx="158" cy="66" r="8" fill="${w}" stroke="${O}" stroke-width="4"/>`;
    const bawah = g
      ? `<path d="M70 236h28v44H70zM106 236h28v44h-28z" fill="#4A5D8F" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>`
      : `<path d="M62 232h80l10 34H52z" fill="${w}" stroke="${O}" stroke-width="5" stroke-linejoin="round" opacity=".9"/><path d="M76 266h18v16H76zM110 266h18v16h-18z" fill="${kulit}" stroke="${O}" stroke-width="5"/>`;
    return `<svg viewBox="0 0 204 300" xmlns="http://www.w3.org/2000/svg" class="hero-svg">
      <ellipse cx="102" cy="292" rx="58" ry="7" fill="rgba(0,0,0,.15)"/>
      ${bawah}
      <path d="M72 280h28v10H66c0-6 2-10 6-10zM104 280h28c4 0 6 4 6 10h-34z" fill="${O}"/>
      <path d="M58 166c0-14 18-24 44-24s44 10 44 24l6 70H52z" fill="${w}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M86 150q16 12 32 0" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/>
      <g class="lengan-kiri"><path d="M60 170c-14 16-18 34-16 50" fill="none" stroke="${w}" stroke-width="20" stroke-linecap="round"/><circle cx="44" cy="224" r="10" fill="${kulit}" stroke="${O}" stroke-width="4"/></g>
      <g class="lengan-kanan"><path d="M144 170c14 16 18 34 16 50" fill="none" stroke="${w}" stroke-width="20" stroke-linecap="round"/><circle cx="160" cy="224" r="10" fill="${kulit}" stroke="${O}" stroke-width="4"/></g>
      <circle cx="102" cy="96" r="54" fill="${kulit}" stroke="${O}" stroke-width="5"/>
      ${kepalaRambut}
      <g class="mata"><ellipse cx="82" cy="104" rx="7" ry="9" fill="${O}"/><ellipse cx="122" cy="104" rx="7" ry="9" fill="${O}"/><circle cx="84" cy="101" r="2.5" fill="#fff"/><circle cx="124" cy="101" r="2.5" fill="#fff"/></g>
      <ellipse cx="70" cy="122" rx="9" ry="6" fill="#F59A9A" opacity=".7"/><ellipse cx="134" cy="122" rx="9" ry="6" fill="#F59A9A" opacity=".7"/>
      <path d="M90 126q12 12 24 0" fill="none" stroke="${O}" stroke-width="4.5" stroke-linecap="round"/>
    </svg>`;
  };
  // si kecil: gambar dari pustaka (anak perempuan / laki-laki) bila sudah ada, kalau tidak SVG
  C.heroId = opsi => 'hero_' + ((Object.assign(C.profil(), opsi || {})).hero === 'laki' ? 'laki' : 'perempuan');
  C.heroGambar = (opsi, suasana) => { const p = C.pose(C.heroId(opsi), suasana || 'biasa'); return p ? 'cerita/tokoh/' + p + '.webp' : null; };
  C.hero = (opsi, kelas, suasana) => {
    const g = C.heroGambar(opsi, suasana);
    return g ? el('div', { class: 'hero hero-gbr ' + (kelas || '') }, TM.img(g)) : el('div', { class: 'hero ' + (kelas || ''), html: C.heroSvg(opsi) });
  };

  // ---------- profil (modal) ----------
  C.ubahProfil = function (lanjut) {
    const pf = C.profil();
    const nama = el('input', { value: pf.nama, placeholder: 'Nama panggilan', maxlength: 14, autocomplete: 'off', gaya: 'text-transform:none;text-align:center' });
    const pratinjau = el('div', { class: 'profil-pratinjau' });
    const gambar = () => { TM.kosongkan(pratinjau); pratinjau.appendChild(C.hero(pf, 'kedip')); };
    const pilihHero = el('div', { class: 'baris', gaya: 'justify-content:center;gap:10px' }, [['perempuan', '👧 Anak perempuan'], ['laki', '👦 Anak laki-laki']].map(([k, n]) =>
      el('button', { class: 'pil pil-pilih' + (pf.hero === k ? ' aktif' : ''), teks: n, onclick: e => { pf.hero = k; TM.bunyi('klik'); pilihHero.querySelectorAll('button').forEach(b => b.classList.remove('aktif')); e.currentTarget.classList.add('aktif'); gambar(); } })));
    const pilihBaju = el('div', { class: 'baris', gaya: 'justify-content:center;gap:8px' }, C.BAJU.map(w =>
      el('button', { class: 'titik-warna' + (pf.baju === w ? ' aktif' : ''), gaya: 'background:' + w, title: 'Warna baju', onclick: e => { pf.baju = w; TM.bunyi('pop'); pilihBaju.querySelectorAll('button').forEach(b => b.classList.remove('aktif')); e.currentTarget.classList.add('aktif'); gambar(); } })));
    gambar();
    const simpan = () => {
      pf.nama = nama.value.trim().replace(/[<>{}]/g, '').slice(0, 14);
      if (!pf.nama) { nama.focus(); nama.style.borderColor = 'var(--merah)'; return; }
      C.simpanProfil(pf); TM.bunyi('naik'); tutup(); if (lanjut) lanjut();
    };
    nama.addEventListener('keydown', e => { if (e.key === 'Enter') simpan(); });
    const tutup = TM.modal([
      el('h2', { class: 'tengah', teks: 'Siapa tokoh utamanya?' }),
      el('p', { class: 'tengah', teks: 'Kamu yang jadi tokoh utama di setiap cerita!' }),
      pratinjau, pilihHero, el('div', { gaya: 'height:8px' }), (C.heroGambar({ hero: 'perempuan' }) || C.heroGambar({ hero: 'laki' })) ? null : pilihBaju, el('div', { gaya: 'height:10px' }), nama,
      el('div', { class: 'tengah', gaya: 'margin-top:12px' }, el('button', { class: 'btn-utama', teks: 'Siap!', onclick: simpan }))
    ], { lepas: !!C.profil().nama });
    setTimeout(() => { if (!pf.nama) nama.focus(); }, 120);
  };

  // ---------- IndexedDB (foto warnai, rekaman suara) ----------
  let dbJanji = null;
  function db() {
    if (!dbJanji) dbJanji = new Promise((ok, gagal) => {
      const r = indexedDB.open('taman_cerita', 1);
      r.onupgradeneeded = () => { r.result.createObjectStore('warnai'); r.result.createObjectStore('suara'); };
      r.onsuccess = () => ok(r.result); r.onerror = () => gagal(r.error);
    });
    return dbJanji;
  }
  C.idb = {
    async ambil(toko, k) { try { const d = await db(); return await new Promise(ok => { const r = d.transaction(toko).objectStore(toko).get(k); r.onsuccess = () => ok(r.result || null); r.onerror = () => ok(null); }); } catch (e) { return null; } },
    async taruh(toko, k, v) { try { const d = await db(); await new Promise(ok => { const t = d.transaction(toko, 'readwrite'); v == null ? t.objectStore(toko).delete(k) : t.objectStore(toko).put(v, k); t.oncomplete = () => ok(); t.onerror = () => ok(); }); return true; } catch (e) { return false; } },
    async kunci(toko) { try { const d = await db(); return await new Promise(ok => { const r = d.transaction(toko).objectStore(toko).getAllKeys(); r.onsuccess = () => ok(r.result || []); r.onerror = () => ok([]); }); } catch (e) { return []; } },
    async kosongkan() { try { const d = await db(); await new Promise(ok => { const t = d.transaction(['warnai', 'suara'], 'readwrite'); t.objectStore('warnai').clear(); t.objectStore('suara').clear(); t.oncomplete = () => ok(); t.onerror = () => ok(); }); } catch (e) {} }
  };

  // ---------- bagikan / unduh (selalu lewat gerbang orang tua) ----------
  C.bagikan = function (blob, namaFile, judul) {
    TM.gerbang(async () => {
      const f = typeof File !== 'undefined' ? new File([blob], namaFile, { type: blob.type }) : null;
      if (f && navigator.canShare && navigator.canShare({ files: [f] })) {
        try { await navigator.share({ files: [f], title: judul || 'Taman Main', text: (judul || '') + ' · Taman Main little finds by Lia' }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
      }
      const a = el('a', { href: URL.createObjectURL(blob), download: namaFile }); document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    });
  };
  C.formatVideo = () => {
    const daftar = ['video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
    return (window.MediaRecorder && daftar.find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t))) || '';
  };
  C.formatSuara = () => {
    const daftar = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'];
    return (window.MediaRecorder && daftar.find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t))) || '';
  };

  // ---------- tampilan bersama ----------
  C.warna = w => { const a = document.getElementById('aplikasi'); a.style.setProperty('--warna1', w[0]); a.style.setProperty('--warna2', w[1]); };
  C.bilah = (kembali, judul, kanan) => el('div', { class: 'bilah' }, [
    el('button', { class: 'bulat', teks: '⬅️', title: 'Kembali', onclick: () => { TM.bunyi('klik'); kembali(); } }),
    el('div', { class: 'tengah', teks: judul || '' }), ...[].concat(kanan || [])]);
  // kartu "masih terkunci" untuk produk cerita
  C.terkunci = function (p, pesan) {
    const tutup = TM.modal([
      el('div', { class: 'tengah', gaya: 'font-size:60px' }, '🔒'),
      el('h2', { class: 'tengah', teks: pesan || 'Bagian ini masih terkunci' }),
      el('p', { class: 'tengah', teks: 'Minta ayah atau bunda membuka ' + p.nama + ' di Pojok Orang Tua, ya.' }),
      el('div', { class: 'baris', gaya: 'justify-content:center;margin-top:12px' }, [
        el('button', { class: 'btn-dua', teks: 'Nanti', onclick: () => tutup() }),
        el('button', { class: 'btn-utama', teks: '👪 Orang tua', onclick: () => { tutup(); TM.gerbang(() => TM.pojokOrtu && TM.pojokOrtu()); } })])]);
  };
})(window.TM);
