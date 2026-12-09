/* Taman Main · permainan tenang: Cari Pasangan, Tebak Bayangan, Siapa Aku?, Dengar & Tunjuk, Kelompokkan, Hitung & Pilih, Puzzle */
(function (TM) {
  'use strict';
  const el = TM.el;
  TM.mesin = TM.mesin || {};
  const bintangDari = salah => salah <= 1 ? 3 : salah <= 4 ? 2 : 1;
  const teksSoal = (api, t) => api.soal(t);

  // ---------- kuis umum: tampilkan soal, pilih jawaban ----------
  TM.kuis = function (api, cfg) {
    const n = cfg.jumlah || (api.mudah ? 5 : 8);
    let i = 0, salah = 0, kunci = false;
    function putaran() {
      if (i >= n) return api.selesai(bintangDari(salah));
      api.progres(i + 1, n);
      const s = cfg.buat(i);
      if (!s) { i = n; return putaran(); }
      const p = TM.kosongkan(api.panggung);
      teksSoal(api, s.soal);
      if (s.tampil) p.appendChild(s.tampil);
      if (s.ulang) p.appendChild(el('button', { class: 'tombol-dengar', teks: '🔊 Dengar lagi', onclick: () => TM.ucap(s.kata || s.ucap, s.itemUcap) }));
      const kol = s.opsi.length <= 3 ? 'k3' : s.opsi.length === 4 ? 'k2' : 'k3';
      const g = el('div', { class: 'pilihan ' + kol });
      s.opsi.forEach(o => {
        const b = el('button', { class: 'opsi' + (s.teks ? ' teks' : '') }, s.teks ? s.teks(o) : TM.img(TM.gambar(o)));
        b.addEventListener('click', () => {
          if (kunci || b.classList.contains('redup')) return;
          if (o === s.benar) {
            kunci = true; b.classList.add('benar'); TM.puji();
            g.querySelectorAll('.opsi').forEach(x => { if (x !== b) x.classList.add('redup'); });
            const ucapBenar = s.saatBenar ? s.saatBenar() : null;
            Promise.all([TM.tunggu(1100), Promise.resolve(ucapBenar)]).then(() => { kunci = false; i++; putaran(); });
          } else { salah++; b.classList.add('salah', 'redup'); TM.semangati(); }
        });
        g.appendChild(b);
      });
      p.appendChild(g);
      if (s.ucap || s.kata) setTimeout(() => TM.pakrt(s.bicara || s.soal, { lafal: s.ucap || s.kata, kata: s.kata, item: s.itemUcap, pose: 'tunjuk', lama: 3500 }), 250);
    }
    putaran();
  };
  const butirGambar = tema => tema.item.filter(x => x.img || x.gen);
  function pengecoh(semua, benar, n, saring) {
    const lain = semua.filter(x => x !== benar && x.nama !== benar.nama && (!saring || saring(x)));
    return TM.acak([benar].concat(TM.ambil(lain, n - 1)));
  }
  function urutanAcak(daftar, n) { let a = []; while (a.length < n) a = a.concat(TM.acak(daftar)); return a.slice(0, n); }

  // ---------- Cari Pasangan ----------
  TM.mesin.pasangan = {
    nama: 'Cari Pasangan', ikon: '🃏', ket: 'Temukan dua kartu yang sama',
    mulai(api) {
      const pasang = api.mudah ? 3 : 6;
      const pilih = TM.ambil(butirGambar(api.tema), pasang);
      const kartu = TM.acak(pilih.flatMap(it => [{ it, alt: false }, { it, alt: !!it.alt }]));
      const p = TM.kosongkan(api.panggung);
      teksSoal(api, 'Cari kartu yang sama!');
      const papan = el('div', { class: 'papan', gaya: `grid-template-columns:repeat(${pasang <= 3 ? 3 : 4},1fr);max-width:${pasang <= 3 ? 420 : 480}px` });
      let buka = [], ketemu = 0, balik = 0, kunci = false;
      api.progres(0, pasang);
      kartu.forEach(k => {
        const d = el('div', { class: 'kartu-m' }, el('div', { class: 'dalam' }, [
          el('div', { class: 'punggung', teks: '?' }), el('div', { class: 'muka' }, TM.img(TM.gambar(k.it, k.alt)))]));
        d.addEventListener('click', () => {
          if (kunci || d.classList.contains('buka')) return;
          TM.bunyi('balik'); d.classList.add('buka'); buka.push({ d, k }); balik++;
          if (buka.length === 1) TM.ucap(k.it.nama, k.it);
          if (buka.length < 2) return;
          kunci = true;
          const [a, b] = buka;
          if (a.k.it === b.k.it) {
            setTimeout(() => {
              a.d.classList.add('cocok'); b.d.classList.add('cocok'); ketemu++; api.progres(ketemu, pasang);
              TM.puji(); TM.ucap(a.k.it.nama, a.k.it); buka = []; kunci = false;
              if (ketemu === pasang) setTimeout(() => api.selesai(balik <= pasang * 2 + 2 ? 3 : balik <= pasang * 3 + 2 ? 2 : 1), 700);
            }, 350);
          } else setTimeout(() => { a.d.classList.remove('buka'); b.d.classList.remove('buka'); buka = []; kunci = false; }, 900);
        });
        papan.appendChild(d);
      });
      p.appendChild(papan);
      TM.pakrt('Buka dua kartu. Cari yang gambarnya sama!', { pose: 'tunjuk' });
    }
  };

  // ---------- Tebak Bayangan ----------
  TM.mesin.bayangan = {
    nama: 'Tebak Bayangan', ikon: '🌑', ket: 'Bayangan siapa ini?',
    mulai(api) {
      const daftar = butirGambar(api.tema), n = api.mudah ? 5 : 8, urut = urutanAcak(daftar, n);
      TM.kuis(api, { jumlah: n, buat: i => {
        const b = urut[i];
        const tampil = el('div', { class: 'besar bayang' }, TM.img(TM.gambar(b)));
        return { soal: 'Bayangan siapa ini?', ucap: 'Ini bayangan siapa, ya?', tampil, benar: b, opsi: pengecoh(daftar, b, api.mudah ? 3 : 4),
          saatBenar: () => { tampil.classList.remove('bayang'); return TM.ucap(b.nama, b); } };
      } });
    }
  };

  // ---------- Siapa Aku? ----------
  TM.mesin.siapa = {
    nama: 'Siapa Aku?', ikon: '❓', ket: 'Dengar petunjuk, tebak jawabannya',
    mulai(api) {
      const daftar = api.tema.item.filter(x => x.petunjuk), n = Math.min(daftar.length, api.mudah ? 5 : 8), urut = TM.ambil(daftar, n);
      TM.kuis(api, { jumlah: n, buat: i => {
        const b = urut[i];
        const kartu = el('div', { class: 'kotak', gaya: 'width:min(92vw,520px);margin-bottom:12px;font-size:22px;text-align:center;box-shadow:0 6px 0 rgba(0,0,0,.15)' }, b.petunjuk);
        return { soal: 'Siapa aku?', tampil: kartu, kata: b.petunjuk + ' Siapa aku?', bicara: 'Dengarkan petunjuknya, ya!', ulang: true,
          benar: b, opsi: pengecoh(api.tema.item, b, api.mudah ? 3 : 4), saatBenar: () => TM.ucap('Aku ' + b.nama + '!', b) };
      } });
    }
  };

  // ---------- Dengar & Tunjuk ----------
  TM.mesin.dengar = {
    nama: 'Dengar & Tunjuk', ikon: '👂', ket: 'Dengar namanya, tunjuk gambarnya',
    mulai(api) {
      const daftar = butirGambar(api.tema), n = api.mudah ? 5 : 8, urut = urutanAcak(daftar, n);
      TM.kuis(api, { jumlah: n, buat: i => {
        const b = urut[i], aw = (api.tema.opsi && api.tema.opsi.awalan) || '';
        return { soal: 'Mana ' + aw + b.nama + '?', kata: 'Mana ' + aw + b.nama + '?', itemUcap: b, ulang: true, benar: b,
          opsi: pengecoh(daftar, b, api.mudah ? 4 : 6) };
      } });
    }
  };

  // ---------- Hitung & Pilih ----------
  TM.mesin.hitung = {
    nama: 'Hitung & Pilih', ikon: '🔢', ket: 'Hitung bendanya, pilih angkanya',
    mulai(api) {
      const kolam = (api.tema.opsi && api.tema.opsi.hitungObjek) ? api.tema.opsi.hitungObjek.map(id => ({ id, nama: id.replace(/_/g, '-').replace(/^(\w+)-\1$/, '$1-$1').replace(/-/g, id.match(/^(\w+)_\1$/) ? '-' : ' '), img: id }))
        : api.tema.item.filter(x => x.img);
      const maks = api.mudah ? 5 : 10;
      TM.kuis(api, { jumlah: api.mudah ? 5 : 8, buat: () => {
        const o = TM.satu(kolam), jml = TM.antara(1, maks);
        const w = el('div', { class: 'wadah-hitung' }); for (let k = 0; k < jml; k++) w.appendChild(TM.img(TM.gambar(o)));
        const angka = new Set([jml]); while (angka.size < 3) { const x = TM.antara(Math.max(1, jml - 3), Math.min(maks + 2, jml + 3)); angka.add(x); }
        const opsi = TM.acak([...angka]).map(x => ({ nilai: x }));
        const benar = opsi.find(x => x.nilai === jml);
        const nama = o.nama || 'benda';
        return { soal: 'Ada berapa ' + nama + '?', ucap: 'Ada berapa ' + nama + '?', tampil: w, benar, opsi, teks: x => String(x.nilai),
          saatBenar: () => TM.ucap(jml + ' ' + nama + '!') };
      } });
    }
  };

  // ---------- Kelompokkan ----------
  TM.mesin.kelompok = {
    nama: 'Kelompokkan', ikon: '🧺', ket: 'Masukkan ke keranjang yang benar',
    mulai(api) {
      const defs = (api.tema.kelompok || []).filter(k => k.kategori && k.kategori.length >= 2);
      if (!defs.length) return api.selesai(3);
      const def = api.mudah ? defs[0] : TM.satu(defs);
      const katAda = def.kategori.filter(k => api.tema.item.some(x => x.kel && x.kel[def.id] === k.id));
      const bisa = api.tema.item.filter(x => x.kel && katAda.some(k => k.id === x.kel[def.id]));
      const n = Math.min(api.mudah ? 6 : 9, Math.max(bisa.length, 1));
      const antre = TM.acak(bisa).slice(0, n);
      const jmlKeranjang = Math.min(katAda.length, api.mudah ? 2 : 3);
      let i = 0, salah = 0, kunci = false;
      const p = TM.kosongkan(api.panggung);
      teksSoal(api, def.judul);
      const besar = el('div', { class: 'besar' });
      const wadah = el('div', { class: 'keranjang' });
      p.appendChild(besar); p.appendChild(wadah);
      function keranjang(it) {
        TM.kosongkan(wadah);
        const benar = katAda.find(k => k.id === it.kel[def.id]);
        const pilih = TM.acak([benar].concat(TM.ambil(katAda.filter(k => k !== benar), jmlKeranjang - 1)));
        pilih.forEach(k => {
          const ikon = k.warna ? el('div', { class: 'tanda', gaya: 'background:' + (TM.WARNA[k.warna] || k.warna) })
            : TM.img(k.gen ? TM.gambar({ gen: k.gen }) : TM.gambarEmoji(k.ikon || 'keranjang'));
          const b = el('button', { gaya: k.warna ? 'border-top-color:' + (TM.WARNA[k.warna] || k.warna) : '' }, [ikon, el('span', { teks: k.nama })]);
          b.addEventListener('click', () => {
            if (kunci) return;
            if (k === benar) {
              kunci = true; TM.puji(); b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1)' }], 400);
              besar.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(160px) scale(.3)', opacity: 0 }], { duration: 450, fill: 'forwards' });
              setTimeout(() => { kunci = false; i++; tampil(); }, 750);
            } else { salah++; TM.semangati(); b.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], 300); }
          });
          wadah.appendChild(b);
        });
      }
      function tampil() {
        if (i >= antre.length) return api.selesai(bintangDari(salah));
        api.progres(i + 1, antre.length);
        const it = antre[i];
        besar.getAnimations().forEach(a => a.cancel());
        TM.kosongkan(besar).appendChild(TM.img(TM.gambar(it)));
        besar.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 300);
        keranjang(it);
        TM.ucap(it.nama, it);
      }
      tampil();
      TM.pakrt(def.ajak || 'Ketuk keranjang yang cocok, ya!', { pose: 'tunjuk' });
    }
  };

  // ---------- Puzzle ----------
  function siapkanGambar(src, warna) {
    return new Promise(res => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas'); c.width = c.height = 600; const x = c.getContext('2d');
        const g = x.createLinearGradient(0, 0, 600, 600); g.addColorStop(0, warna[1]); g.addColorStop(1, warna[0]);
        x.fillStyle = g; x.fillRect(0, 0, 600, 600);
        x.fillStyle = 'rgba(255,255,255,.25)'; for (let k = 0; k < 9; k++) { x.beginPath(); x.arc(60 + (k % 3) * 240, 60 + Math.floor(k / 3) * 240, 26, 0, 7); x.fill(); }
        x.drawImage(img, 70, 70, 460, 460);
        res(c.toDataURL('image/png'));
      };
      img.onerror = () => res(src);
      img.src = src;
    });
  }
  TM.mesin.puzzle = {
    nama: 'Puzzle', ikon: '🧩', ket: 'Susun kepingan jadi gambar utuh',
    mulai(api) {
      const daftar = butirGambar(api.tema), ronde = api.mudah ? 3 : 4, sisi = api.mudah ? 2 : 3;
      const urut = TM.ambil(daftar, ronde); let r = 0, langkah = 0;
      async function main() {
        if (r >= ronde) return api.selesai(langkah <= ronde * sisi * sisi ? 3 : langkah <= ronde * sisi * sisi * 2 ? 2 : 1);
        api.progres(r + 1, ronde);
        const it = urut[r], src = await siapkanGambar(TM.gambar(it), api.tema.warna || ['#4CA4A5', '#8FD3D4']);
        const p = TM.kosongkan(api.panggung);
        teksSoal(api, 'Susun gambarnya!');
        p.appendChild(el('div', { class: 'contoh' }, TM.img(src)));
        const n = sisi * sisi;
        let posisi; do { posisi = TM.acak([...Array(n).keys()]); } while (posisi.every((v, k) => v === k));
        const kotak = el('div', { class: 'puzzle', gaya: `grid-template-columns:repeat(${sisi},1fr)` });
        let pilih = null;
        const gambarUlang = () => {
          TM.kosongkan(kotak);
          posisi.forEach((kp, slot) => {
            const bx = (kp % sisi) / (sisi - 1) * 100, by = Math.floor(kp / sisi) / (sisi - 1) * 100;
            const d = el('div', { class: 'keping' + (pilih === slot ? ' pilih' : ''), gaya: `background-image:url("${src}");background-size:${sisi * 100}% ${sisi * 100}%;background-position:${bx}% ${by}%` });
            d.addEventListener('click', () => {
              if (pilih === null) { pilih = slot; TM.bunyi('klik'); gambarUlang(); return; }
              if (pilih !== slot) { [posisi[pilih], posisi[slot]] = [posisi[slot], posisi[pilih]]; langkah++; TM.bunyi('balik'); }
              pilih = null; gambarUlang();
              if (posisi.every((v, k) => v === k)) { TM.puji(); TM.ucap(it.nama, it); r++; setTimeout(main, 1300); }
            });
            kotak.appendChild(d);
          });
        };
        gambarUlang(); p.appendChild(kotak);
        if (r === 0) TM.pakrt('Ketuk dua kepingan untuk menukarnya.', { pose: 'tunjuk' });
      }
      main();
    }
  };
})(window.TM);
