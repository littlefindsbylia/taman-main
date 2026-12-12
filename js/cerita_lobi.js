/* Taman Main · Rumah Cerita (lobi): pintu menuju cerita pilih jalur, kuis, warnai lalu hidup, dan buku suara. */
(function (TM) {
  'use strict';
  const el = TM.el, C = TM.cerita;

  C.buka = async function () {
    if (!C.katalog) { gambar(); await C.muatKatalog(); }
    gambar();
    if (!C.profil().nama) setTimeout(() => C.ubahProfil(gambar), 500);
  };

  function gambar() {
    C.warna(['#C0612B', '#FFC98A']);
    const pf = C.profil();
    const bilah = el('div', { class: 'bilah' }, [
      el('button', { class: 'bulat', teks: '⬅️', title: 'Kembali ke lobi', onclick: () => { TM.bunyi('klik'); TM.keLobi(); } }),
      el('button', { class: 'bulat', title: 'Lemari Lencana', teks: '🏅', onclick: () => { TM.bunyi('klik'); lemariLencana(); } }),
      el('div', { class: 'tengah', teks: 'Rumah Cerita' }), TM.tombolOrtu()]);
    const g = el('div', { class: 'gulir rumah-cerita' });
    g.appendChild(el('div', { class: 'sapa-cerita' }, [
      el('button', { class: 'sapa-hero', title: 'Ubah tokoh', onclick: () => { TM.bunyi('klik'); C.ubahProfil(gambar); } }, [C.hero(pf, 'kedip melambai'), el('span', { class: 'pensil', teks: '✏️' })]),
      el('div', { class: 'sapa-teks' }, [el('h1', { teks: pf.nama ? 'Halo, ' + pf.nama + '!' : 'Halo!' }), el('p', { teks: 'Hari ini kamu mau jadi apa? Petualang, seniman, atau pendongeng?' })])]));
    if (!C.katalog) { g.appendChild(el('p', { class: 'subjudul', teks: 'Memuat Rumah Cerita…' })); TM.kerangka(bilah, g); return; }
    const jilid = C.jilidSemua();
    if (jilid.length) {
      g.appendChild(el('div', { class: 'rak' }, ['📖 Cerita Petualangan', el('small', { teks: 'Kamu tokoh utamanya. Pilihanmu menentukan akhir cerita!' })]));
      g.appendChild(el('div', { class: 'rak-cerita' }, jilid.map(kartuJilid)));
    }
    const lain = C.produk().filter(p => p.jenis !== 'jilid');
    if (lain.length) {
      g.appendChild(el('div', { class: 'rak' }, ['✨ Main dan berkarya', el('small', { teks: 'Kuis, gambar yang bisa bergerak, dan buku dengan suaramu sendiri' })]));
      g.appendChild(el('div', { class: 'grid grid-cerita' }, lain.map(kartuLain)));
    }
    TM.kerangka(bilah, g);
    document.querySelector('.pakrt') && document.querySelector('.pakrt').classList.add('sembunyi');
  }

  function lencanaStatus(p) {
    if (C.terbuka(p.id)) return el('span', { class: 'lencana', teks: '✅' });
    return el('span', { class: 'lencana gratis', teks: p.jenis === 'jilid' ? 'BAB 1 GRATIS' : 'COBA GRATIS' });
  }
  function kartuJilid(p) {
    const k = C.kemajuan(p.id), nAkhir = Object.keys(k.akhir).length, nBab = Object.keys(k.bab).length;
    const gbr = (p.gambar || [])[0];
    return el('button', { class: 'kartu-jilid', gaya: `background:linear-gradient(160deg,${p.warna[1]},${p.warna[0]})` + (gbr ? `;background-image:linear-gradient(180deg,rgba(0,0,0,0) 30%,rgba(0,0,0,.55)),url(cerita/latar/${p.id}/${gbr}.webp)` : ''),
      onclick: () => { TM.bunyi('balik'); C.bukaJilid(p); } }, [
      lencanaStatus(p),
      el('div', { class: 'jilid-no', teks: 'Jilid ' + p.jilid }),
      el('b', { teks: p.judul }),
      el('span', { teks: nBab ? nBab + ' bab selesai · ' + nAkhir + ' akhir ditemukan' : 'Mulai petualangan baru!' })
    ]);
  }
  const SUB = { kuis: 'Kamu tokoh yang mana?', warnai: 'Warnai, foto, lalu bergerak!', suara: 'Rekam suaramu sendiri' };
  function kartuLain(p) {
    const buka = { kuis: () => C.bukaKuis(p), warnai: () => C.bukaWarnai(p), suara: () => C.bukaSuara(p) }[p.jenis];
    return el('button', { class: 'kartu-tema', gaya: `background:linear-gradient(160deg,${p.warna[1]},${p.warna[0]})`, onclick: () => { TM.bunyi('klik'); buka && buka(); } }, [
      lencanaStatus(p), el('div', { class: 'ik-besar', teks: p.ikon }), el('b', { teks: p.nama }), el('span', { teks: SUB[p.jenis] || p.judul || '' })]);
  }

  // ---------- Lemari Lencana: semua lencana dan akhir cerita dari semua jilid ----------
  async function lemariLencana() {
    const isi = [el('h2', { teks: '🏅 Lemari Lencana' })];
    for (const p of C.jilidSemua()) {
      let data; try { data = await C.muatIsi(p); } catch (e) { continue; }
      const k = C.kemajuan(p.id), L = data.lencana || {};
      isi.push(el('h3', { teks: 'Jilid ' + p.jilid + ': ' + p.judul }));
      isi.push(el('div', { class: 'grid-stiker' }, Object.entries(L).map(([id, l]) => el('div', { class: 'stiker' + (k.lencana[id] ? '' : ' belum'), title: l.ket }, [
        C.ikon(l.ikon), el('span', { teks: k.lencana[id] ? l.nama : '?' })]))));
      isi.push(el('p', { class: 'kecil', teks: Object.keys(k.akhir).length + ' akhir cerita dan ' + Object.keys(k.benda).length + ' benda ditemukan.' }));
    }
    const kuis = C.kemajuanLain('kuis1');
    if (kuis.tokoh) isi.push(el('p', { teks: '🔮 Hasil kuismu: ' + (C.NAMA[kuis.tokoh] || kuis.tokoh) }));
    isi.push(el('div', { class: 'tengah', gaya: 'margin-top:12px' }, el('button', { class: 'btn-utama', teks: 'Tutup', onclick: () => tutup() })));
    const tutup = TM.modal(isi);
  }

  // ---------- untuk Pojok Orang Tua ----------
  C.barisOrtu = function () {
    if (!C.katalog) return [];
    const L = C.katalog.tautan || {}, P = C.produk(), paket = C.katalog.paket || [];
    const out = [el('h3', { teks: '🏡 Rumah Cerita' })];
    paket.forEach(pk => {
      const semua = pk.isi.every(id => C.terbuka(id));
      if (!semua) out.push(el('a', { class: 'tautan', href: pk.beli || L.lynk, target: '_blank', rel: 'noopener', gaya: 'background:#FFF3D6' }, [el('span', { teks: pk.ikon || '🏡' }),
        el('div', {}, [el('b', { teks: pk.nama }), el('div', { class: 'kecil', teks: pk.ket })]), el('span', { class: 'ka', teks: pk.harga ? TM.rupiah(pk.harga) + ' ›' : 'Beli ›' })]));
    });
    P.forEach(p => {
      const b = C.terbuka(p.id);
      out.push(el(b ? 'div' : 'a', { class: 'tautan', href: b ? null : (p.beli || L.lynk), target: '_blank', rel: 'noopener' }, [
        el('span', { teks: p.ikon }), el('div', {}, [el('b', { teks: p.nama }), el('div', { class: 'kecil', teks: p.jenis === 'jilid' ? p.judul : p.ket })]),
        el('span', { class: 'ka', teks: b ? '✅ Terbuka' : (p.harga ? TM.rupiah(p.harga) + ' ›' : 'Beli ›') })]));
    });
    out.push(el('p', { class: 'kecil', teks: 'Bab pertama cerita, kuis anak, satu lembar warnai, dan satu buku suara bisa dicoba gratis. Kode Kunci Induk hanya membuka tiga gerbang permainan.' }));
    out.push(el('button', { class: 'btn-dua', gaya: 'font-size:16px', teks: '💾 Cadangkan kemajuan cerita', onclick: cadangkan }));
    return out;
  };
  // cadangan kemajuan (tanpa foto & rekaman) untuk pindah HP
  function cadangkan() {
    const data = {};
    C.semuaKunciSimpan().forEach(k => { const v = TM.simpan.ambil(k, null); if (v != null) data[k] = v; });
    const teks = btoa(unescape(encodeURIComponent(JSON.stringify(data))));
    const ta = el('textarea', { readonly: true, gaya: 'width:100%;height:90px;font-size:12px;-webkit-user-select:text;user-select:text' }); ta.value = teks;
    const inp = el('textarea', { placeholder: 'Tempel kode cadangan di sini untuk memulihkan', gaya: 'width:100%;height:70px;font-size:12px;-webkit-user-select:text;user-select:text' });
    const tutup = TM.modal([el('h2', { teks: '💾 Cadangan cerita' }),
      el('p', { class: 'kecil', teks: 'Salin teks ini dan simpan (misalnya di catatan HP). Isinya nama si kecil, kode cerita, dan kemajuan. Foto warnai dan rekaman suara tidak ikut.' }), ta,
      el('button', { class: 'btn-dua', teks: 'Salin', onclick: async e => { try { await navigator.clipboard.writeText(teks); e.target.textContent = 'Tersalin ✓'; } catch (er) { ta.select(); } } }),
      el('h3', { teks: 'Pulihkan' }), inp,
      el('button', { class: 'btn-utama', teks: 'Pulihkan', onclick: () => {
        try { const d = JSON.parse(decodeURIComponent(escape(atob(inp.value.trim())))); Object.entries(d).forEach(([k, v]) => { if (/^(kunci_cerita|kode_cerita|cerita_)/.test(k)) TM.simpan.taruh(k, v); }); TM.bunyi('menang'); tutup(); C.buka(); }
        catch (e) { inp.style.borderColor = 'var(--merah)'; }
      } }),
      el('div', { class: 'tengah', gaya: 'margin-top:12px' }, el('button', { class: 'btn-dua', teks: 'Tutup', onclick: () => tutup() }))]);
  }
})(window.TM);
