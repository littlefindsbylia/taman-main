/* Taman Main · inti: utilitas, penyimpanan, suara, gambar, kunci, Pak RT, modal */
window.TM = window.TM || {};
(function (TM) {
  'use strict';

  // ---------- DOM ----------
  TM.el = function (tag, atr, isi) {
    const e = document.createElement(tag);
    if (atr) for (const k in atr) {
      const v = atr[k];
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k === 'teks') e.textContent = v;
      else if (k === 'gaya') e.style.cssText = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    (Array.isArray(isi) ? isi : isi != null ? [isi] : []).forEach(c => {
      if (c == null || c === false) return;
      e.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
    });
    return e;
  };
  TM.kosongkan = e => { while (e.firstChild) e.removeChild(e.firstChild); return e; };

  // ---------- acak ----------
  TM.acak = function (a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  TM.ambil = (a, n) => TM.acak(a).slice(0, n);
  TM.satu = a => a[Math.floor(Math.random() * a.length)];
  TM.antara = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  TM.tunggu = ms => new Promise(r => setTimeout(r, ms));

  // ---------- penyimpanan ----------
  TM.simpan = {
    ambil(k, bawaan) { try { const v = localStorage.getItem('tm_' + k); return v == null ? bawaan : JSON.parse(v); } catch (e) { return bawaan; } },
    taruh(k, v) { try { localStorage.setItem('tm_' + k, JSON.stringify(v)); } catch (e) { /* penuh / diblokir */ } },
    hapus(k) { try { localStorage.removeItem('tm_' + k); } catch (e) {} }
  };
  TM.pengaturan = Object.assign({ suara: true, efek: true, tingkat: 'mudah', gaya: 'gumam', suaraNama: '', batas: 0 }, TM.simpan.ambil('atur', {}));
  TM.simpanAtur = () => TM.simpan.taruh('atur', TM.pengaturan);

  // ---------- efek bunyi (dibuat dengan kode) ----------
  let ctx = null;
  function actx() {
    if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (C) ctx = new C(); }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function nada(f, mulai, lama, jenis, vol) {
    const c = actx(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = jenis || 'sine'; o.frequency.value = f;
    const t = c.currentTime + mulai;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .18, t + .02);
    g.gain.exponentialRampToValueAtTime(.001, t + lama);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + lama + .05);
  }
  TM.bunyi = function (j) {
    if (!TM.pengaturan.efek) return;
    if (j === 'benar') { nada(660, 0, .15, 'triangle'); nada(880, .1, .25, 'triangle'); }
    else if (j === 'salah') { nada(260, 0, .18, 'sine', .14); nada(220, .12, .22, 'sine', .12); }
    else if (j === 'klik') nada(520, 0, .07, 'triangle', .1);
    else if (j === 'balik') nada(400, 0, .08, 'sine', .1);
    else if (j === 'pop') { nada(900, 0, .06, 'square', .08); nada(1300, .03, .08, 'triangle', .1); }
    else if (j === 'naik') nada(500, 0, .08, 'sine', .07);
    else if (j === 'koin') { nada(1320, 0, .07, 'square', .06); nada(1760, .06, .12, 'triangle', .08); }
    else if (j === 'menang') [523, 659, 784, 1046].forEach((f, i) => nada(f, i * .12, .3, 'triangle'));
  };

  // ---------- suara bicara ----------
  let suaraId = null;
  TM.daftarSuara = () => ('speechSynthesis' in window) ? speechSynthesis.getVoices().filter(v => /^id/i.test(v.lang)) : [];
  function pilihSuara() {
    if (!('speechSynthesis' in window)) return null;
    const vs = TM.daftarSuara();
    const mau = TM.pengaturan.suaraNama;
    suaraId = (mau && vs.find(v => v.name === mau)) ||
      vs.find(v => /natural|online|neural/i.test(v.name)) || vs.find(v => /google/i.test(v.name)) || vs[0] || null;
    return suaraId;
  }
  if ('speechSynthesis' in window) { pilihSuara(); speechSynthesis.onvoiceschanged = pilihSuara; }
  TM.pilihSuara = pilihSuara;
  TM.adaSuaraIndonesia = () => !!(suaraId || pilihSuara());
  TM.klip = {};          // { temaId: { itemId: url } } dari rekaman AI Studio
  let audioJalan = null;
  // mengucapkan teks; mengembalikan Promise yang selesai saat ucapan berakhir
  TM.ucap = function (teks, item) {
    return new Promise(selesai => {
      const perkiraan = Math.min(9000, 500 + String(teks || '').length * 75);
      if (!TM.pengaturan.suara || !teks) return selesai();
      try {
        if (audioJalan) { audioJalan.pause(); audioJalan = null; }
        const tema = TM.temaAktif && TM.temaAktif.id;
        const url = item && tema && TM.klip[tema] && TM.klip[tema][item.id];
        if (url) { audioJalan = new Audio(url); audioJalan.onended = selesai; audioJalan.onerror = selesai; audioJalan.play().catch(selesai); setTimeout(selesai, perkiraan + 2000); return; }
        if (!('speechSynthesis' in window)) return setTimeout(selesai, perkiraan);
        speechSynthesis.cancel();
        const v = suaraId || pilihSuara();
        if (!v) return setTimeout(selesai, perkiraan); // tanpa suara Indonesia: cukup teks di gelembung
        const u = new SpeechSynthesisUtterance(String(teks).replace(/[*_]/g, ''));
        u.voice = v; u.lang = v.lang; u.rate = .95; u.pitch = 1.05;
        let beres = false; const akhir = () => { if (!beres) { beres = true; selesai(); } };
        u.onend = akhir; u.onerror = akhir;
        setTimeout(akhir, perkiraan + 2500); // cadangan bila onend tidak terpanggil
        speechSynthesis.speak(u);
      } catch (e) { selesai(); }
    });
  };
  TM.diam = () => { try { if ('speechSynthesis' in window) speechSynthesis.cancel(); if (audioJalan) audioJalan.pause(); } catch (e) {} };

  // gumaman Pak RT: suku kata "mrrp-mew" yang dibuat dengan kode
  TM.gumam = function (teks) {
    return new Promise(selesai => {
      const c = actx();
      if (!c || !TM.pengaturan.suara) return setTimeout(selesai, 400);
      const kata = String(teks || '').split(/\s+/).filter(Boolean).length;
      const n = Math.max(2, Math.min(8, Math.round(kata * .9)));
      const tanya = /\?\s*$/.test(teks), seru = /!\s*$/.test(teks);
      let t = c.currentTime + .02;
      for (let i = 0; i < n; i++) {
        const lama = .09 + Math.random() * .07;
        const dasar = 430 + Math.random() * 180 + (seru ? 80 : 0);
        const akhirNaik = (i === n - 1 && tanya) ? 1.45 : (i === n - 1 ? .78 : .9 + Math.random() * .3);
        const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
        o.type = 'triangle'; o2.type = 'sine';
        o.frequency.setValueAtTime(dasar * .85, t); o.frequency.linearRampToValueAtTime(dasar * 1.12, t + lama * .35); o.frequency.linearRampToValueAtTime(dasar * akhirNaik, t + lama);
        o2.frequency.setValueAtTime(dasar * 2.01, t); o2.frequency.linearRampToValueAtTime(dasar * 2 * akhirNaik, t + lama);
        f.type = 'lowpass'; f.frequency.value = 1800; f.Q.value = 4;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + lama);
        const g2 = c.createGain(); g2.gain.value = .25;
        o.connect(f); o2.connect(g2); g2.connect(f); f.connect(g); g.connect(c.destination);
        o.start(t); o2.start(t); o.stop(t + lama + .03); o2.stop(t + lama + .03);
        t += lama + .035 + Math.random() * .03;
      }
      setTimeout(selesai, (t - c.currentTime) * 1000 + 120);
    });
  };
  TM.muatKlip = async function (temaId) {
    if (TM.klip[temaId] !== undefined) return;
    TM.klip[temaId] = null;
    try {
      const r = await fetch('suara/' + temaId + '/daftar.json', { cache: 'no-cache' });
      if (!r.ok) return;
      const d = await r.json(); const m = {};
      for (const k in d) m[k] = 'suara/' + temaId + '/' + d[k];
      TM.klip[temaId] = m;
    } catch (e) {}
  };

  // ---------- gambar ----------
  const WARNA = { merah: '#EF4444', kuning: '#FACC15', hijau: '#22C55E', biru: '#3B82F6', ungu: '#A855F7', oranye: '#F97316', merah_muda: '#F472B6', cokelat: '#A16207' };
  TM.WARNA = WARNA;
  function bentukSvg(b, w) {
    const f = `fill="${w}" stroke="rgba(0,0,0,.22)" stroke-width="5" stroke-linejoin="round"`;
    const kilau = '<ellipse cx="70" cy="62" rx="18" ry="10" fill="#fff" opacity=".45" transform="rotate(-30 70 62)"/>';
    const p = {
      lingkaran: `<circle cx="100" cy="100" r="78" ${f}/>`,
      persegi: `<rect x="28" y="28" width="144" height="144" rx="14" ${f}/>`,
      segitiga: `<path d="M100 22 L180 168 L20 168 Z" ${f}/>`,
      bintang: `<path d="M100 18 L122 74 L182 76 L134 112 L152 172 L100 136 L48 172 L66 112 L18 76 L78 74 Z" ${f}/>`,
      hati: `<path d="M100 172 C40 128 16 96 22 66 C28 34 70 26 100 58 C130 26 172 34 178 66 C184 96 160 128 100 172 Z" ${f}/>`,
      persegi_panjang: `<rect x="14" y="56" width="172" height="92" rx="12" ${f}/>`,
      oval: `<ellipse cx="100" cy="100" rx="86" ry="58" ${f}/>`,
      belah_ketupat: `<path d="M100 16 L176 100 L100 184 L24 100 Z" ${f}/>`,
      segi_lima: `<path d="M100 20 L180 80 L150 172 L50 172 L20 80 Z" ${f}/>`,
      bulan_sabit: `<path d="M128 20 A82 82 0 1 0 128 180 A64 64 0 1 1 128 20 Z" ${f}/>`
    }[b] || '';
    return p + kilau;
  }
  const WARNA_ANGKA = ['#EF4444', '#F97316', '#EAB308', '#22C55E', '#14B8A6', '#3B82F6', '#8B5CF6', '#EC4899', '#F43F5E', '#0EA5E9'];
  function genSvg(gen) {
    const [j, a, b] = gen.split(':');
    let isi = '';
    if (j === 'bentuk') isi = bentukSvg(a, WARNA[b] || b);
    else if (j === 'warna') isi = `<circle cx="100" cy="100" r="80" fill="${WARNA[a] || a}" stroke="rgba(0,0,0,.2)" stroke-width="5"/><ellipse cx="72" cy="66" rx="20" ry="11" fill="#fff" opacity=".45" transform="rotate(-30 72 66)"/>`;
    else if (j === 'angka') {
      const n = +a, w = WARNA_ANGKA[(n - 1 + 100) % 10];
      isi = `<text x="100" y="150" text-anchor="middle" font-family="Lilita One, Arial Black, sans-serif" font-size="${n >= 10 ? 118 : 150}" fill="${w}" stroke="#fff" stroke-width="10" paint-order="stroke">${n}</text>`;
    } else if (j === 'titik') {
      const n = +a, pos = titikPos(n);
      isi = pos.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${n > 6 ? 15 : 19}" fill="${WARNA_ANGKA[(n - 1) % 10]}" stroke="rgba(0,0,0,.2)" stroke-width="3"/>`).join('');
    } else if (j === 'huruf') {
      isi = `<text x="100" y="150" text-anchor="middle" font-family="Lilita One, Arial Black, sans-serif" font-size="150" fill="${WARNA_ANGKA[a.charCodeAt(0) % 10]}" stroke="#fff" stroke-width="10" paint-order="stroke">${a}</text>`;
    }
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${isi}</svg>`);
  }
  function titikPos(n) {
    const L = { 1: [[100, 100]], 2: [[60, 100], [140, 100]], 3: [[50, 140], [100, 60], [150, 140]], 4: [[60, 60], [140, 60], [60, 140], [140, 140]],
      5: [[55, 55], [145, 55], [100, 100], [55, 145], [145, 145]], 6: [[60, 50], [140, 50], [60, 100], [140, 100], [60, 150], [140, 150]] };
    if (L[n]) return L[n];
    const out = []; const kol = 4; const bar = Math.ceil(n / kol);
    for (let i = 0; i < n; i++) { const r = Math.floor(i / kol), c = i % kol; const nKol = Math.min(kol, n - r * kol);
      out.push([100 + (c - (nKol - 1) / 2) * 42, 100 + (r - (bar - 1) / 2) * 44]); }
    return out;
  }
  TM.gambar = function (item, alt) {
    if (!item) return '';
    const g = alt ? item.alt : (item.gen || null);
    if (g) return genSvg(g);
    if (item.img) return item.img.includes('/') ? item.img : 'aset/emoji/' + item.img + '.webp';
    return genSvg('huruf:' + (item.nama || '?')[0].toUpperCase());
  };
  TM.gambarEmoji = id => 'aset/emoji/' + id + '.webp';
  TM.img = (src, atr) => TM.el('img', Object.assign({ src, alt: '', draggable: 'false', loading: 'eager' }, atr || {}));

  // uang mainan (bukan tiruan uang asli)
  TM.uangSvg = function (nilai, skala) {
    const s = skala || 1;
    const label = nilai >= 1000 ? (nilai / 1000) + '.000' : String(nilai);
    if (nilai < 2000) {
      const warna = nilai === 500 ? ['#F5C542', '#C98F12'] : ['#D9DEE5', '#8A96A6'];
      const d = 74 * s;
      return `<svg width="${d}" height="${d}" viewBox="0 0 74 74"><circle cx="37" cy="37" r="34" fill="${warna[0]}" stroke="${warna[1]}" stroke-width="4"/>
        <circle cx="37" cy="37" r="26" fill="none" stroke="${warna[1]}" stroke-width="2" stroke-dasharray="3 3"/>
        <text x="37" y="44" text-anchor="middle" font-family="Lilita One,Arial Black" font-size="${label.length > 3 ? 17 : 21}" fill="#5a4310">${label}</text></svg>`;
    }
    const warna = { 2000: ['#C9CED6', '#7D8794'], 5000: ['#D9B48A', '#8B5E34'], 10000: ['#C7B3E6', '#6D4BA8'], 20000: ['#A8DDB5', '#2E7D4F'], 50000: ['#A9CBEF', '#2D5F9A'] }[nilai] || ['#eee', '#999'];
    const w = 124 * s, h = 62 * s;
    return `<svg width="${w}" height="${h}" viewBox="0 0 124 62"><rect x="2" y="2" width="120" height="58" rx="8" fill="${warna[0]}" stroke="${warna[1]}" stroke-width="3"/>
      <circle cx="26" cy="31" r="15" fill="#fff" opacity=".55"/><text x="26" y="37" text-anchor="middle" font-size="16">⭐</text>
      <text x="80" y="29" text-anchor="middle" font-family="Lilita One,Arial Black" font-size="11" fill="${warna[1]}">UANG MAINAN</text>
      <text x="80" y="49" text-anchor="middle" font-family="Lilita One,Arial Black" font-size="19" fill="#3b2f2f">${label}</text></svg>`;
  };
  TM.rupiah = n => 'Rp' + n.toLocaleString('id-ID');

  // ---------- kunci & enkripsi ----------
  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = { ke: u8 => { let s = ''; u8.forEach(b => s += String.fromCharCode(b)); return btoa(s); },
               dari: s => Uint8Array.from(atob(s), c => c.charCodeAt(0)) };
  TM.b64 = b64;
  TM.normalKode = k => String(k || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  async function kek(kode, garam) {
    const bahan = await crypto.subtle.importKey('raw', enc.encode(TM.normalKode(kode)), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: garam, iterations: 60000, hash: 'SHA-256' }, bahan, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  }
  async function bukaBungkus(kode, b) {
    try {
      const k = await kek(kode, b64.dari(b.s));
      const raw = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64.dari(b.i) }, k, b64.dari(b.d));
      return b64.ke(new Uint8Array(raw));
    } catch (e) { return null; }
  }
  TM.bukaBungkus = bukaBungkus;   // dipakai Rumah Cerita
  TM.kunciTema = () => TM.simpan.ambil('kunci', {});
  // coba satu kode ke semua tema terkunci → kembalikan daftar tema yang terbuka
  TM.cobaKode = async function (kode, katalog) {
    if (!window.crypto || !crypto.subtle) return { galat: 'Perangkat ini tidak mendukung pembuka kode.' };
    const kunci = TM.kunciTema(); const terbuka = [];
    for (const t of katalog.tema) {
      if (t.gratis || kunci[t.id] || !t.kunci) continue;
      for (const b of t.kunci) {
        const k = await bukaBungkus(kode, b);
        if (k) { kunci[t.id] = k; terbuka.push(t); break; }
      }
    }
    if (terbuka.length) {
      TM.simpan.taruh('kunci', kunci);
      const kode2 = TM.simpan.ambil('kode', []);
      const n = TM.normalKode(kode); if (!kode2.includes(n)) { kode2.push(n); TM.simpan.taruh('kode', kode2); }
    }
    return { terbuka };
  };
  // saat katalog berisi tema baru, coba lagi kode-kode lama (Akses Semua)
  TM.cobaUlangKode = async function (katalog) {
    const kode = TM.simpan.ambil('kode', []); let baru = [];
    for (const k of kode) { const h = await TM.cobaKode(k, katalog); if (h.terbuka) baru = baru.concat(h.terbuka); }
    return baru;
  };
  TM.dekripTema = async function (berkas, kunciB64) {
    const k = await crypto.subtle.importKey('raw', b64.dari(kunciB64), 'AES-GCM', false, ['decrypt']);
    const raw = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64.dari(berkas.i) }, k, b64.dari(berkas.d));
    return JSON.parse(dec.decode(raw));
  };

  // ---------- Pak RT ----------
  let timerGel = null;
  TM.pakrtGambar = 'aset/pakrt/sapa.webp';
  TM.pose = function (p) {
    const img = document.querySelector('.pakrt img'); if (!img) return;
    const src = 'aset/pakrt/' + p + '.webp';
    const uji = new Image();
    uji.onload = () => { img.src = src; };
    uji.onerror = () => { img.src = TM.pakrtGambar; };
    uji.src = src;
  };
  // Pak RT berbicara: gelembung teks + gumaman (atau suara, sesuai pilihan orang tua).
  // opsi.kata = kata kunci yang tetap diucapkan jelas; opsi.lafal = teks lengkap untuk mode "bicara".
  TM.pakrt = function (teks, opsi) {
    opsi = opsi || {};
    const w = document.querySelector('.pakrt'); if (!w) return Promise.resolve();
    const g = w.querySelector('.gelembung');
    g.textContent = teks; g.classList.add('muncul');
    w.classList.remove('gerak'); void w.offsetWidth; w.classList.add('gerak');
    if (opsi.pose) TM.pose(opsi.pose);
    clearTimeout(timerGel);
    let janji;
    if (opsi.ucap === false) janji = Promise.resolve();
    else if (TM.pengaturan.gaya === 'bicara') janji = TM.ucap(opsi.lafal || teks, opsi.item);
    else janji = TM.gumam(teks).then(() => opsi.kata ? TM.ucap(opsi.kata, opsi.item) : null);
    janji.then(() => { if (opsi.lama !== 0) timerGel = setTimeout(() => g.classList.remove('muncul'), opsi.lama || 2600); });
    return janji;
  };
  TM.diamPakrt = () => { const g = document.querySelector('.pakrt .gelembung'); if (g) g.classList.remove('muncul'); };
  TM.PUJIAN = ['Hebat!', 'Pintar!', 'Betul sekali!', 'Mantap!', 'Keren!', 'Wah, jago!'];
  TM.SEMANGAT = ['Hampir! Coba lagi, ya.', 'Ayo coba lagi!', 'Pelan-pelan saja, kamu pasti bisa.'];
  TM.puji = () => { TM.bunyi('benar'); return TM.pakrt(TM.satu(TM.PUJIAN), { pose: 'senang', lama: 1500 }); };
  TM.semangati = () => { TM.bunyi('salah'); return TM.pakrt(TM.satu(TM.SEMANGAT), { pose: 'pikir', lama: 2000 }); };

  // ---------- modal ----------
  TM.modal = function (isi, opsi) {
    opsi = opsi || {};
    const t = TM.el('div', { class: 'tirai' }, TM.el('div', { class: 'kotak' }, isi));
    const tutup = () => { t.remove(); if (opsi.tutup) opsi.tutup(); };
    if (opsi.lepas !== false) t.addEventListener('click', e => { if (e.target === t) tutup(); });
    document.body.appendChild(t);
    return tutup;
  };

  // gerbang orang tua: soal perkalian
  TM.gerbang = function (lanjut) {
    const a = TM.antara(3, 9), b = TM.antara(3, 9);
    const inp = TM.el('input', { type: 'number', inputmode: 'numeric', placeholder: '?', gaya: 'text-align:center;font-size:30px' });
    const pesan = TM.el('div', { class: 'pesan tengah' });
    const cek = () => {
      if (+inp.value === a * b) { tutup(); lanjut(); }
      else { pesan.textContent = 'Belum tepat. Coba lagi.'; inp.value = ''; }
    };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') cek(); });
    const tutup = TM.modal([
      TM.el('h2', { teks: 'Khusus orang tua' }),
      TM.el('p', { teks: 'Jawab dulu untuk melanjutkan:' }),
      TM.el('p', { class: 'judul tengah', gaya: 'font-size:40px;margin:10px 0', teks: `${a} × ${b} = ?` }),
      inp, pesan,
      TM.el('div', { class: 'baris', gaya: 'justify-content:center;margin-top:10px' }, [
        TM.el('button', { class: 'btn-dua', teks: 'Batal', onclick: () => tutup() }),
        TM.el('button', { class: 'btn-utama', teks: 'Lanjut', onclick: cek })
      ])
    ]);
    setTimeout(() => inp.focus(), 80);
  };

  TM.konfeti = function () {
    const w = ['#EF4444', '#FACC15', '#22C55E', '#3B82F6', '#A855F7', '#F97316'];
    for (let i = 0; i < 40; i++) {
      const k = TM.el('div', { class: 'konfeti', gaya: `left:${Math.random() * 100}vw;background:${TM.satu(w)};animation-delay:${Math.random() * .6}s;animation-duration:${1.3 + Math.random()}s` });
      document.body.appendChild(k); setTimeout(() => k.remove(), 2800);
    }
  };

  TM.bukaTautan = url => { if (url) window.open(url, '_blank', 'noopener'); };
})(window.TM);
