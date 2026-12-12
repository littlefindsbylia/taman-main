/* Taman Main · Rumah Cerita: Cerita Petualangan pilih jalur.
   Peta petualangan, bab yang terbuka seperti level, adegan bergerak, dialog diketik, pilihan, rintangan memakai mesin permainan Taman Main,
   ransel benda, galeri akhir cerita, dan lencana. */
(function (TM) {
  'use strict';
  const el = TM.el, C = TM.cerita;
  let P = null, D = null;                     // produk & isi jilid yang sedang dibuka
  const JENIS = { emas: ['Akhir Emas', '#F5B700'], perak: ['Akhir Perak', '#9AA7B5'], lucu: ['Akhir Lucu', '#F0729B'] };
  const narasi = () => TM.pengaturan.narasi !== false;

  // ---------- urutan bab ----------
  const semuaBab = () => D.petualangan.flatMap((pt, pi) => pt.bab.map((b, bi) => ({ pt, pi, b, bi })));
  function statusBab(i, k) {
    const x = semuaBab()[i];
    if (x.b.terkunci) return 'beli';
    if (k.bab[x.b.id]) return 'selesai';
    if (i === 0 || k.bab[semuaBab()[i - 1].b.id]) return 'buka';
    return 'tunggu';
  }
  const akhirBab = b => b.simpul ? Object.values(b.simpul).filter(s => s.akhir).map(s => s.akhir) : [];

  // ---------- peta ----------
  C.bukaJilid = async function (p) {
    P = p;
    try { D = await C.muatIsi(p); } catch (e) { TM.pakrt('Ceritanya belum bisa dibuka. Sambungkan internet sebentar, ya.', { pose: 'pikir' }); return; }
    if (!C.profil().nama) return C.ubahProfil(() => C.bukaJilid(p));
    peta();
  };

  function peta() {
    C.warna(D.warna || P.warna);
    const k = C.kemajuan(D.id);
    const bilah = C.bilah(() => C.buka(), 'Jilid ' + D.jilid, [
      el('button', { class: 'bulat', title: 'Ransel', teks: '🎒', onclick: () => { TM.bunyi('klik'); ransel(); } }),
      el('button', { class: 'bulat', title: 'Galeri akhir cerita', teks: '🏁', onclick: () => { TM.bunyi('klik'); galeri(); } })]);
    const g = el('div', { class: 'gulir peta-cerita' });
    const total = semuaBab().reduce((n, x) => n + akhirBab(x.b).length, 0), nAkhir = Object.keys(k.akhir).length;
    g.appendChild(el('div', { class: 'kepala-jilid' }, [
      el('h1', { teks: D.judul }), el('p', { teks: C.ganti(D.sinopsis) }),
      el('div', { class: 'meter' }, [el('span', { teks: '🏁 ' + nAkhir + (D.cicip ? '' : '/' + total) + ' akhir' }), el('span', { teks: '🎒 ' + Object.keys(k.benda).length + '/' + Object.keys(D.benda || {}).length + ' benda' }), el('span', { teks: '🏅 ' + Object.keys(k.lencana).length + '/' + Object.keys(D.lencana || {}).length + ' lencana' })])]));
    if (k.terakhir) {
      const x = semuaBab().find(y => y.b.id === k.terakhir.bab);
      if (x && x.b.simpul && x.b.simpul[k.terakhir.simpul] && !x.b.simpul[k.terakhir.simpul].akhir)
        g.appendChild(el('button', { class: 'lanjutkan', onclick: () => { TM.bunyi('balik'); mainBab(x, k.terakhir.simpul); } }, ['▶ Lanjutkan: ', el('b', { teks: x.b.judul })]));
    }
    let i = 0;
    D.petualangan.forEach((pt, pi) => {
      const pulau = el('div', { class: 'pulau', gaya: `--pw1:${pt.warna[0]};--pw2:${pt.warna[1]}` }, [
        el('div', { class: 'pulau-kepala' }, [C.ikon(pt.ikon, 'width:58px;height:58px'), el('div', {}, [el('small', { teks: 'Petualangan ' + (pi + 1) }), el('b', { teks: pt.judul }), el('span', { teks: pt.ringkas || '' })])])]);
      const jalur = el('div', { class: 'jalur' });
      pt.bab.forEach((b, bi) => {
        const idx = i++, st = statusBab(idx, k), x = semuaBab()[idx];
        const ak = akhirBab(b), dapat = ak.filter(a => k.akhir[a.id]).length;
        const tombol = el('button', { class: 'batu batu-' + st + (bi % 2 ? ' kanan' : ''), onclick: () => {
          if (st === 'beli') return C.terkunci(P, 'Bab ini ada di cerita lengkap');
          if (st === 'tunggu') { TM.bunyi('salah'); return TM.pakrt('Selesaikan bab sebelumnya dulu, ya!', { pose: 'tunjuk' }); }
          TM.bunyi('balik'); mainBab(x, b.mulai);
        } }, [
          el('div', { class: 'batu-bulat', teks: st === 'selesai' ? '⭐' : st === 'buka' ? String(bi + 1) : '🔒' }),
          el('div', { class: 'batu-info' }, [el('b', { teks: 'Bab ' + (bi + 1) + ': ' + b.judul }),
            el('span', { teks: st === 'beli' ? 'Buka dengan kode cerita lengkap' : st === 'tunggu' ? 'Terbuka setelah bab sebelumnya' : ak.length ? dapat + '/' + ak.length + ' akhir ditemukan' : '' })])]);
        jalur.appendChild(tombol);
      });
      pulau.appendChild(jalur);
      g.appendChild(pulau);
    });
    if (D.cicip) g.appendChild(el('div', { class: 'ajak-beli' }, [el('b', { teks: 'Suka ceritanya?' }), el('p', { teks: 'Bab 1 gratis. Delapan bab lainnya, ' + (Object.keys(D.lencana || {}).length || 6) + ' lencana, dan semua akhir cerita ada di Jilid ' + D.jilid + ' lengkap.' }),
      el('button', { class: 'btn-utama', teks: '👪 Buka cerita lengkap', onclick: () => TM.gerbang(() => TM.pojokOrtu && TM.pojokOrtu()) })]));
    TM.kerangka(bilah, g);
    sembunyikanRT();
  }
  const sembunyikanRT = () => { const r = document.querySelector('.pakrt'); if (r) r.classList.add('sembunyi'); };

  // ---------- adegan ----------
  let sesi = 0;
  function mainBab(x, mulai) {
    const kemajuan = C.kemajuan(D.id);
    const ctx = { x, sesi: ++sesi, kemajuan };
    tampilSimpul(ctx, mulai || x.b.mulai);
  }

  function latarEl(id) {
    const L = (D.latar || {})[id] || { warna: ['#8FD3F4', '#E8F8FF', '#9CCB6B'], hiasan: [] };
    const ada = (D.gambar || P.gambar || []).includes(id);
    const w = el('div', { class: 'latar-cerita' });
    if (ada) w.appendChild(el('div', { class: 'latar-gbr', gaya: `background-image:url(cerita/latar/${D.id}/${id}.webp)` }));
    else {
      w.appendChild(el('div', { class: 'latar-gbr latar-lukis', gaya: `background:linear-gradient(180deg,${L.warna[0]},${L.warna[1]} 64%,${L.warna[2]} 64%)` },
        (L.hiasan || []).slice(0, 4).map((h, i) => C.ikon(h, `left:${8 + i * 23 + (i % 2) * 4}%;bottom:${30 + (i % 2) * 8}%;width:${16 - (i % 2) * 3}%`))));
    }
    return { w, ada, L };
  }

  function tampilSimpul(ctx, id) {
    if (ctx.sesi !== sesi) return;
    const b = ctx.x.b, s = b.simpul[id];
    if (!s) return peta();
    ctx.id = id;
    if (!s.akhir) { ctx.kemajuan.terakhir = { bab: b.id, simpul: id }; C.simpanKemajuan(D.id, ctx.kemajuan); }
    TM.diam();
    const latar = latarEl(s.latar);
    const adegan = el('div', { class: 'adegan kamera-' + (s.kamera || 'diam') + (s.efek ? ' efek-' + s.efek : '') }, [latar.w]);
    if (s.efek === 'hujan' || s.efek === 'kilau' || s.efek === 'malam') adegan.appendChild(el('div', { class: 'partikel p-' + s.efek }, Array.from({ length: s.efek === 'hujan' ? 30 : 16 }, (_, i) => el('i', { gaya: `left:${(i * 37) % 100}%;animation-delay:${(i * 0.23) % 2.4}s;top:${s.efek === 'hujan' ? -10 : (i * 53) % 70}%` }))));
    if (s.efek === 'gelap') adegan.appendChild(el('div', { class: 'vinyet' }));
    // tokoh
    const deret = el('div', { class: 'deret-tokoh n' + Math.min(4, (s.tokoh || []).length) });
    const fig = {};
    (s.tokoh || []).slice(0, 4).forEach((t, i) => {
      const hg = t === 'hero' && C.heroGambar();
      const f = t === 'hero' && !hg ? el('div', { class: 'tokoh tokoh-hero', html: C.heroSvg() })
        : el('div', { class: 'tokoh' + (t === 'hero' ? ' tokoh-hero hero-gbr' : '') + (C.TOK && C.TOK[t === 'hero' ? C.heroId() : t] ? ' tokoh-pose' : '') }, TM.img(hg || C.potret(t)));
      f.dataset.t = t;
      f.style.animationDelay = (i * 0.12) + 's';
      fig[t] = f; deret.appendChild(f);
      f.addEventListener('click', e => { e.stopPropagation(); f.classList.remove('lompat'); void f.offsetWidth; f.classList.add('lompat'); TM.bunyi('pop'); });
    });
    adegan.appendChild(deret);
    const gelembung = el('div', { class: 'gelembung-cerita' });
    const bawah = el('div', { class: 'bawah-cerita' });
    adegan.appendChild(gelembung); adegan.appendChild(bawah);
    const tombolNarasi = el('button', { class: 'bulat', title: 'Suara bercerita', teks: narasi() ? '🗣️' : '🤫', onclick: e => {
      TM.pengaturan.narasi = !narasi(); TM.simpanAtur(); e.currentTarget.textContent = narasi() ? '🗣️' : '🤫'; if (!narasi()) TM.diam(); } });
    const bilah = C.bilah(() => { TM.diam(); peta(); }, b.judul, [tombolNarasi, el('button', { class: 'bulat', title: 'Ransel', teks: '🎒', onclick: () => ransel() })]);
    TM.kerangka(bilah, adegan);
    sembunyikanRT();
    // dialog baris demi baris
    let baris = 0;
    const dialog = s.dialog || [];
    const lanjutDialog = () => {
      if (ctx.sesi !== sesi) return;
      if (baris >= dialog.length) return setelahDialog(ctx, s, bawah, gelembung, fig);
      const [penutur, teks] = dialog[baris++];
      Object.entries(fig).forEach(([t, f]) => { f.classList.toggle('bicara', t === penutur); gantiPose(f, t, t === penutur ? C.suasana(teks) : 'biasa'); });
      if (fig[penutur]) { fig[penutur].classList.remove('lompat'); void fig[penutur].offsetWidth; fig[penutur].classList.add('lompat'); }
      ketik(gelembung, penutur, C.ganti(teks), fig[penutur], deret, lanjutDialog);
    };
    lanjutDialog();
  }

  // tokoh yang bicara berganti pose sesuai kalimatnya (bila pustaka punya pose itu)
  function gantiPose(f, t, su) {
    const img = f.querySelector('img'); if (!img) return;
    const src = t === 'hero' ? C.heroGambar(null, su) : (C.pose(t, su) ? C.potret(t, su) : null);
    if (src && !img.src.endsWith(src)) img.src = src;
  }

  // gelembung bicara, huruf demi huruf; ketuk untuk menyelesaikan, ketuk lagi untuk lanjut
  function ketik(wadah, penutur, teks, figur, deret, lanjut) {
    TM.kosongkan(wadah);
    const nar = penutur === 'narator';
    wadah.className = 'gelembung-cerita muncul ' + (nar ? 'narator' : 'bicara');
    if (figur) {
      const r = figur.getBoundingClientRect(), rd = deret.getBoundingClientRect();
      const pos = rd.width ? ((r.left + r.width / 2 - rd.left) / rd.width) * 100 : 50;
      wadah.style.setProperty('--ekor', Math.max(12, Math.min(88, pos)) + '%');
    } else wadah.style.setProperty('--ekor', '50%');
    const nama = C.namaPenutur(penutur);
    if (nama) wadah.appendChild(el('div', { class: 'label-penutur', teks: nama }));
    const isi = el('div', { class: 'isi-gelembung' }); wadah.appendChild(isi);
    const panah = el('div', { class: 'panah-lanjut', teks: '▼' }); wadah.appendChild(panah);
    TM.bunyi('pop');
    if (narasi()) {
      if (penutur === 'pak_rt' && /^m+r+/i.test(teks)) TM.gumam(teks); else TM.ucap(teks.replace(/…/g, ', '));
    }
    let i = 0, selesai = false, jalan = true;
    const cepat = 26;
    const tik = () => {
      if (!jalan) return;
      i++; isi.textContent = teks.slice(0, i);
      if (i >= teks.length) { selesai = true; panah.classList.add('tampil'); return; }
      const c = teks[i - 1]; setTimeout(tik, /[.!?]/.test(c) ? cepat * 9 : /[,…]/.test(c) ? cepat * 5 : cepat);
    };
    tik();
    const ketuk = e => {
      e.stopPropagation();
      if (!selesai) { jalan = false; selesai = true; isi.textContent = teks; panah.classList.add('tampil'); return; }
      wadah.removeEventListener('click', ketuk); adegan().removeEventListener('click', ketuk);
      TM.bunyi('klik'); TM.diam(); lanjut();
    };
    const adegan = () => wadah.parentNode || document.body;
    wadah.addEventListener('click', ketuk);
    adegan().addEventListener('click', ketuk);
  }

  function setelahDialog(ctx, s, bawah, gelembung, fig) {
    const k = ctx.kemajuan;
    const lanjutkan = () => {
      if (s.pilihan) return tampilPilihan(ctx, s, bawah);
      if (s.ke) return bawah.appendChild(el('button', { class: 'btn-lanjut', teks: 'Lanjut ▶', onclick: e => { e.stopPropagation(); TM.bunyi('balik'); tampilSimpul(ctx, s.ke); } }));
      if (s.rintangan) return tampilRintangan(ctx, s, bawah);
      if (s.akhir) return tampilAkhir(ctx, s);
    };
    if (s.dapat && D.benda && D.benda[s.dapat]) {
      const bd = D.benda[s.dapat], baru = !k.benda[s.dapat];
      k.benda[s.dapat] = k.benda[s.dapat] || Date.now(); C.simpanKemajuan(D.id, k);
      TM.bunyi('koin');
      const kartu = el('div', { class: 'temuan' }, [el('div', { class: 'temuan-sinar' }), C.ikon(bd.ikon, 'width:96px;height:96px'), el('b', { teks: (baru ? 'Kamu menemukan: ' : 'Ada lagi: ') + bd.nama + '!' }), el('span', { teks: bd.ket || '' }), el('small', { teks: 'Masuk ke ransel 🎒' })]);
      bawah.parentNode.appendChild(kartu);
      cekLencana(k, true);
      kartu.addEventListener('click', e => { e.stopPropagation(); kartu.classList.add('pergi'); setTimeout(() => { kartu.remove(); lanjutkan(); }, 380); });
      setTimeout(() => { if (kartu.isConnected) kartu.click(); }, 3200);
      return;
    }
    lanjutkan();
  }

  function tampilPilihan(ctx, s, bawah) {
    const k = ctx.kemajuan;
    TM.kosongkan(bawah);
    bawah.appendChild(el('div', { class: 'tanya-pilih', teks: 'Apa yang kamu pilih?' }));
    const grid = el('div', { class: 'kartu-pilihan n' + s.pilihan.length });
    s.pilihan.forEach((o, i) => {
      const punya = !o.perlu || k.benda[o.perlu];
      const bd = o.perlu && D.benda ? D.benda[o.perlu] : null;
      const kartu = el('button', { class: 'pilih' + (punya ? '' : ' butuh'), gaya: 'animation-delay:' + (i * 0.12) + 's', onclick: e => {
        e.stopPropagation();
        if (!punya) { TM.bunyi('salah'); kartu.classList.remove('geleng'); void kartu.offsetWidth; kartu.classList.add('geleng'); TM.pakrt('Kita butuh ' + (bd ? bd.nama : 'benda khusus') + '. Mungkin ada di jalan lain!', { pose: 'pikir', ucap: narasi() }); return; }
        TM.bunyi('benar'); grid.querySelectorAll('.pilih').forEach(b => b.classList.add(b === kartu ? 'dipilih' : 'redup'));
        setTimeout(() => tampilSimpul(ctx, o.ke), 520);
      } }, [C.ikon(o.ikon || 'bintang'), el('b', { teks: C.ganti(o.teks) }), o.perlu ? el('small', { teks: (punya ? '🎒 Pakai ' : '🔒 Butuh ') + (bd ? bd.nama : o.perlu) }) : null]);
      grid.appendChild(kartu);
    });
    bawah.appendChild(grid);
  }

  // ---------- rintangan: mesin permainan Taman Main versi pendek ----------
  function tampilRintangan(ctx, s, bawah) {
    const r = s.rintangan, m = TM.mesin[r.mesin];
    TM.kosongkan(bawah);
    bawah.appendChild(el('div', { class: 'kartu-rintangan' }, [el('div', { class: 'ik-besar', teks: m ? m.ikon : '🎮' }), el('b', { teks: 'Rintangan!' }), el('span', { teks: C.ganti(r.soal) }),
      el('button', { class: 'btn-utama', teks: 'Ayo hadapi! ▶', onclick: e => { e.stopPropagation(); TM.bunyi('naik'); mainRintangan(ctx, s); } })]));
  }
  function mainRintangan(ctx, s) {
    const r = s.rintangan, m = TM.mesin[r.mesin];
    if (!m) return tampilSimpul(ctx, r.ke);
    const latar = (D.gambar || P.gambar || []).includes(s.latar) ? 'cerita/latar/' + D.id + '/' + s.latar + '.webp' : null;
    const opsi = Object.assign({}, r.opsi || {});
    if (latar && r.mesin === 'cari') opsi.latar = [latar];
    const item = (r.item || []).map(id => ({ id, nama: id.replace(/_/g, ' '), img: id }));
    const tema = { id: 'cerita_' + D.id, nama: 'Rintangan', warna: D.warna, item, opsi, kelompok: [] };
    const progres = el('div', { class: 'pil', teks: '' });
    let selesai = false;
    const lewati = el('button', { class: 'bulat lewati', title: 'Lewati', teks: '⏭️', gaya: 'visibility:hidden', onclick: () => { TM.bunyi('klik'); berhasil(1); } });
    const bilah = el('div', { class: 'bilah' }, [el('button', { class: 'bulat', teks: '⬅️', onclick: () => { selesai = true; tampilSimpul(ctx, ctx.id); } }), el('div', { class: 'tengah', teks: m.nama }), progres, lewati]);
    const panggung = el('div', { class: 'panggung' });
    TM.kerangka(bilah, panggung);
    const tLewat = setTimeout(() => { lewati.style.visibility = 'visible'; }, 25000);
    TM.bersihNanti(() => clearTimeout(tLewat));
    function berhasil(n) {
      if (selesai) return; selesai = true;
      TM.bunyi('menang'); TM.konfeti();
      const tutup = TM.modal([el('div', { class: 'tengah', gaya: 'font-size:64px' }, '🎉'), el('h2', { class: 'tengah', teks: 'Rintangan terlewati!' }),
        el('p', { class: 'tengah', teks: C.nama() + ' hebat! Petualangan berlanjut.' }),
        el('div', { class: 'tengah' }, el('button', { class: 'btn-utama', teks: 'Lanjut ▶', onclick: () => { tutup(); tampilSimpul(ctx, r.ke); } }))], { lepas: false });
    }
    const api = {
      tema, panggung, tingkat: 'mudah', mudah: true,
      progres: (i, n) => { progres.textContent = n ? i + '/' + n : String(i); },
      bersih: f => TM.bersihNanti(f),
      soal: teks => { let x = panggung.querySelector('.soal'); if (!x) { x = el('div', { class: 'soal' }); panggung.prepend(x); } x.textContent = teks; return x; },
      selesai: n => berhasil(n)
    };
    try { m.mulai(api); } catch (e) { console.error(e); berhasil(1); }
    setTimeout(() => TM.pakrt(C.ganti(r.soal), { pose: 'tunjuk', ucap: narasi() }), 300);
  }

  // ---------- akhir cerita ----------
  function tampilAkhir(ctx, s) {
    const a = s.akhir, k = ctx.kemajuan, b = ctx.x.b;
    const baru = !k.akhir[a.id];
    k.akhir[a.id] = k.akhir[a.id] || Date.now();
    const babBaru = !k.bab[b.id];
    k.bab[b.id] = k.bab[b.id] || Date.now();
    k.terakhir = null;
    const lencanaBaru = cekLencana(k);
    C.simpanKemajuan(D.id, k);
    const [label, warna] = JENIS[a.jenis] || JENIS.perak;
    const ak = akhirBab(b), dapat = ak.filter(x => k.akhir[x.id]).length;
    const idx = semuaBab().findIndex(y => y.b.id === b.id), berikut = semuaBab()[idx + 1];
    TM.bunyi('menang'); if (a.jenis === 'emas') TM.konfeti();
    const isi = [
      el('div', { class: 'akhir-kartu', gaya: '--wa:' + warna }, [
        baru ? el('div', { class: 'pita-baru', teks: 'Akhir baru!' }) : null,
        el('div', { class: 'akhir-ikon' }, C.ikon(a.ikon, 'width:110px;height:110px')),
        el('div', { class: 'akhir-label', teks: label }),
        el('h2', { class: 'tengah', teks: a.judul }),
        el('p', { class: 'tengah', teks: C.ganti(a.pesan) }),
        el('div', { class: 'akhir-titik' }, ak.map(x => el('i', { class: k.akhir[x.id] ? 'ada' : '' }))),
        el('p', { class: 'tengah kecil', teks: dapat < ak.length ? 'Masih ada ' + (ak.length - dapat) + ' akhir lain di bab ini. Coba pilih jalan berbeda!' : 'Semua akhir di bab ini sudah kamu temukan!' })]),
      ...lencanaBaru.map(l => el('div', { class: 'lencana-baru' }, [C.ikon(l.ikon, 'width:56px;height:56px'), el('div', {}, [el('small', { teks: 'Lencana baru!' }), el('b', { teks: l.nama }), el('span', { teks: l.ket })])])),
      el('div', { class: 'baris', gaya: 'justify-content:center;margin-top:10px;flex-wrap:wrap;gap:8px' }, [
        el('button', { class: 'btn-dua', teks: '🔁 Coba jalan lain', onclick: () => { tutup(); mainBab(ctx.x); } }),
        berikut && babBaru && !berikut.b.terkunci ? el('button', { class: 'btn-utama', teks: 'Bab berikutnya ▶', onclick: () => { tutup(); mainBab(berikut); } }) : el('button', { class: 'btn-utama', teks: '🗺️ Ke peta', onclick: () => { tutup(); peta(); } })])
    ];
    if (berikut && berikut.b.terkunci && babBaru) isi.push(el('p', { class: 'tengah kecil', teks: 'Bab berikutnya ada di cerita lengkap. Minta ayah atau bunda membukanya, ya.' }));
    const tutup = TM.modal(isi, { lepas: false });
    if (narasi()) TM.ucap(label + '. ' + a.judul + '. ' + C.ganti(a.pesan));
  }

  // ---------- lencana ----------
  function cekLencana(k, diam) {
    const baru = [];
    const L = D.lencana || {};
    const totalAkhir = semuaBab().flatMap(x => akhirBab(x.b)).map(a => a.id);
    Object.entries(L).forEach(([id, l]) => {
      if (k.lencana[id]) return;
      const sy = l.syarat || {}; let ok = false;
      if (sy.jenis === 'akhir') ok = !!k.akhir[sy.id];
      else if (sy.jenis === 'petualangan') { const pt = D.petualangan.find(p => p.id === sy.id); ok = !!pt && pt.bab.every(b => k.bab[b.id]); }
      else if (sy.jenis === 'akhir_semua') ok = !D.cicip && totalAkhir.length > 0 && totalAkhir.every(a => k.akhir[a]);
      else if (sy.jenis === 'benda_semua') ok = !D.cicip && Object.keys(D.benda || {}).every(b => k.benda[b]);
      if (ok) { k.lencana[id] = Date.now(); baru.push(l); }
    });
    if (baru.length && diam) { C.simpanKemajuan(D.id, k); TM.pakrt('Lencana baru: ' + baru.map(l => l.nama).join(', ') + '!', { pose: 'senang', ucap: false }); }
    return baru;
  }

  // ---------- ransel & galeri ----------
  function ransel() {
    const k = C.kemajuan(D.id), B = D.benda || {};
    const tutup = TM.modal([el('h2', { teks: '🎒 Ransel ' + C.nama() }),
      el('p', { class: 'kecil', teks: 'Benda yang kamu temukan bisa membuka jalan rahasia.' }),
      el('div', { class: 'grid-stiker' }, Object.entries(B).map(([id, b]) => el('div', { class: 'stiker' + (k.benda[id] ? '' : ' belum'), title: k.benda[id] ? b.ket : '' }, [C.ikon(b.ikon), el('span', { teks: k.benda[id] ? b.nama : '?' })]))),
      el('div', { class: 'tengah', gaya: 'margin-top:12px' }, el('button', { class: 'btn-utama', teks: 'Tutup', onclick: () => tutup() }))]);
  }
  function galeri() {
    const k = C.kemajuan(D.id);
    const isi = [el('h2', { teks: '🏁 Galeri Akhir Cerita' }), el('p', { class: 'kecil', teks: 'Kumpulkan semua akhir cerita. Siluet abu-abu masih menunggu ditemukan!' })];
    D.petualangan.forEach(pt => {
      isi.push(el('h3', { teks: pt.judul }));
      pt.bab.forEach(b => {
        const ak = akhirBab(b);
        if (b.terkunci) { isi.push(el('div', { class: 'galeri-baris' }, [el('small', { teks: b.judul }), el('span', { class: 'kecil', teks: '🔒 di cerita lengkap' })])); return; }
        isi.push(el('div', { class: 'galeri-baris' }, [el('small', { teks: b.judul }), el('div', { class: 'grid-akhir' }, ak.map(a => {
          const ada = k.akhir[a.id], [label, warna] = JENIS[a.jenis] || JENIS.perak;
          return el('div', { class: 'akhir-mini' + (ada ? '' : ' siluet'), gaya: '--wa:' + warna, title: ada ? a.pesan : 'Belum ditemukan' }, [C.ikon(a.ikon), el('span', { teks: ada ? a.judul : '???' }), ada ? el('small', { teks: label }) : null]);
        }))]));
      });
    });
    const L = D.lencana || {};
    isi.push(el('h3', { teks: '🏅 Lencana' }));
    isi.push(el('div', { class: 'grid-stiker' }, Object.entries(L).map(([id, l]) => el('div', { class: 'stiker' + (k.lencana[id] ? '' : ' belum'), title: l.ket }, [C.ikon(l.ikon), el('span', { teks: k.lencana[id] ? l.nama : l.ket })]))));
    isi.push(el('div', { class: 'tengah', gaya: 'margin-top:12px' }, el('button', { class: 'btn-utama', teks: 'Tutup', onclick: () => tutup() })));
    const tutup = TM.modal(isi);
  }
})(window.TM);
