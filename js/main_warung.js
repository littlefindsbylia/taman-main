/* Taman Main · Warung Kecil: belanja dengan uang mainan */
(function (TM) {
  'use strict';
  const el = TM.el;
  TM.mesin = TM.mesin || {};

  TM.mesin.warung = {
    nama: 'Warung Kecil', ikon: '🏪', ket: 'Belanja dan bayar dengan uang mainan',
    mulai(api) {
      const barang = api.tema.item.filter(x => x.harga);
      const ronde = api.mudah ? 5 : 6;
      let r = 0, salah = 0;
      const pecahan = api.mudah ? [500, 1000, 2000, 5000] : [500, 1000, 2000, 5000, 10000];
      const urut = TM.acak(barang.filter(b => b.harga <= (api.mudah ? 5000 : 10000)));
      function lanjut() {
        if (r >= ronde) return api.selesai(salah <= 1 ? 3 : salah <= 4 ? 2 : 1);
        api.progres(r + 1, ronde);
        const b = urut[r % urut.length];
        (!api.mudah && r % 2 === 1) ? kembalian(b) : bayarPas(b);
      }
      function etalase(b, teks) {
        return el('div', { class: 'etalase' }, [TM.img(TM.gambar(b)), el('div', {}, [
          el('div', { class: 'judul', gaya: 'font-size:22px', teks: b.nama }), el('div', { class: 'harga', teks: TM.rupiah(b.harga) }), teks ? el('div', { teks }) : null])]);
      }
      function uang(n, klik) {
        const u = el('button', { class: 'uang', html: TM.uangSvg(n, n >= 2000 ? .8 : .85) });
        if (klik) u.addEventListener('click', klik); return u;
      }
      function bayarPas(b) {
        const p = TM.kosongkan(api.panggung);
        api.soal('Bayar ' + TM.rupiah(b.harga));
        p.appendChild(etalase(b));
        const nampan = el('div', { class: 'nampan' }), jumlah = el('div', { class: 'jumlah' });
        let isi = [];
        const segar = () => {
          TM.kosongkan(nampan);
          if (!isi.length) nampan.appendChild(el('span', { class: 'kecil', gaya: 'color:#fff;font-size:18px', teks: 'Ketuk uang untuk membayar' }));
          isi.forEach((n, k) => nampan.appendChild(uang(n, () => { isi.splice(k, 1); TM.bunyi('klik'); segar(); })));
          jumlah.textContent = 'Uangmu: ' + TM.rupiah(isi.reduce((a, c) => a + c, 0));
        };
        const dompet = el('div', { class: 'dompet' }, pecahan.map(n => uang(n, () => { if (isi.length < 12) { isi.push(n); TM.bunyi('koin'); segar(); } })));
        const tombol = el('button', { class: 'btn-utama', gaya: 'margin-top:12px', teks: 'Bayar', onclick: () => {
          const t = isi.reduce((a, c) => a + c, 0);
          if (t === b.harga) { tombol.disabled = true; TM.bunyi('benar'); r++; Promise.all([TM.tunggu(900), TM.pakrt('Uangnya pas! Terima kasih sudah belanja.', { pose: 'senang', lama: 1500 })]).then(lanjut); }
          else if (t < b.harga) { salah++; TM.bunyi('salah'); TM.pakrt('Uangnya masih kurang ' + TM.rupiah(b.harga - t) + '.', { pose: 'pikir', kata: 'kurang ' + (b.harga - t).toLocaleString('id-ID') + ' rupiah' }); }
          else { salah++; TM.bunyi('salah'); TM.pakrt('Kelebihan ' + TM.rupiah(t - b.harga) + '. Kurangi sedikit, ya.', { pose: 'pikir', kata: 'lebih ' + (t - b.harga).toLocaleString('id-ID') + ' rupiah' }); }
        } });
        segar();
        p.appendChild(jumlah); p.appendChild(nampan); p.appendChild(dompet); p.appendChild(tombol);
        TM.pakrt(b.nama + ' harganya ' + TM.rupiah(b.harga) + '. Ayo bayar dengan uang yang pas!', { pose: 'tunjuk', lafal: b.nama + ' harganya ' + b.harga.toLocaleString('id-ID') + ' rupiah. Ayo bayar dengan uang yang pas!', kata: b.nama + ', ' + b.harga.toLocaleString('id-ID') + ' rupiah', lama: 4500 });
      }
      function kembalian(b) {
        const bayar = [5000, 10000, 20000].find(n => n > b.harga);
        const benar = bayar - b.harga;
        const opsi = new Set([benar]);
        while (opsi.size < 3) { const v = benar + TM.satu([-2000, -1000, -500, 500, 1000, 2000]); if (v > 0) opsi.add(v); }
        const p = TM.kosongkan(api.panggung);
        api.soal('Berapa kembaliannya?');
        p.appendChild(etalase(b, 'Kamu membayar dengan:'));
        p.appendChild(el('div', { gaya: 'margin:-4px 0 12px' }, el('span', { html: TM.uangSvg(bayar, 1) })));
        const g = el('div', { class: 'pilihan k3' });
        TM.acak([...opsi]).forEach(v => {
          const o = el('button', { class: 'opsi teks', gaya: 'font-size:26px' }, TM.rupiah(v));
          o.addEventListener('click', () => {
            if (o.classList.contains('redup')) return;
            if (v === benar) { if (g.dataset.selesai) return; g.dataset.selesai = 1; o.classList.add('benar'); TM.bunyi('benar'); r++; TM.pakrt('Betul! Kembaliannya ' + benar.toLocaleString('id-ID') + ' rupiah.', { pose: 'senang', kata: benar.toLocaleString('id-ID') + ' rupiah', lama: 1500 }).then(lanjut); }
            else if (!g.dataset.selesai) { salah++; o.classList.add('salah', 'redup'); TM.semangati(); }
          });
          g.appendChild(o);
        });
        p.appendChild(g);
        TM.pakrt('Harganya ' + TM.rupiah(b.harga) + ', kamu bayar ' + TM.rupiah(bayar) + '. Berapa kembaliannya?', { pose: 'tunjuk', kata: 'Harganya ' + b.harga.toLocaleString('id-ID') + ', kamu bayar ' + bayar.toLocaleString('id-ID') + '. Berapa kembaliannya?', lama: 5000 });
      }
      lanjut();
    }
  };
})(window.TM);
