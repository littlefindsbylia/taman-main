/* Taman Main · Gerbang 3 Rumah Pak RT: Mewarnai, Dandani, Rawat Pak RT, Dapur Bu Sigap, Dapur Bebas, Mandikan Hewan, Jejak Huruf & Angka, Jam Pak RT, Berpakaian */
(function (TM) {
  'use strict';
  const el = TM.el;
  TM.mesin = TM.mesin || {};
  const opsi = api => api.tema.opsi || {};
  const gbr = id => id.includes('/') ? id : TM.gambarEmoji(id);
  const bintangDari = s => s <= 1 ? 3 : s <= 4 ? 2 : 1;
  const WARNA = ['#EF4444', '#F97316', '#FACC15', '#22C55E', '#14B8A6', '#3B82F6', '#8B5CF6', '#EC4899', '#A16207', '#111827', '#9CA3AF', '#FFFFFF'];
  const muatGambar = src => new Promise(res => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  function unduhKanvas(c, nama) { c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nama; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }); }
  const svgUrl = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.startsWith('<svg') ? svg : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" fill="none" stroke="#111" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">${svg}</svg>`);

  // ---------- Mewarnai Digital ----------
  TM.mesin.mewarnai = {
    nama: 'Mewarnai', ikon: '🖍️', ket: 'Ketuk bagian gambar untuk mewarnai',
    mulai(api) {
      const daftar = (opsi(api).gambar || []);
      let gi = 0, warna = WARNA[0], diwarnai = 0;
      const p = TM.kosongkan(api.panggung); p.style.justifyContent = 'flex-start';
      const pilihG = el('div', { class: 'baris-latar' });
      const kv = el('canvas', { class: 'kanvas-warna', width: 600, height: 600 });
      const x = kv.getContext('2d', { willReadFrequently: true });
      const palet = el('div', { class: 'palet' }, WARNA.map(w => el('button', { class: 'cat' + (w === warna ? ' aktif' : ''), gaya: 'background:' + w, onclick: e => { warna = w; palet.querySelectorAll('.cat').forEach(c => c.classList.remove('aktif')); e.currentTarget.classList.add('aktif'); TM.bunyi('klik'); } })));
      async function muat() {
        TM.kosongkan(pilihG); daftar.forEach((g, k) => pilihG.appendChild(el('button', { class: 'pil' + (k === gi ? ' aktif-l' : ''), gaya: 'font-size:16px;padding:5px 12px', teks: g.nama, onclick: () => { gi = k; muat(); } })));
        x.fillStyle = '#fff'; x.fillRect(0, 0, 600, 600);
        const g = daftar[gi]; if (!g) return;
        const im = await muatGambar(g.img ? g.img : svgUrl(g.svg));
        if (im) x.drawImage(im, 0, 0, 600, 600);
        // pertegas garis: piksel gelap jadi hitam murni agar isi warna tidak bocor
        const d = x.getImageData(0, 0, 600, 600), a = d.data;
        for (let i = 0; i < a.length; i += 4) { const l = a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11; if (a[i + 3] < 30) { a[i] = a[i + 1] = a[i + 2] = 255; a[i + 3] = 255; } else if (l < 110) { a[i] = a[i + 1] = a[i + 2] = 17; } else { a[i] = a[i + 1] = a[i + 2] = 255; } a[i + 3] = 255; }
        x.putImageData(d, 0, 0);
        TM.ucap(g.nama);
      }
      function isi(sx, sy) {
        const d = x.getImageData(0, 0, 600, 600), a = d.data, W = 600;
        const idx = (sx + sy * W) * 4; const asal = [a[idx], a[idx + 1], a[idx + 2]];
        if (asal[0] < 60 && asal[1] < 60 && asal[2] < 60) return;
        const baru = [parseInt(warna.slice(1, 3), 16), parseInt(warna.slice(3, 5), 16), parseInt(warna.slice(5, 7), 16)];
        if (Math.abs(asal[0] - baru[0]) + Math.abs(asal[1] - baru[1]) + Math.abs(asal[2] - baru[2]) < 10) return;
        const sama = i => Math.abs(a[i] - asal[0]) + Math.abs(a[i + 1] - asal[1]) + Math.abs(a[i + 2] - asal[2]) < 40;
        const tumpuk = [[sx, sy]];
        while (tumpuk.length) {
          let [cx, cy] = tumpuk.pop(); let i = (cx + cy * W) * 4;
          while (cy >= 0 && sama(i)) { cy--; i -= W * 4; } cy++; i += W * 4;
          let kiri = false, kanan = false;
          while (cy < 600 && sama(i)) {
            a[i] = baru[0]; a[i + 1] = baru[1]; a[i + 2] = baru[2];
            if (cx > 0) { if (sama(i - 4)) { if (!kiri) { tumpuk.push([cx - 1, cy]); kiri = true; } } else kiri = false; }
            if (cx < W - 1) { if (sama(i + 4)) { if (!kanan) { tumpuk.push([cx + 1, cy]); kanan = true; } } else kanan = false; }
            cy++; i += W * 4;
          }
        }
        x.putImageData(d, 0, 0); TM.bunyi('pop'); diwarnai++;
      }
      kv.addEventListener('pointerdown', e => { const r = kv.getBoundingClientRect(); isi(Math.floor((e.clientX - r.left) / r.width * 600), Math.floor((e.clientY - r.top) / r.height * 600)); });
      const alat = el('div', { class: 'baris', gaya: 'justify-content:center;margin-top:8px' }, [
        el('button', { class: 'btn-dua', teks: '🔄 Ulang', onclick: muat }),
        el('button', { class: 'btn-dua', teks: '📷 Simpan', onclick: () => TM.gerbang(() => unduhKanvas(kv, 'mewarnai-pak-rt.png')) }),
        el('button', { class: 'btn-utama', teks: 'Selesai', onclick: () => api.selesai(diwarnai >= 5 ? 3 : 2) })
      ]);
      p.appendChild(pilihG); p.appendChild(kv); p.appendChild(palet); p.appendChild(alat);
      muat();
      TM.pakrt('Pilih warna, lalu ketuk bagian gambar.', { pose: 'tunjuk' });
    }
  };

  // ---------- panggung tokoh dengan tempelan (Dandani & Dapur Bebas) ----------
  function tempelan(papan, src, cfg) {
    const s = TM.img(src, { class: 'tempelan', gaya: `left:${cfg.x}%;top:${cfg.y}%;width:${cfg.w || 22}%` });
    let geser = null;
    s.addEventListener('pointerdown', e => { e.preventDefault(); s.setPointerCapture(e.pointerId); const r = papan.getBoundingClientRect(); geser = { dx: e.clientX - r.left - s.offsetLeft, dy: e.clientY - r.top - s.offsetTop }; });
    s.addEventListener('pointermove', e => { if (!geser) return; const r = papan.getBoundingClientRect(); s.style.left = ((e.clientX - r.left - geser.dx) / r.width * 100) + '%'; s.style.top = ((e.clientY - r.top - geser.dy) / r.height * 100) + '%'; });
    s.addEventListener('pointerup', () => { geser = null; });
    papan.appendChild(s); return s;
  }

  // ---------- Dandani Pak RT ----------
  TM.mesin.dandani = {
    nama: 'Dandani Pak RT', ikon: '🎩', ket: 'Pakaikan topi, kacamata, dan lainnya',
    mulai(api) {
      const aks = api.tema.item.filter(i => i.img && i.slot);
      const SLOT = opsi(api).slot || [['kepala', 'Topi'], ['mata', 'Kacamata'], ['leher', 'Leher'], ['tangan', 'Pegang']];
      const pakai = {}; let tab = SLOT[0][0], ganti = 0;
      const p = TM.kosongkan(api.panggung); p.style.justifyContent = 'flex-start';
      const papan = el('div', { class: 'papan-tokoh' }, TM.img(opsi(api).tokoh || 'aset/pakrt/sapa.webp', { class: 'tokoh-dasar' }));
      const tabs = el('div', { class: 'baris-latar' }), baki = el('div', { class: 'baki' });
      function gambarBaki() {
        TM.kosongkan(tabs); SLOT.forEach(([id, n]) => tabs.appendChild(el('button', { class: 'pil' + (id === tab ? ' aktif-l' : ''), gaya: 'font-size:16px;padding:5px 12px', teks: n, onclick: () => { tab = id; gambarBaki(); } })));
        TM.kosongkan(baki);
        baki.appendChild(el('button', { teks: '🚫', title: 'Lepas', gaya: 'font-size:34px', onclick: () => { if (pakai[tab]) { pakai[tab].remove(); delete pakai[tab]; TM.bunyi('klik'); } } }));
        aks.filter(a => a.slot === tab).forEach(a => baki.appendChild(el('button', { onclick: () => {
          if (pakai[tab]) pakai[tab].remove();
          pakai[tab] = tempelan(papan, gbr(a.img), { x: a.x, y: a.y, w: a.w }); ganti++;
          TM.bunyi('pop'); TM.pose('senang'); TM.ucap(a.nama, a);
        } }, TM.img(gbr(a.img)))));
      }
      gambarBaki();
      const alat = el('div', { class: 'baris', gaya: 'justify-content:center;margin-top:8px' }, [
        el('button', { class: 'btn-dua', teks: '📷 Foto', onclick: () => TM.gerbang(() => TM.fotoPapan(papan, 'gaya-pak-rt.png')) }),
        el('button', { class: 'btn-utama', teks: 'Selesai', onclick: () => api.selesai(ganti >= 3 ? 3 : 2) })
      ]);
      p.appendChild(papan); p.appendChild(tabs); p.appendChild(baki); p.appendChild(alat);
      TM.pakrt('Dandani aku, ya! Pilih topi, kacamata, dan lainnya.', { pose: 'sapa' });
    }
  };

  // ---------- Rawat Pak RT ----------
  TM.mesin.rawat = {
    nama: 'Rawat Pak RT', ikon: '🐱', ket: 'Beri makan, mandikan, ajak main, tidurkan',
    mulai(api) {
      const nilai = { kenyang: 35, bersih: 35, senang: 35, segar: 35 }; let beres = false;
      const p = TM.kosongkan(api.panggung); p.style.justifyContent = 'flex-start';
      const papan = el('div', { class: 'papan-tokoh rawat' }, TM.img('aset/pakrt/sapa.webp', { class: 'tokoh-dasar' }));
      const tokoh = papan.firstChild;
      const meter = el('div', { class: 'meter-wadah' });
      const LABEL = { kenyang: '🐟 Kenyang', bersih: '🧼 Bersih', senang: '🧶 Senang', segar: '🛏️ Segar' };
      function gambarMeter() {
        TM.kosongkan(meter);
        Object.keys(nilai).forEach(k => meter.appendChild(el('div', { class: 'meter' }, [el('span', { teks: LABEL[k] }), el('div', { class: 'batang' }, el('div', { gaya: `width:${nilai[k]}%` }))])));
        if (!beres && Object.values(nilai).every(v => v >= 100)) { beres = true; TM.pakrt('Pak RT senang sekali! Terima kasih sudah merawatku.', { pose: 'senang' }); setTimeout(() => api.selesai(3), 1500); }
      }
      const naik = (k, n) => { nilai[k] = Math.min(100, nilai[k] + n); gambarMeter(); };
      const pose = p2 => { tokoh.src = 'aset/pakrt/' + p2 + '.webp'; tokoh.onerror = () => { tokoh.src = TM.pakrtGambar; }; };
      function terbang(emo, keX, keY) {
        const e = TM.img(TM.gambarEmoji(emo), { class: 'terbang' }); papan.appendChild(e);
        e.animate([{ left: '10%', top: '85%', transform: 'scale(.6)' }, { left: keX + '%', top: keY + '%', transform: 'scale(1)' }, { left: keX + '%', top: keY + '%', transform: 'scale(0)', opacity: 0 }], { duration: 1100, easing: 'ease-out' }).onfinish = () => e.remove();
      }
      let mode = null;
      const aksi = {
        makan: () => { terbang('ikan_biru', 42, 45); setTimeout(() => { TM.bunyi('koin'); pose('senang'); naik('kenyang', 25); TM.gumam('Nyam nyam!'); }, 800); },
        mandi: () => { mode = 'mandi'; TM.pakrt('Gosok badan Pak RT dengan jarimu!', { pose: 'tunjuk' }); },
        main: () => { mode = null; const b = TM.img(TM.gambarEmoji('bola_benang'), { class: 'bola-main' }); papan.appendChild(b);
          b.animate([{ left: '10%', top: '70%' }, { left: '70%', top: '40%' }, { left: '30%', top: '75%' }, { left: '60%', top: '60%' }], { duration: 1600 }).onfinish = () => b.remove();
          setTimeout(() => { pose('tunjuk'); naik('senang', 25); TM.bunyi('pop'); }, 700); },
        tidur: () => { mode = null; papan.classList.add('gelap'); pose('pikir'); const z = el('div', { class: 'zzz', teks: 'Z z z' }); papan.appendChild(z);
          TM.gumam('Hoaam…'); setTimeout(() => { papan.classList.remove('gelap'); z.remove(); pose('senang'); naik('segar', 50); }, 2500); }
      };
      papan.addEventListener('pointermove', e => {
        if (mode !== 'mandi' || !(e.buttons || e.pointerType === 'touch')) return;
        const r = papan.getBoundingClientRect();
        if (Math.random() < .35) { const g = TM.img(TM.gambarEmoji('gelembung'), { class: 'busa', gaya: `left:${(e.clientX - r.left) / r.width * 100 - 5}%;top:${(e.clientY - r.top) / r.height * 100 - 5}%` }); papan.appendChild(g); setTimeout(() => g.remove(), 1200); }
        if (Math.random() < .12) { naik('bersih', 4); TM.bunyi('klik'); if (nilai.bersih >= 100) { mode = null; pose('senang'); TM.pakrt('Wangi! Pak RT sudah bersih.', { pose: 'senang' }); } }
      });
      const tombol = el('div', { class: 'aksi-rawat' }, [['makan', '🐟', 'Makan'], ['mandi', '🧼', 'Mandi'], ['main', '🧶', 'Main'], ['tidur', '🛏️', 'Tidur']].map(([k, ik, n]) =>
        el('button', { class: 'btn-dua', onclick: () => { TM.bunyi('klik'); aksi[k](); } }, [el('div', { gaya: 'font-size:30px', teks: ik }), n])));
      gambarMeter();
      p.appendChild(meter); p.appendChild(papan); p.appendChild(tombol);
      TM.pakrt('Halo! Rawat aku, ya. Pilih tombol di bawah.', { pose: 'sapa' });
    }
  };

  // ---------- Dapur Bu Sigap ----------
  TM.mesin.dapur = {
    nama: 'Dapur Bu Sigap', ikon: '🍳', ket: 'Masak sesuai resep',
    mulai(api) {
      const resep = TM.acak(opsi(api).resep || []).slice(0, api.mudah ? 3 : 4);
      const kolam = api.tema.item.filter(i => i.img);
      let r = 0, salah = 0;
      function main() {
        if (r >= resep.length) return api.selesai(bintangDari(salah));
        api.progres(r + 1, resep.length);
        const R = resep[r], perlu = R.bahan.slice(0, api.mudah ? 3 : R.bahan.length), dapat = [];
        const p = TM.kosongkan(api.panggung); api.soal('Masak ' + R.nama + '!');
        const kartu = el('div', { class: 'kartu-resep' }, [el('b', { teks: '📜 Resep ' + R.nama }),
          el('div', { class: 'baris-pola' }, perlu.map(id => TM.img(gbr(id), { 'data-id': id, class: 'bahan-resep' })))]);
        const wajan = el('div', { class: 'wajan' }, TM.img(TM.gambarEmoji('wajan')));
        const pengecoh = TM.ambil(kolam.filter(k => !perlu.includes(k.img)), (api.mudah ? 3 : 5));
        const rak = el('div', { class: 'baki' }, TM.acak(perlu.map(id => kolam.find(k => k.img === id) || { img: id, nama: id }).concat(pengecoh)).map(b => el('button', { onclick: e => {
          const tb = e.currentTarget; if (tb.disabled) return;
          if (perlu.includes(b.img) && !dapat.includes(b.img)) {
            dapat.push(b.img); tb.disabled = true; tb.style.opacity = .3; TM.bunyi('benar'); TM.ucap(b.nama, b);
            const t = kartu.querySelector(`[data-id="${b.img}"]`); if (t) t.classList.add('sudah');
            const masuk = TM.img(gbr(b.img), { class: 'masuk-wajan', gaya: `left:${20 + Math.random() * 50}%;top:${15 + Math.random() * 40}%` }); wajan.appendChild(masuk);
            if (dapat.length === perlu.length) { aduk.disabled = false; aduk.classList.add('denyut'); TM.pakrt('Semua bahan sudah ada. Ayo aduk!', { pose: 'senang' }); }
          } else { salah++; TM.semangati(); tb.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 300); }
        } }, TM.img(gbr(b.img)))));
        const aduk = el('button', { class: 'btn-utama', teks: '🥄 Aduk!', disabled: true, onclick: () => {
          aduk.disabled = true; TM.bunyi('balik');
          wajan.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-12deg)' }, { transform: 'rotate(12deg)' }, { transform: 'rotate(0)' }], { duration: 500, iterations: 3 }).onfinish = () => {
            TM.kosongkan(wajan).appendChild(TM.img(gbr(R.hasil || 'piring'))); TM.konfeti();
            TM.puji(); TM.ucap(R.nama + ' siap!').then(() => { r++; setTimeout(main, 700); });
          };
        } });
        p.appendChild(kartu); p.appendChild(wajan); p.appendChild(rak); p.appendChild(el('div', { gaya: 'margin-top:8px' }, aduk));
        TM.pakrt('Ambil bahan sesuai resep, ya.', { pose: 'tunjuk', kata: R.nama });
      }
      main();
    }
  };

  // ---------- Dapur Bebas ----------
  TM.mesin.dapurbebas = {
    nama: 'Dapur Bebas', ikon: '🍔', ket: 'Susun makanan sesukamu, sajikan ke warga',
    mulai(api) {
      const o = opsi(api), topping = api.tema.item.filter(i => i.img && i.grup !== 'warga'), warga = api.tema.item.filter(i => i.grup === 'warga');
      const dasar = o.dasar || ['piring']; let di = 0, saji = 0, n = 0;
      const p = TM.kosongkan(api.panggung); p.style.justifyContent = 'flex-start';
      const papan = el('div', { class: 'papan-tokoh dapur-bebas' });
      const alas = TM.img(gbr(dasar[0]), { class: 'alas' }); papan.appendChild(alas);
      const pilihD = el('div', { class: 'baris-latar' }, dasar.map((d, k) => el('button', { class: 'btn-dua', gaya: 'padding:4px 10px', onclick: () => { di = k; alas.src = gbr(d); } }, TM.img(gbr(d), { gaya: 'width:36px;height:36px' }))));
      const baki = el('div', { class: 'baki' }, topping.map(t => el('button', { onclick: () => {
        n++; tempelan(papan, gbr(t.img), { x: 30 + Math.random() * 30, y: 30 - Math.min(18, n * 2) + Math.random() * 14, w: 18 }); TM.bunyi('pop'); TM.ucap(t.nama, t);
      } }, TM.img(gbr(t.img)))));
      const alat = el('div', { class: 'baris', gaya: 'justify-content:center;margin-top:8px' }, [
        el('button', { class: 'btn-dua', teks: '🧹 Kosongkan', onclick: () => { papan.querySelectorAll('.tempelan').forEach(x => x.remove()); n = 0; } }),
        el('button', { class: 'btn-dua', teks: '📷 Foto', onclick: () => TM.gerbang(() => TM.fotoPapan(papan, 'masakan-ku.png')) }),
        el('button', { class: 'btn-utama', teks: '🍽️ Sajikan', onclick: () => {
          if (!papan.querySelector('.tempelan')) return TM.pakrt('Tambahkan makanan dulu, ya!', { pose: 'tunjuk' });
          const w = warga.length ? TM.satu(warga) : null; saji++;
          const kartu = el('div', { class: 'reaksi' }, [w ? TM.img(gbr(w.img)) : null, el('b', { teks: (w ? w.nama + ': ' : '') + TM.satu(['Enak sekali!', 'Wah, lezat!', 'Mau lagi!', 'Hmm, unik!']) }), el('div', { teks: '❤️❤️❤️' })]);
          papan.appendChild(kartu); TM.bunyi('menang'); TM.gumam('Enak!');
          setTimeout(() => { kartu.remove(); papan.querySelectorAll('.tempelan').forEach(x => x.remove()); n = 0; if (saji === 3) api.selesai(3); }, 2200);
        } })
      ]);
      p.appendChild(pilihD); p.appendChild(papan); p.appendChild(baki); p.appendChild(alat);
      TM.pakrt('Susun makanan sesukamu, lalu sajikan ke warga kos!', { pose: 'senang' });
    }
  };

  // ---------- Mandikan Hewan ----------
  TM.mesin.mandikan = {
    nama: 'Mandikan Hewan', ikon: '🛁', ket: 'Gosok sabun, bilas sampai bersih',
    mulai(api) {
      const hewan = TM.ambil(api.tema.item.filter(i => i.img), api.mudah ? 2 : 3); let r = 0;
      function main() {
        if (r >= hewan.length) return api.selesai(3);
        api.progres(r + 1, hewan.length);
        const h = hewan[r]; let fase = 'sabun';
        const p = TM.kosongkan(api.panggung); api.soal(h.nama + ' kotor! Gosok dengan sabun.');
        const W = 360;
        const wadah = el('div', { class: 'wadah-mandi' });
        const dasar = TM.img(gbr(h.img), { class: 'hewan-mandi' });
        const kotor = el('canvas', { class: 'lapisan', width: W, height: W }), busa = el('canvas', { class: 'lapisan', width: W, height: W });
        wadah.appendChild(dasar); wadah.appendChild(kotor); wadah.appendChild(busa);
        const xk = kotor.getContext('2d', { willReadFrequently: true }), xb = busa.getContext('2d', { willReadFrequently: true });
        for (let i = 0; i < 16; i++) { xk.fillStyle = `rgba(${110 + Math.random() * 30},${75 + Math.random() * 20},40,.8)`; xk.beginPath(); xk.ellipse(80 + Math.random() * 200, 80 + Math.random() * 200, 18 + Math.random() * 26, 14 + Math.random() * 20, Math.random() * 3, 0, 7); xk.fill(); }
        const sisa = ctx2 => { const d = ctx2.getImageData(0, 0, W, W).data; let n = 0; for (let i = 3; i < d.length; i += 16) if (d[i] > 40) n++; return n; };
        const awal = sisa(xk);
        const alat = el('div', { class: 'baris', gaya: 'justify-content:center;margin-top:10px' });
        const ikonAlat = el('div', { class: 'alat-mandi', teks: '🧼' });
        function gosok(e) {
          const r2 = wadah.getBoundingClientRect(), x = (e.clientX - r2.left) / r2.width * W, y = (e.clientY - r2.top) / r2.height * W;
          if (fase === 'sabun') {
            xk.globalCompositeOperation = 'destination-out'; xk.beginPath(); xk.arc(x, y, 26, 0, 7); xk.fill(); xk.globalCompositeOperation = 'source-over';
            xb.fillStyle = 'rgba(255,255,255,.9)'; for (let k = 0; k < 2; k++) { xb.beginPath(); xb.arc(x + (Math.random() - .5) * 30, y + (Math.random() - .5) * 30, 6 + Math.random() * 10, 0, 7); xb.fill(); }
          } else if (fase === 'bilas') {
            xb.globalCompositeOperation = 'destination-out'; xb.beginPath(); xb.arc(x, y, 34, 0, 7); xb.fill(); xb.globalCompositeOperation = 'source-over';
          }
        }
        let cek = 0;
        wadah.addEventListener('pointerdown', e => { wadah.setPointerCapture(e.pointerId); gosok(e); });
        wadah.addEventListener('pointermove', e => {
          if (!(e.buttons || e.pointerType === 'touch')) return; gosok(e);
          if (++cek % 12) return; TM.bunyi('klik');
          if (fase === 'sabun' && sisa(xk) < awal * .08) { xk.clearRect(0, 0, W, W); fase = 'bilas'; ikonAlat.textContent = '🚿'; api.soal('Sekarang bilas busanya!'); TM.pakrt('Bersih! Sekarang bilas dengan air.', { pose: 'senang' }); }
          else if (fase === 'bilas' && sisa(xb) < 30) { xb.clearRect(0, 0, W, W); fase = 'beres'; ikonAlat.textContent = '✨'; wadah.classList.add('kinclong'); TM.puji(); TM.ucap(h.nama + ' sudah bersih!', h).then(() => { r++; setTimeout(main, 600); }); }
        });
        alat.appendChild(ikonAlat);
        p.appendChild(wadah); p.appendChild(alat);
        TM.pakrt('Gosok badannya dengan jarimu!', { pose: 'tunjuk', kata: h.nama, item: h });
      }
      main();
    }
  };

  // ---------- Jejak Huruf & Angka ----------
  TM.mesin.jejak = {
    nama: 'Jejak Huruf & Angka', ikon: '✏️', ket: 'Tebalkan huruf dan angka dengan jari',
    mulai(api) {
      const o = opsi(api);
      const kolam = api.mudah ? (o.mudah || ['1', '2', '3', '4', '5', 'A', 'I', 'U', 'E', 'O']) : (o.sedang || 'ABCDEFGHIJKLMNOPRSTUW'.split(''));
      const ronde = 5, urut = TM.ambil(kolam, ronde); let r = 0;
      function main() {
        if (r >= ronde) return api.selesai(3);
        api.progres(r + 1, ronde);
        const h = urut[r], S = 400;
        const p = TM.kosongkan(api.panggung); api.soal('Tebalkan: ' + h);
        const wadah = el('div', { class: 'wadah-jejak' });
        const dasar = el('canvas', { width: S, height: S }), gores = el('canvas', { width: S, height: S });
        wadah.appendChild(dasar); wadah.appendChild(gores);
        const xd = dasar.getContext('2d', { willReadFrequently: true }), xg = gores.getContext('2d', { willReadFrequently: true });
        const font = `${h.length > 1 ? 240 : 330}px "Lilita One", Arial Black, sans-serif`;
        xd.font = font; xd.textAlign = 'center'; xd.textBaseline = 'middle';
        xd.fillStyle = '#E8E1D6'; xd.fillText(h, S / 2, S / 2 + 14);
        const topeng = xd.getImageData(0, 0, S, S).data;
        xd.setLineDash([10, 12]); xd.lineWidth = 4; xd.strokeStyle = '#B9AE9F'; xd.strokeText(h, S / 2, S / 2 + 14);
        xg.lineCap = xg.lineJoin = 'round'; xg.lineWidth = 34; xg.strokeStyle = TM.satu(['#EF4444', '#3B82F6', '#22C55E', '#A855F7', '#F97316']);
        let akhir = null, selesai = false;
        const titik = e => { const q = gores.getBoundingClientRect(); return [(e.clientX - q.left) / q.width * S, (e.clientY - q.top) / q.height * S]; };
        gores.addEventListener('pointerdown', e => { gores.setPointerCapture(e.pointerId); akhir = titik(e); xg.beginPath(); xg.arc(akhir[0], akhir[1], 17, 0, 7); xg.fillStyle = xg.strokeStyle; xg.fill(); });
        gores.addEventListener('pointermove', e => { if (!akhir) return; const t = titik(e); xg.beginPath(); xg.moveTo(akhir[0], akhir[1]); xg.lineTo(t[0], t[1]); xg.stroke(); akhir = t; });
        gores.addEventListener('pointerup', () => { akhir = null; periksa(); });
        function periksa() {
          if (selesai) return;
          const g = xg.getImageData(0, 0, S, S).data; let huruf = 0, kena = 0, coret = 0, luar = 0;
          for (let i = 3; i < g.length; i += 12) { const m = topeng[i] > 40, d = g[i] > 40; if (m) { huruf++; if (d) kena++; } if (d) { coret++; if (!m) luar++; } }
          const tutup = kena / Math.max(1, huruf), keluar = luar / Math.max(1, coret);
          if (tutup >= (api.mudah ? .55 : .65) && keluar <= .55) { selesai = true; wadah.classList.add('kinclong'); TM.puji(); TM.ucap(h).then(() => { r++; setTimeout(main, 600); }); }
          else if (keluar > .7 && coret > 200) TM.pakrt('Ikuti garis putus-putusnya, ya.', { pose: 'pikir' });
        }
        p.appendChild(wadah);
        p.appendChild(el('div', { class: 'baris', gaya: 'justify-content:center;margin-top:10px' }, [
          el('button', { class: 'btn-dua', teks: '🧽 Hapus', onclick: () => xg.clearRect(0, 0, S, S) }),
          el('button', { class: 'btn-dua', teks: '⏭️ Lewati', onclick: () => { r++; main(); } })]));
        TM.pakrt('Tebalkan dengan jarimu, ya.', { pose: 'tunjuk', kata: (/[0-9]/.test(h) ? 'angka ' : 'huruf ') + h });
      }
      document.fonts && document.fonts.load('100px "Lilita One"').then(main, main) || main();
    }
  };

  // ---------- Jam Pak RT ----------
  function jamSvg(j, m) {
    let angka = ''; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; angka += `<text x="${100 + Math.sin(a) * 68}" y="${100 - Math.cos(a) * 68 + 8}" text-anchor="middle" font-family="Lilita One,Arial Black" font-size="20" fill="#3B2F2F">${i}</text>`; }
    const aj = ((j % 12) + (m || 0) / 60) / 12 * Math.PI * 2, am = (m || 0) / 60 * Math.PI * 2;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><circle cx="100" cy="100" r="92" fill="#fff" stroke="#F08C3C" stroke-width="10"/>${angka}
      <line x1="100" y1="100" x2="${100 + Math.sin(aj) * 42}" y2="${100 - Math.cos(aj) * 42}" stroke="#3B2F2F" stroke-width="9" stroke-linecap="round"/>
      <line x1="100" y1="100" x2="${100 + Math.sin(am) * 62}" y2="${100 - Math.cos(am) * 62}" stroke="#3B82F6" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="100" r="7" fill="#3B2F2F"/></svg>`);
  }
  TM.mesin.jam = {
    nama: 'Jam Pak RT', ikon: '⏰', ket: 'Kenali waktu dan jam',
    mulai(api) {
      const keg = opsi(api).kegiatan || [];
      const WAKTU = [{ id: 'pagi', nama: '🌅 Pagi' }, { id: 'siang', nama: '☀️ Siang' }, { id: 'sore', nama: '🌇 Sore' }, { id: 'malam', nama: '🌙 Malam' }];
      if (api.mudah) {
        const urut = TM.ambil(keg, Math.min(6, keg.length));
        TM.kuis(api, { jumlah: urut.length, buat: i => {
          const k = urut[i];
          const tampil = el('div', { class: 'kartu-resep' }, [TM.img(gbr(k.img), { gaya: 'width:110px;height:110px;object-fit:contain' }), el('b', { gaya: 'font-size:24px', teks: k.nama })]);
          return { soal: 'Kapan kita ' + k.nama.toLowerCase() + '?', kata: 'Kapan kita ' + k.nama.toLowerCase() + '?', tampil, benar: WAKTU.find(w => w.id === k.waktu), opsi: WAKTU, teks: w => w.nama };
        } });
      } else {
        TM.kuis(api, { jumlah: 6, buat: () => {
          const j = TM.antara(1, 12), m = TM.satu([0, 0, 30]);
          const lbl = (a, b) => 'Jam ' + a + (b ? ' lewat 30' : '');
          const benar = { t: lbl(j, m) }, pil = [benar];
          while (pil.length < 3) { const a = TM.antara(1, 12), b = TM.satu([0, 30]); if (!pil.some(x => x.t === lbl(a, b))) pil.push({ t: lbl(a, b) }); }
          const k = keg.find(x => x.jam === j);
          return { soal: 'Jam berapa ini?', kata: 'Jam berapa ini?', tampil: el('div', { class: 'besar' }, [TM.img(jamSvg(j, m))]), benar, opsi: TM.acak(pil), teks: x => x.t,
            saatBenar: () => TM.ucap(benar.t + (k ? '. Waktunya ' + k.nama.toLowerCase() + '!' : '')) };
        } });
      }
    }
  };

  // ---------- Berpakaian ----------
  TM.mesin.berpakaian = {
    nama: 'Berpakaian', ikon: '👕', ket: 'Pilih pakaian yang cocok',
    mulai(api) {
      const situasi = opsi(api).situasi || [];
      const kolam = api.tema.item.filter(i => i.img);
      const urut = TM.ambil(situasi, Math.min(api.mudah ? 5 : 6, situasi.length));
      TM.kuis(api, { jumlah: urut.length, buat: i => {
        const s = urut[i], benarId = TM.satu(s.benar), benar = kolam.find(k => k.img === benarId) || { img: benarId, nama: benarId };
        const salah = TM.ambil(kolam.filter(k => !s.benar.includes(k.img)), api.mudah ? 2 : 3);
        const tampil = el('div', { class: 'kartu-resep' }, [el('div', { class: 'baris-pola' }, (s.adegan || []).map(a => TM.img(gbr(a)))), el('b', { gaya: 'font-size:22px', teks: s.nama })]);
        return { soal: 'Pakai apa, ya?', kata: s.nama + '. Pakai apa, ya?', tampil, benar, opsi: TM.acak([benar].concat(salah)),
          saatBenar: () => TM.ucap(benar.nama + '. ' + (s.alasan || 'Cocok sekali!'), benar) };
      } });
    }
  };
})(window.TM);
