/* Taman Main · permainan gerak: Layangan Angka, Tangkap!, Letus Balon */
(function (TM) {
  'use strict';
  const el = TM.el;
  TM.mesin = TM.mesin || {};
  const bintangDari = s => s <= 1 ? 3 : s <= 4 ? 2 : 1;

  // kanvas + putaran animasi yang otomatis dibersihkan
  function arena(api, cfg) {
    const p = TM.kosongkan(api.panggung);
    p.style.padding = '0';
    const kv = el('canvas', { class: 'kanvas' });
    const info = el('div', { class: 'info-arkade' }, el('div', { class: 'soal', teks: cfg.soal || '' }));
    p.appendChild(kv); p.appendChild(info);
    const x = kv.getContext('2d');
    let W = 0, H = 0, dpr = 1, jalan = true, akhir = performance.now(), id = 0;
    function ukur() {
      const r = p.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height; kv.width = W * dpr; kv.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    ukur(); window.addEventListener('resize', ukur);
    const a = { kv, x, get W() { return W; }, get H() { return H; }, info,
      soal: t => { info.firstChild.textContent = t; },
      henti: () => { jalan = false; } };
    function langkah(t) {
      if (!jalan) return;
      const dt = Math.min(.05, (t - akhir) / 1000); akhir = t;
      x.clearRect(0, 0, W, H); cfg.gerak(dt, a); cfg.gambar(x, a);
      id = requestAnimationFrame(langkah);
    }
    id = requestAnimationFrame(langkah);
    api.bersih(() => { jalan = false; cancelAnimationFrame(id); window.removeEventListener('resize', ukur); });
    return a;
  }
  const cacheImg = {};
  function gb(src) { if (!cacheImg[src]) { const i = new Image(); i.src = src; cacheImg[src] = i; } return cacheImg[src]; }
  function lingkaranTeks(x, cx, cy, r, isi, warna) {
    x.fillStyle = warna; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
    x.lineWidth = 4; x.strokeStyle = '#fff'; x.stroke();
    x.fillStyle = '#fff'; x.font = `${Math.round(r * 1.15)}px "Lilita One", Arial Black, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(isi, cx, cy + r * .06);
  }
  function awan(x, W, H, geser) {
    x.fillStyle = 'rgba(255,255,255,.75)';
    for (let k = 0; k < 4; k++) {
      const cx = ((k * 260 - geser * (0.3 + k * .05)) % (W + 300) + W + 300) % (W + 300) - 150, cy = 60 + k * (H * .18);
      x.beginPath(); x.arc(cx, cy, 26, 0, 7); x.arc(cx + 28, cy - 12, 30, 0, 7); x.arc(cx + 58, cy, 24, 0, 7); x.fill();
    }
  }
  const WARNA_BALON = ['#EF4444', '#F97316', '#FACC15', '#22C55E', '#3B82F6', '#A855F7', '#EC4899', '#14B8A6'];

  // sasaran untuk Tangkap & Balon: satu benda (Mudah) atau satu kategori (Sedang)
  function pilihSasaran(api) {
    const tema = api.tema, benda = tema.item.filter(x => x.img || x.gen);
    const defs = (tema.kelompok || []).filter(k => k.kategori && k.kategori.length >= 2);
    if (!api.mudah && defs.length) {
      const d = TM.satu(defs), k = TM.satu(d.kategori.filter(k => benda.some(b => b.kel && b.kel[d.id] === k.id)));
      return { teks: (d.pola || 'Tangkap {k}!').replace('{k}', k.nama.toLowerCase()), cocok: b => b.kel && b.kel[d.id] === k.id, kolam: benda.filter(b => b.kel && b.kel[d.id]) };
    }
    const t = TM.satu(benda);
    return { teks: 'Tangkap ' + t.nama + '!', cocok: b => b.nama === t.nama, kolam: benda, item: t };
  }

  // ---------- Layangan Angka ----------
  TM.mesin.layangan = {
    nama: 'Layangan Angka', ikon: '🪁', ket: 'Terbangkan layangan ke angka berurutan',
    mulai(api) {
      const maks = api.mudah ? 5 : 10, kecepatan = api.mudah ? 85 : 120, jarak = api.mudah ? 300 : 260;
      let target = 1, salah = 0, geser = 0, ky = 0, vy = 0, kolom = [], jedaSalah = 0, selesai = false;
      const lay = gb(TM.gambarEmoji('layangan'));
      api.progres(0, maks);
      const a = arena(api, {
        soal: 'Ke angka 1!',
        gerak(dt, a) {
          if (!ky) ky = a.H * .45;
          geser += kecepatan * dt;
          vy += 420 * dt; vy = Math.min(vy, 240); ky += vy * dt;
          if (ky < 40) { ky = 40; vy = 0; } if (ky > a.H - 40) { ky = a.H - 40; vy = -60; }
          jedaSalah = Math.max(0, jedaSalah - dt);
          const terakhir = kolom.length ? kolom[kolom.length - 1].x : a.W * .6;
          if (terakhir < a.W + 40) {
            const jml = api.mudah ? 2 : 3, ys = TM.acak([.22, .5, .78]).slice(0, jml);
            const angka = new Set([target]);
            while (angka.size < jml) { const v = TM.antara(1, maks); if (v !== target) angka.add(v); }
            const nilai = TM.acak([...angka]);
            kolom.push({ x: terakhir + jarak, b: ys.map((y, k) => ({ y: y * a.H, v: nilai[k], ada: true })) });
          }
          kolom.forEach(c => { c.x -= kecepatan * dt; });
          kolom = kolom.filter(c => c.x > -60);
          const kx = a.W * .28, r = Math.min(34, a.W * .07);
          kolom.forEach(c => c.b.forEach(b => {
            if (!b.ada || selesai) return;
            if (Math.hypot(c.x - kx, b.y - ky) < r + 30) {
              if (b.v === target) {
                b.ada = false; TM.bunyi('pop'); TM.ucap(String(target)); api.progres(target, maks); target++;
                kolom.forEach(c2 => { if (c2.x > c.x) c2.b.forEach(b2 => { if (b2.v < target) b2.v = target; }); });
                if (target > maks) { selesai = true; a.soal('Hore!'); setTimeout(() => api.selesai(bintangDari(salah)), 700); }
                else a.soal('Ke angka ' + target + '!');
              } else if (!jedaSalah) { salah++; jedaSalah = .8; vy = -160; TM.semangati(); }
            }
          }));
        },
        gambar(x, a) {
          const g = x.createLinearGradient(0, 0, 0, a.H); g.addColorStop(0, '#9BD7F5'); g.addColorStop(1, '#E6F7FF');
          x.fillStyle = g; x.fillRect(0, 0, a.W, a.H); awan(x, a.W, a.H, geser);
          x.fillStyle = '#7CC36B'; x.fillRect(0, a.H - 14, a.W, 14);
          kolom.forEach(c => c.b.forEach(b => { if (b.ada) lingkaranTeks(x, c.x, b.y, 30, String(b.v), WARNA_BALON[(b.v - 1) % 8]); }));
          const kx = a.W * .28, s = Math.min(76, a.W * .16);
          x.strokeStyle = 'rgba(80,60,40,.5)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(kx, ky + s * .3); x.quadraticCurveTo(kx - 40, a.H * .8, kx - 80, a.H); x.stroke();
          x.save(); x.translate(kx, ky); x.rotate(Math.max(-.4, Math.min(.4, vy / 600)));
          if (jedaSalah) x.globalAlpha = .5 + .5 * Math.sin(jedaSalah * 30);
          if (lay.complete && lay.naturalWidth) x.drawImage(lay, -s / 2, -s / 2, s, s); else lingkaranTeks(x, 0, 0, 24, '★', '#F97316');
          x.restore();
        }
      });
      const naik = e => { e.preventDefault(); vy = -230; TM.bunyi('naik'); };
      a.kv.addEventListener('pointerdown', naik);
      TM.pakrt('Ketuk layar supaya layangan naik. Terbang ke angka 1, lalu 2, lalu 3!', { pose: 'tunjuk', lama: 5000 });
    }
  };

  // ---------- Tangkap! ----------
  TM.mesin.tangkap = {
    nama: 'Tangkap!', ikon: '🧺', ket: 'Geser keranjang, tangkap yang benar',
    mulai(api) {
      const s = pilihSasaran(api), goal = api.mudah ? 8 : 12, jeda = api.mudah ? 1.15 : .85, laju = api.mudah ? 110 : 150;
      let jatuh = [], waktu = 0, dapat = 0, salah = 0, kx = 0, selesai = false;
      const ker = gb(TM.gambarEmoji('keranjang'));
      const benarSet = s.kolam.filter(s.cocok), salahSet = s.kolam.filter(b => !s.cocok(b));
      api.progres(0, goal);
      const a = arena(api, {
        soal: s.teks,
        gerak(dt, a) {
          if (!kx) kx = a.W / 2;
          waktu += dt;
          if (waktu > jeda && !selesai) {
            waktu = 0;
            const benar = !salahSet.length || Math.random() < .45;
            const it = TM.satu(benar ? benarSet : salahSet);
            jatuh.push({ it, x: 40 + Math.random() * (a.W - 80), y: -40, r: (Math.random() - .5) * 2, img: gb(TM.gambar(it)) });
          }
          const ky = a.H - 70, lebar = Math.min(130, a.W * .3);
          jatuh.forEach(j => {
            j.y += laju * dt; j.r += dt;
            if (!j.habis && j.y > ky - 30 && j.y < ky + 20 && Math.abs(j.x - kx) < lebar / 2) {
              j.habis = true;
              if (s.cocok(j.it)) { dapat++; api.progres(dapat, goal); TM.bunyi('benar'); TM.ucap(j.it.nama, j.it);
                if (dapat >= goal && !selesai) { selesai = true; setTimeout(() => api.selesai(bintangDari(salah)), 600); } }
              else { salah++; TM.semangati(); }
            }
          });
          jatuh = jatuh.filter(j => !j.habis && j.y < a.H + 50);
        },
        gambar(x, a) {
          const g = x.createLinearGradient(0, 0, 0, a.H); g.addColorStop(0, 'rgba(255,255,255,.25)'); g.addColorStop(1, 'rgba(255,255,255,.05)');
          x.fillStyle = g; x.fillRect(0, 0, a.W, a.H);
          jatuh.forEach(j => { x.save(); x.translate(j.x, j.y); x.rotate(Math.sin(j.r) * .3); if (j.img.complete) x.drawImage(j.img, -32, -32, 64, 64); x.restore(); });
          const ky = a.H - 70, lebar = Math.min(130, a.W * .3);
          if (ker.complete && ker.naturalWidth) x.drawImage(ker, kx - lebar / 2, ky - lebar * .45, lebar, lebar);
          else { x.fillStyle = '#C98F4A'; x.fillRect(kx - lebar / 2, ky - 20, lebar, 50); }
        }
      });
      const gerak = e => { const r = a.kv.getBoundingClientRect(); kx = Math.max(40, Math.min(a.W - 40, e.clientX - r.left)); };
      a.kv.addEventListener('pointerdown', e => { a.kv.setPointerCapture(e.pointerId); gerak(e); });
      a.kv.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') gerak(e); });
      TM.pakrt(s.teks + ' Geser keranjangnya.', { pose: 'tunjuk', item: s.item });
    }
  };

  // ---------- Letus Balon ----------
  TM.mesin.balon = {
    nama: 'Letus Balon', ikon: '🎈', ket: 'Letuskan balon yang benar',
    mulai(api) {
      const urut = api.tema.opsi && api.tema.opsi.balon === 'urut';
      const maks = api.mudah ? 5 : 10;
      const s = urut ? null : pilihSasaran(api);
      const goal = urut ? maks : (api.mudah ? 6 : 10);
      let balon = [], waktu = 0, dapat = 0, target = 1, salah = 0, selesai = false;
      const benarSet = s ? s.kolam.filter(s.cocok) : [], salahSet = s ? s.kolam.filter(b => !s.cocok(b)) : [];
      const teks = urut ? 'Letuskan angka 1 dulu!' : s.teks.replace('Tangkap', 'Letuskan');
      api.progres(0, goal);
      const a = arena(api, {
        soal: teks,
        gerak(dt, a) {
          waktu += dt;
          if (waktu > (api.mudah ? 1.1 : .8) && !selesai && balon.length < 7) {
            waktu = 0; let isi;
            if (urut) { const ada = balon.some(b => b.v === target); const v = (!ada || Math.random() < .3) ? target : TM.antara(1, maks); isi = { v }; }
            else { const benar = !salahSet.length || Math.random() < .45; isi = { it: TM.satu(benar ? benarSet : salahSet) }; }
            balon.push(Object.assign(isi, { x: 50 + Math.random() * (a.W - 100), y: a.H + 60, w: TM.satu(WARNA_BALON), f: Math.random() * 6, laju: (api.mudah ? 55 : 75) + Math.random() * 25 }));
          }
          balon.forEach(b => { b.y -= b.laju * dt; b.f += dt; if (b.goyang) b.goyang = Math.max(0, b.goyang - dt); });
          balon = balon.filter(b => !b.pecah && b.y > -90);
        },
        gambar(x, a) {
          balon.forEach(b => {
            const bx = b.x + Math.sin(b.f * 1.5) * 8 + (b.goyang ? Math.sin(b.goyang * 40) * 6 : 0);
            x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(bx, b.y + 46); x.quadraticCurveTo(bx - 8, b.y + 70, bx, b.y + 95); x.stroke();
            x.fillStyle = b.w; x.beginPath(); x.ellipse(bx, b.y, 40, 48, 0, 0, 7); x.fill();
            x.beginPath(); x.moveTo(bx - 6, b.y + 50); x.lineTo(bx + 6, b.y + 50); x.lineTo(bx, b.y + 42); x.fill();
            x.fillStyle = 'rgba(255,255,255,.4)'; x.beginPath(); x.ellipse(bx - 14, b.y - 18, 8, 13, -.5, 0, 7); x.fill();
            if (urut) { x.fillStyle = '#fff'; x.font = '40px "Lilita One", Arial Black'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(b.v), bx, b.y + 2); }
            else { if (!b.img) b.img = gb(TM.gambar(b.it)); x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(bx, b.y, 30, 0, 7); x.fill(); if (b.img.complete) x.drawImage(b.img, bx - 25, b.y - 25, 50, 50); }
          });
        }
      });
      a.kv.addEventListener('pointerdown', e => {
        if (selesai) return;
        const r = a.kv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
        const b = balon.slice().reverse().find(b => Math.hypot(b.x - px, b.y - py) < 50); if (!b) return;
        const benar = urut ? b.v === target : s.cocok(b.it);
        if (benar) {
          b.pecah = true; dapat++; TM.bunyi('pop'); api.progres(dapat, goal);
          if (urut) { TM.ucap(String(target)); target++; a.soal(target <= maks ? 'Sekarang angka ' + target + '!' : 'Hore!'); } else TM.ucap(b.it.nama, b.it);
          if (dapat >= goal) { selesai = true; setTimeout(() => api.selesai(bintangDari(salah)), 600); }
        } else { salah++; b.goyang = .4; TM.semangati(); }
      });
      TM.pakrt(teks, { pose: 'tunjuk', item: s && s.item });
    }
  };
})(window.TM);
