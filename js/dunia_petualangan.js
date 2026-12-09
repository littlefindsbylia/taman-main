/* Taman Main · Gerbang 2 Taman Petualangan: Labirin, Cari Pak RT, Kolam Pancing, Gelembung & Kembang Api, Pola & Urutan, Susun Kata, Musik Kos, Tempel Stiker */
(function (TM) {
  'use strict';
  const el = TM.el;
  TM.mesin = TM.mesin || {};
  const opsi = api => api.tema.opsi || {};
  const bintangDari = s => s <= 1 ? 3 : s <= 4 ? 2 : 1;
  const gbr = id => id.includes('/') ? id : TM.gambarEmoji(id);
  const cacheImg = {};
  function gb(src) { if (!cacheImg[src]) { const i = new Image(); i.src = src; cacheImg[src] = i; } return cacheImg[src]; }
  function kanvas(api) {
    const p = TM.kosongkan(api.panggung); p.style.padding = '0';
    const kv = el('canvas', { class: 'kanvas' }); p.appendChild(kv);
    const x = kv.getContext('2d'); let W = 0, H = 0;
    const ukur = () => { const r = p.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; kv.width = W * d; kv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); };
    ukur(); addEventListener('resize', ukur); api.bersih(() => removeEventListener('resize', ukur));
    let jalan = true, akhir = performance.now(), id = 0;
    const o = { kv, x, p, get W() { return W; }, get H() { return H; } };
    o.putar = (f) => { const l = t => { if (!jalan) return; const dt = Math.min(.05, (t - akhir) / 1000); akhir = t; f(dt); id = requestAnimationFrame(l); }; id = requestAnimationFrame(l); };
    api.bersih(() => { jalan = false; cancelAnimationFrame(id); });
    o.titik = e => { const r = kv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    return o;
  }

  // ---------- Labirin Pak RT ----------
  function buatLabirin(n) {
    const sel = []; for (let i = 0; i < n * n; i++) sel.push({ u: 1, t: 1, s: 1, b: 1, v: 0 });
    const tumpuk = [0]; sel[0].v = 1;
    while (tumpuk.length) {
      const c = tumpuk[tumpuk.length - 1], r = Math.floor(c / n), k = c % n;
      const tetangga = [[r - 1, k, 'u', 's'], [r + 1, k, 's', 'u'], [r, k - 1, 'b', 't'], [r, k + 1, 't', 'b']]
        .filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n && !sel[a * n + b].v);
      if (!tetangga.length) { tumpuk.pop(); continue; }
      const [a, b, d1, d2] = TM.satu(tetangga), j = a * n + b;
      sel[c][d1] = 0; sel[j][d2] = 0; sel[j].v = 1; tumpuk.push(j);
    }
    return sel;
  }
  TM.mesin.labirin = {
    nama: 'Labirin Pak RT', ikon: '🌀', ket: 'Tuntun Pak RT ke ikannya',
    mulai(api) {
      const o = opsi(api), ronde = o.ronde || 3; let r = 0, langkah = 0;
      const tujuan = o.tujuan || 'ikan';
      function main() {
        if (r >= ronde) return api.selesai(3);
        api.progres(r + 1, ronde);
        const n = (api.mudah ? 4 : 6) + r, sel = buatLabirin(n); let pos = 0;
        const p = TM.kosongkan(api.panggung); api.soal('Bantu Pak RT ke ' + (o.namaTujuan || 'ikan') + '!');
        const papan = el('div', { class: 'labirin', gaya: `grid-template-columns:repeat(${n},1fr)` });
        const kotak = sel.map((c, i) => {
          const d = el('div', { class: 'sel-lab', gaya: `border-top-width:${c.u ? 4 : 0}px;border-right-width:${c.t ? 4 : 0}px;border-bottom-width:${c.s ? 4 : 0}px;border-left-width:${c.b ? 4 : 0}px` });
          if (i === n * n - 1) d.appendChild(TM.img(gbr(tujuan), { class: 'tujuan' }));
          papan.appendChild(d); return d;
        });
        const tokoh = TM.img(TM.pakrtGambar, { class: 'tokoh-lab' });
        const jejak = new Set([0]);
        const taruh = () => { kotak[pos].appendChild(tokoh); jejak.forEach(j => kotak[j].classList.add('dilewati')); };
        taruh();
        function coba(ke) {
          const rr = Math.floor(pos / n), kk = pos % n, r2 = Math.floor(ke / n), k2 = ke % n, c = sel[pos];
          let boleh = false;
          if (r2 === rr - 1 && k2 === kk) boleh = !c.u; else if (r2 === rr + 1 && k2 === kk) boleh = !c.s;
          else if (k2 === kk - 1 && r2 === rr) boleh = !c.b; else if (k2 === kk + 1 && r2 === rr) boleh = !c.t;
          if (!boleh) return false;
          pos = ke; jejak.add(ke); langkah++; TM.bunyi('klik'); taruh();
          if (pos === n * n - 1) { TM.puji(); r++; setTimeout(main, 1300); }
          return true;
        }
        const selDari = e => { const t = document.elementFromPoint(e.clientX, e.clientY); const s = t && t.closest('.sel-lab'); return s ? kotak.indexOf(s) : -1; };
        let tekan = false;
        papan.addEventListener('pointerdown', e => { tekan = true; papan.setPointerCapture(e.pointerId); const i = selDari(e); if (i >= 0) coba(i); });
        papan.addEventListener('pointermove', e => { if (!tekan) return; const i = selDari(e); if (i >= 0 && i !== pos) coba(i); });
        papan.addEventListener('pointerup', () => { tekan = false; });
        const arah = el('div', { class: 'arah' }, [['⬆️', -n], ['⬅️', -1], ['➡️', 1], ['⬇️', n]].map(([t, d]) => el('button', { class: 'bulat', teks: t, onclick: () => { const ke = pos + d; if (ke >= 0 && ke < n * n && (Math.abs(d) === n || Math.floor(ke / n) === Math.floor(pos / n))) coba(ke); } })));
        p.appendChild(papan); p.appendChild(arah);
        if (r === 0) TM.pakrt('Geser jarimu di jalan, atau pakai tombol panah.', { pose: 'tunjuk' });
      }
      main();
    }
  };

  // ---------- Cari Pak RT ----------
  TM.mesin.cari = {
    nama: 'Cari Pak RT', ikon: '🔍', ket: 'Pak RT bersembunyi. Temukan dia!',
    mulai(api) {
      const o = opsi(api), objek = o.objek || ['pohon', 'rumah', 'tanaman', 'bunga', 'mobil', 'sepeda', 'kotak', 'bola', 'payung', 'tenda'];
      const ronde = api.mudah ? 4 : 6; let r = 0, salah = 0, petunjuk = 0;
      function main() {
        if (r >= ronde) return api.selesai(bintangDari(salah));
        api.progres(r + 1, ronde);
        const p = TM.kosongkan(api.panggung); api.soal('Di mana Pak RT?');
        const latar = o.latar && o.latar.length ? TM.satu(o.latar) : null;
        const papan = el('div', { class: 'papan-cari', gaya: latar ? `background-image:url(${latar});background-size:cover` : '' });
        const jml = (api.mudah ? 14 : 22) + r * 3;
        const tx = 8 + Math.random() * 80, ty = 10 + Math.random() * 76;
        const rt = TM.img(o.tokoh || 'aset/warga/pak_rt.webp', { class: 'rt-sembunyi', gaya: `left:${tx}%;top:${ty}%;width:${api.mudah ? 15 : 11}%` });
        for (let i = 0; i < jml; i++) {
          const ukuran = 12 + Math.random() * 12, x = Math.random() * 90, y = Math.random() * 88;
          const im = TM.img(gbr(TM.satu(objek)), { class: 'objek-cari', gaya: `left:${x}%;top:${y}%;width:${ukuran}%;transform:rotate(${(Math.random() - .5) * 30}deg);z-index:${Math.random() < .5 ? 1 : 3}` });
          im.addEventListener('click', () => { im.animate([{ transform: im.style.transform + ' scale(1)' }, { transform: im.style.transform + ' scale(1.15)' }, { transform: im.style.transform }], 250); });
          papan.appendChild(im);
        }
        // penutup sebagian di depan Pak RT supaya hanya "mengintip"
        papan.appendChild(TM.img(gbr(TM.satu(objek)), { class: 'objek-cari', gaya: `left:${tx + 4}%;top:${ty + 3}%;width:${api.mudah ? 13 : 15}%;z-index:3;pointer-events:none` }));
        rt.addEventListener('click', e => {
          e.stopPropagation(); clearTimeout(tm);
          rt.classList.add('ketemu'); TM.puji(); TM.ucap('Ketemu!'); r++; setTimeout(main, 1500);
        });
        papan.addEventListener('click', e => { if (e.target === papan || e.target.classList.contains('objek-cari')) { salah++; } });
        papan.appendChild(rt); p.appendChild(papan);
        const tm = setTimeout(() => { petunjuk++; rt.classList.add('petunjuk'); TM.pakrt('Mrrp! Coba lihat yang ini…', { pose: 'tunjuk' }); }, 15000);
        api.bersih(() => clearTimeout(tm));
        if (r === 0) TM.pakrt('Aku bersembunyi! Ketuk aku kalau ketemu.', { pose: 'sapa' });
      }
      main();
    }
  };

  // ---------- Kolam Pancing ----------
  TM.mesin.pancing = {
    nama: 'Kolam Pancing', ikon: '🎣', ket: 'Pancing ikan warna-warni',
    mulai(api) {
      const daftar = api.tema.item.filter(i => i.img);
      const target = api.mudah ? 8 : 12; let dapat = 0, koleksi = {}, ikan = [], kail = null, selesai = false, t = 0;
      const k = kanvas(api);
      const info = el('div', { class: 'info-arkade' }, el('div', { class: 'soal', teks: 'Ketuk ikan untuk memancing!' }));
      const rak = el('div', { class: 'rak-koleksi' }); k.p.appendChild(info); k.p.appendChild(rak);
      const segarKoleksi = () => { TM.kosongkan(rak); Object.keys(koleksi).forEach(id => { const it = daftar.find(d => d.id === id); rak.appendChild(el('span', {}, [TM.img(gbr(it.img)), '×' + koleksi[id]])); }); };
      api.progres(0, target);
      function tambahIkan() {
        const langka = daftar.filter(d => d.langka), biasa = daftar.filter(d => !d.langka);
        const it = (langka.length && Math.random() < .08) ? TM.satu(langka) : TM.satu(biasa);
        const kiri = Math.random() < .5;
        ikan.push({ it, x: kiri ? -60 : k.W + 60, y: k.H * (.42 + Math.random() * .48), v: (kiri ? 1 : -1) * (35 + Math.random() * 45) * (api.mudah ? .8 : 1), f: Math.random() * 6, img: gb(gbr(it.img)) });
      }
      for (let i = 0; i < 6; i++) { tambahIkan(); ikan[i].x = Math.random() * k.W; }
      k.kv.addEventListener('pointerdown', e => {
        if (kail || selesai) return;
        const [px, py] = k.titik(e);
        const s = ikan.find(f => Math.hypot(f.x - px, f.y - py) < 42);
        kail = { x: px, y: 0, ke: py, ikan: s, naik: false }; TM.bunyi('balik');
      });
      k.putar(dt => {
        t += dt; const x = k.x, W = k.W, H = k.H;
        const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#BDE8F5'); g.addColorStop(.32, '#BDE8F5'); g.addColorStop(.33, '#4FB3D9'); g.addColorStop(1, '#1F6E9C');
        x.fillStyle = g; x.fillRect(0, 0, W, H);
        x.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse((i * 157 + t * 20) % (W + 100) - 50, H * .33 + 4, 40, 4, 0, 0, 7); x.fill(); }
        x.fillStyle = '#7CC36B'; x.fillRect(0, H * .3, W * .18, 8); x.fillRect(W * .82, H * .3, W * .18, 8);
        ikan.forEach(f => {
          if (!(kail && kail.ikan === f && kail.naik)) { f.x += f.v * dt; f.f += dt * 3; }
          const yy = f.y + Math.sin(f.f) * 6;
          x.save(); x.translate(f.x, yy); if (f.v < 0) x.scale(-1, 1);
          if (f.it.langka) { x.shadowColor = '#FFD678'; x.shadowBlur = 20; }
          if (f.img.complete) x.drawImage(f.img, -32, -32, 64, 64); x.restore();
        });
        ikan = ikan.filter(f => f.x > -90 && f.x < W + 90);
        if (ikan.length < 7 && Math.random() < dt * 1.2) tambahIkan();
        if (kail) {
          const kecep = 420 * dt;
          if (!kail.naik) { kail.y += kecep; if (kail.y >= kail.ke) { kail.naik = true; if (kail.ikan && Math.hypot(kail.ikan.x - kail.x, kail.ikan.y - kail.y) < 70) { kail.dapat = kail.ikan; } else kail.ikan = null; } }
          else { kail.y -= kecep; if (kail.dapat) { kail.dapat.x = kail.x; kail.dapat.y = kail.y + 26; } if (kail.y <= 0) {
            if (kail.dapat) {
              const it = kail.dapat.it; ikan = ikan.filter(f => f !== kail.dapat); koleksi[it.id] = (koleksi[it.id] || 0) + 1; dapat++; api.progres(dapat, target); segarKoleksi();
              TM.bunyi(it.langka ? 'menang' : 'benar'); TM.ucap(it.langka ? 'Wah, ' + it.nama + ' langka!' : it.nama, it);
              if (dapat >= target && !selesai) { selesai = true; setTimeout(() => api.selesai(3), 900); }
            }
            kail = null; } }
          if (kail) { x.strokeStyle = 'rgba(60,40,20,.7)'; x.lineWidth = 2; x.beginPath(); x.moveTo(kail.x, 0); x.lineTo(kail.x, kail.y); x.stroke();
            x.strokeStyle = '#555'; x.lineWidth = 3; x.beginPath(); x.arc(kail.x - 6, kail.y, 7, 0, Math.PI); x.stroke(); }
        }
      });
      TM.pakrt('Ketuk ikan yang berenang. Kailnya akan turun!', { pose: 'tunjuk' });
    }
  };

  // ---------- Gelembung & Kembang Api ----------
  TM.mesin.gelembung = {
    nama: 'Gelembung & Kembang Api', ikon: '🫧', ket: 'Pecahkan gelembung, nyalakan kembang api',
    mulai(api) {
      const k = kanvas(api); let gel = [], part = [], pecah = 0, selesai = false, malam = false;
      const target = 30;
      const tombol = el('button', { class: 'btn-dua tombol-mode', teks: '🌙 Kembang api', onclick: () => { malam = !malam; tombol.textContent = malam ? '☀️ Gelembung' : '🌙 Kembang api'; } });
      k.p.appendChild(tombol);
      api.progres(0, target);
      const WARNA = ['#EF4444', '#F97316', '#FACC15', '#22C55E', '#3B82F6', '#A855F7', '#EC4899'];
      function ledak(x0, y0, n, besar) {
        const w = TM.satu(WARNA);
        for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = (besar ? 120 : 60) + Math.random() * (besar ? 160 : 80); part.push({ x: x0, y: y0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, h: 1, w: besar ? TM.satu(WARNA) : w, r: besar ? 3 : 4 }); }
      }
      k.kv.addEventListener('pointerdown', e => {
        const [px, py] = k.titik(e);
        if (malam) { ledak(px, py, 60, true); TM.bunyi('pop'); TM.bunyi('menang'); return; }
        const b = gel.slice().reverse().find(b => Math.hypot(b.x - px, b.y - py) < b.r + 8);
        if (b) { b.pecah = true; ledak(b.x, b.y, 14); TM.bunyi('pop'); pecah++; api.progres(Math.min(pecah, target), target);
          if (pecah === target && !selesai) { selesai = true; setTimeout(() => api.selesai(3), 500); } }
      });
      k.putar(dt => {
        const x = k.x, W = k.W, H = k.H;
        const g = x.createLinearGradient(0, 0, 0, H);
        if (malam) { g.addColorStop(0, '#0B1A3A'); g.addColorStop(1, '#2C2A6B'); } else { g.addColorStop(0, '#C8F0FF'); g.addColorStop(1, '#FFF6E4'); }
        x.fillStyle = g; x.fillRect(0, 0, W, H);
        if (!malam && gel.length < 14 && Math.random() < dt * 3) gel.push({ x: 30 + Math.random() * (W - 60), y: H + 40, r: 22 + Math.random() * 26, v: 40 + Math.random() * 50, f: Math.random() * 6, w: TM.satu(WARNA) });
        if (malam && Math.random() < dt * .8) ledak(40 + Math.random() * (W - 80), 60 + Math.random() * H * .5, 40, true);
        gel.forEach(b => {
          b.y -= b.v * dt; b.f += dt;
          const bx = b.x + Math.sin(b.f * 2) * 10;
          const gr = x.createRadialGradient(bx - b.r * .3, b.y - b.r * .3, 2, bx, b.y, b.r);
          gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.7, b.w + '33'); gr.addColorStop(1, b.w + '88');
          x.fillStyle = gr; x.beginPath(); x.arc(bx, b.y, b.r, 0, 7); x.fill();
          x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 2; x.stroke();
          b.x = bx - Math.sin(b.f * 2) * 10;
        });
        gel = gel.filter(b => !b.pecah && b.y > -60);
        part.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 90 * dt; q.h -= dt * .8; x.globalAlpha = Math.max(0, q.h); x.fillStyle = q.w; x.beginPath(); x.arc(q.x, q.y, q.r, 0, 7); x.fill(); });
        x.globalAlpha = 1; part = part.filter(q => q.h > 0);
      });
      TM.pakrt('Ketuk gelembungnya! Mau kembang api? Tekan tombol bulan.', { pose: 'senang' });
    }
  };

  // ---------- Pola & Urutan ----------
  TM.mesin.pola = {
    nama: 'Pola & Urutan', ikon: '🔁', ket: 'Lanjutkan polanya',
    mulai(api) {
      const kolam = api.tema.item.filter(i => i.img || i.gen);
      const POLA = api.mudah ? ['AB', 'AAB', 'ABB'] : ['ABC', 'AABB', 'ABB', 'AAB', 'ABBC'];
      TM.kuis(api, { jumlah: api.mudah ? 5 : 8, buat: () => {
        const pola = TM.satu(POLA), huruf = [...new Set(pola)], benda = TM.ambil(kolam, huruf.length);
        const peta = {}; huruf.forEach((h, i) => peta[h] = benda[i]);
        const panjang = pola.length * 2 + 1, urut = [];
        for (let i = 0; i < panjang; i++) urut.push(peta[pola[i % pola.length]]);
        const jawab = urut.pop();
        const baris = el('div', { class: 'baris-pola' }, urut.map(b => TM.img(TM.gambar(b))).concat([el('div', { class: 'tanya', teks: '?' })]));
        const lain = kolam.filter(k => !benda.includes(k));
        const opsiB = TM.acak([jawab].concat(benda.filter(b => b !== jawab)).concat(TM.ambil(lain, 1)).slice(0, api.mudah ? 3 : 4));
        if (!opsiB.includes(jawab)) opsiB[0] = jawab;
        return { soal: 'Apa selanjutnya?', ucap: 'Apa yang selanjutnya?', tampil: baris, benar: jawab, opsi: TM.acak(opsiB),
          saatBenar: () => { const t = baris.querySelector('.tanya'); if (t) t.replaceWith(TM.img(TM.gambar(jawab))); return TM.ucap(jawab.nama, jawab); } };
      } });
    }
  };

  // ---------- Susun Kata ----------
  TM.mesin.susunkata = {
    nama: 'Susun Kata', ikon: '🔤', ket: 'Susun huruf jadi nama gambar',
    mulai(api) {
      const maks = api.mudah ? 4 : 6;
      const kolam = api.tema.item.filter(i => i.img && /^[a-z]+$/.test(i.nama) && i.nama.length <= maks && i.nama.length >= 3);
      const ronde = Math.min(api.mudah ? 5 : 6, kolam.length), urut = TM.ambil(kolam, ronde);
      let r = 0, salah = 0;
      function main() {
        if (r >= ronde) return api.selesai(bintangDari(salah));
        api.progres(r + 1, ronde);
        const it = urut[r], kata = it.nama.toUpperCase().split('');
        const p = TM.kosongkan(api.panggung); api.soal('Susun namanya!');
        p.appendChild(el('div', { class: 'besar', gaya: 'width:min(38vw,170px);height:min(38vw,170px)' }, TM.img(TM.gambar(it))));
        const slot = el('div', { class: 'slot-kata' }), isi = new Array(kata.length).fill(null);
        const ekstra = api.mudah ? [] : TM.ambil('ABDEGIKLMNOPRSTU'.split('').filter(h => !kata.includes(h)), 2);
        const ubin = TM.acak(kata.concat(ekstra)).map(h => ({ h, pakai: false }));
        const wadah = el('div', { class: 'ubin-wadah' });
        function gambar() {
          TM.kosongkan(slot); TM.kosongkan(wadah);
          isi.forEach((u, i) => slot.appendChild(el('button', { class: 'slot' + (u ? ' isi' : ''), teks: u ? u.h : '', onclick: () => { if (u) { u.pakai = false; isi[i] = null; TM.bunyi('klik'); gambar(); } } })));
          ubin.forEach(u => wadah.appendChild(el('button', { class: 'ubin' + (u.pakai ? ' pakai' : ''), teks: u.h, onclick: () => {
            if (u.pakai) return; const i = isi.indexOf(null); if (i < 0) return;
            u.pakai = true; isi[i] = u; TM.bunyi('klik'); gambar();
            if (!isi.includes(null)) periksa();
          } })));
        }
        function periksa() {
          const jawab = isi.map(u => u.h).join('');
          if (jawab === kata.join('')) { slot.classList.add('benar'); TM.puji(); TM.ucap(it.nama, it).then(() => { r++; setTimeout(main, 400); }); }
          else {
            salah++; TM.semangati(); slot.animate([{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], 350);
            setTimeout(() => { isi.forEach((u, i) => { if (u && u.h !== kata[i]) { u.pakai = false; isi[i] = null; } }); gambar(); }, 500);
          }
        }
        gambar(); p.appendChild(slot); p.appendChild(wadah);
        TM.pakrt('Ini apa, ya? Susun hurufnya!', { pose: 'tunjuk', kata: api.mudah ? it.nama : null, item: it });
      }
      main();
    }
  };

  // ---------- Musik Kos ----------
  const NADA = [['Do', 261.6, '#EF4444'], ['Re', 293.7, '#F97316'], ['Mi', 329.6, '#FACC15'], ['Fa', 349.2, '#22C55E'], ['Sol', 392, '#14B8A6'], ['La', 440, '#3B82F6'], ['Si', 493.9, '#8B5CF6'], ['Do', 523.3, '#EC4899']];
  let ctxMusik = null;
  function bunyiNada(f, jenis) {
    if (!TM.pengaturan.efek) return;
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ctxMusik = ctxMusik || new C(); if (ctxMusik.state === 'suspended') ctxMusik.resume();
    const c = ctxMusik, t = c.currentTime;
    if (jenis === 'drum') { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(40, t + .25); g.gain.setValueAtTime(.6, t); g.gain.exponentialRampToValueAtTime(.001, t + .3); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + .32); return; }
    if (jenis === 'tepuk') { const b = c.createBuffer(1, c.sampleRate * .15, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3); const s = c.createBufferSource(), g = c.createGain(); g.gain.value = .5; s.buffer = b; s.connect(g); g.connect(c.destination); s.start(t); return; }
    const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain();
    o.type = 'triangle'; o.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 2;
    const g2 = c.createGain(); g2.gain.value = .15;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.3, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + .7);
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(c.destination); o.start(t); o2.start(t); o.stop(t + .75); o2.stop(t + .75);
  }
  TM.mesin.musik = {
    nama: 'Musik Kos', ikon: '🎹', ket: 'Main piano dan drum, ikuti nada Pak RT',
    mulai(api) {
      const p = TM.kosongkan(api.panggung);
      let mode = 'ikuti', urutan = [], giliran = [], ronde = 0, kunci = false;
      const target = api.mudah ? 4 : 6;
      const judul = api.soal('Dengarkan, lalu ikuti!');
      const piano = el('div', { class: 'piano' }), tombolNada = [];
      NADA.forEach(([n, f, w], i) => {
        const b = el('button', { class: 'tuts', gaya: `background:${w}` }, el('span', { teks: n }));
        b.addEventListener('pointerdown', e => { e.preventDefault(); tekan(i); });
        tombolNada.push(b); piano.appendChild(b);
      });
      const drum = el('div', { class: 'baris-drum' }, [['drum', '🥁 Drum'], ['tepuk', '👏 Tepuk']].map(([j, n]) => el('button', { class: 'btn-dua', teks: n, onpointerdown: e => { e.preventDefault(); bunyiNada(0, j); } })));
      const ganti = el('button', { class: 'btn-utama', gaya: 'font-size:18px', teks: '🎵 Main bebas', onclick: () => {
        mode = mode === 'ikuti' ? 'bebas' : 'ikuti';
        ganti.textContent = mode === 'ikuti' ? '🎵 Main bebas' : '🐱 Ikuti Pak RT';
        if (mode === 'bebas') { judul.textContent = 'Main sesukamu!'; api.progres(''); } else { ronde = 0; mulaiRonde(); }
      } });
      p.appendChild(piano); p.appendChild(drum); p.appendChild(el('div', { gaya: 'margin-top:12px' }, ganti));
      function nyala(i) { const b = tombolNada[i]; b.classList.add('nyala'); setTimeout(() => b.classList.remove('nyala'), 260); }
      function tekan(i) {
        bunyiNada(NADA[i][1]); nyala(i);
        if (mode !== 'ikuti' || kunci) return;
        giliran.push(i);
        const k = giliran.length - 1;
        if (giliran[k] !== urutan[k]) { kunci = true; TM.semangati(); setTimeout(() => putarUrutan(), 1400); return; }
        if (giliran.length === urutan.length) {
          kunci = true; ronde++; api.progres(ronde, target); TM.puji();
          if (ronde >= target) setTimeout(() => api.selesai(3), 900); else setTimeout(mulaiRonde, 1300);
        }
      }
      async function putarUrutan() {
        kunci = true; giliran = []; judul.textContent = 'Dengarkan…';
        await TM.tunggu(500);
        for (const i of urutan) { if (mode !== 'ikuti') return; bunyiNada(NADA[i][1]); nyala(i); await TM.tunggu(api.mudah ? 650 : 520); }
        judul.textContent = 'Giliranmu!'; kunci = false;
      }
      function mulaiRonde() {
        api.progres(ronde, target);
        const pjg = (api.mudah ? 2 : 3) + Math.floor(ronde / 2), batas = api.mudah ? 5 : 8;
        urutan = []; for (let i = 0; i < pjg; i++) urutan.push(TM.antara(0, batas - 1));
        putarUrutan();
      }
      TM.pakrt('Pak RT main nada dulu. Ikuti, ya!', { pose: 'senang' }).then(mulaiRonde);
    }
  };

  // ---------- Tempel Stiker ----------
  TM.mesin.tempel = {
    nama: 'Tempel Stiker', ikon: '🖼️', ket: 'Tempel stiker dan buat ceritamu',
    mulai(api) {
      const o = opsi(api);
      const latar = o.latar || [{ nama: 'Taman', warna: ['#BDE8F5', '#8BD17C'], hiasan: ['matahari', 'pohon', 'awan'] }];
      const stiker = api.tema.item.filter(i => i.img);
      let li = 0, n = 0;
      const p = TM.kosongkan(api.panggung); p.style.justifyContent = 'flex-start';
      const papan = el('div', { class: 'papan-tempel' });
      const pilihL = el('div', { class: 'baris-latar' });
      function gambarLatar() {
        const L = latar[li];
        papan.style.background = `linear-gradient(180deg,${L.warna[0]} 0 58%,${L.warna[1]} 58% 100%)`;
        papan.querySelectorAll('.hiasan').forEach(h => h.remove());
        (L.hiasan || []).forEach((h, i) => papan.prepend(TM.img(gbr(h), { class: 'hiasan', gaya: `left:${8 + i * 32}%;top:${i === 0 ? 4 : 34 + (i % 2) * 8}%;width:${i === 0 ? 18 : 22}%` })));
        TM.kosongkan(pilihL); latar.forEach((L2, k) => pilihL.appendChild(el('button', { class: 'pil' + (k === li ? ' aktif-l' : ''), gaya: 'font-size:16px;padding:5px 12px', teks: L2.nama, onclick: () => { li = k; gambarLatar(); } })));
      }
      function tempel(it, x, y) {
        const s = TM.img(gbr(it.img), { class: 'tempelan', gaya: `left:${x}%;top:${y}%` });
        let geser = null, ketuk = 0;
        s.addEventListener('pointerdown', e => { e.preventDefault(); s.setPointerCapture(e.pointerId); const r = papan.getBoundingClientRect(); geser = { dx: e.clientX - s.offsetLeft - r.left, dy: e.clientY - s.offsetTop - r.top }; s.style.zIndex = ++n + 10;
          const kini = Date.now(); if (kini - ketuk < 350) { s.remove(); TM.bunyi('pop'); } ketuk = kini; });
        s.addEventListener('pointermove', e => { if (!geser) return; const r = papan.getBoundingClientRect(); s.style.left = ((e.clientX - r.left - geser.dx) / r.width * 100) + '%'; s.style.top = ((e.clientY - r.top - geser.dy) / r.height * 100) + '%'; });
        s.addEventListener('pointerup', () => { geser = null; });
        papan.appendChild(s); TM.bunyi('pop');
      }
      const baki = el('div', { class: 'baki' }, stiker.map(it => el('button', { onclick: () => { tempel(it, 35 + Math.random() * 20, 30 + Math.random() * 30); TM.ucap(it.nama, it); } }, TM.img(gbr(it.img)))));
      const alat = el('div', { class: 'baris', gaya: 'justify-content:center;margin-top:8px' }, [
        el('button', { class: 'btn-dua', teks: '🧹 Bersihkan', onclick: () => papan.querySelectorAll('.tempelan').forEach(x => x.remove()) }),
        el('button', { class: 'btn-dua', teks: '📷 Simpan', onclick: () => TM.gerbang(() => TM.fotoPapan(papan, 'stiker-pak-rt.png')) }),
        el('button', { class: 'btn-utama', teks: 'Selesai', onclick: () => api.selesai(3) })
      ]);
      gambarLatar();
      p.appendChild(pilihL); p.appendChild(papan); p.appendChild(baki); p.appendChild(alat);
      TM.pakrt('Ketuk stiker untuk menempel, geser untuk memindah. Ketuk dua kali untuk menghapus.', { pose: 'tunjuk' });
    }
  };

  // potret papan (latar gradien + gambar-gambar) jadi PNG untuk orang tua
  TM.fotoPapan = async function (papan, nama) {
    const r = papan.getBoundingClientRect(), s = 2, c = document.createElement('canvas');
    c.width = r.width * s; c.height = r.height * s; const x = c.getContext('2d'); x.scale(s, s);
    const bg = getComputedStyle(papan).backgroundImage, m = bg.match(/rgb[a]?\([^)]+\)|#[0-9a-f]{3,8}/gi);
    if (m && m.length >= 2) { const g = x.createLinearGradient(0, 0, 0, r.height); g.addColorStop(0, m[0]); g.addColorStop(.58, m[0]); g.addColorStop(.58, m[m.length - 1]); g.addColorStop(1, m[m.length - 1]); x.fillStyle = g; }
    else x.fillStyle = getComputedStyle(papan).backgroundColor || '#fff';
    x.fillRect(0, 0, r.width, r.height);
    const imgs = [...papan.querySelectorAll('img')].sort((a, b) => (+getComputedStyle(a).zIndex || 0) - (+getComputedStyle(b).zIndex || 0));
    for (const im of imgs) {
      const q = im.getBoundingClientRect(); x.save();
      const tr = getComputedStyle(im).transform;
      x.translate(q.left - r.left + q.width / 2, q.top - r.top + q.height / 2);
      if (tr && tr !== 'none') { const v = tr.match(/matrix\(([^)]+)\)/); if (v) { const [a, b] = v[1].split(',').map(Number); x.rotate(Math.atan2(b, a)); } }
      try { x.drawImage(im, -im.offsetWidth / 2, -im.offsetHeight / 2, im.offsetWidth, im.offsetHeight); } catch (e) {}
      x.restore();
    }
    x.font = '16px "Patrick Hand", sans-serif'; x.fillStyle = 'rgba(0,0,0,.45)'; x.fillText('Taman Main · @littlefindsbylia', 10, r.height - 10);
    c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nama; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); });
  };
})(window.TM);
