/* Taman Main · Rumah Cerita: Buku Suaraku.
   Si kecil membaca dan merekam suaranya per halaman. Rekaman hanya di HP ini, bisa diputar sebagai buku dan dijadikan video. */
(function (TM) {
  'use strict';
  const el = TM.el, C = TM.cerita;
  let P = null, S = null, aliran = null, perekam = null;
  const tutupRT = () => { const r = document.querySelector('.pakrt'); if (r) r.classList.add('sembunyi'); };
  const kunci = (b, i) => b.id + '/' + i;
  function lepasMik() { try { if (perekam && perekam.state === 'recording') perekam.stop(); } catch (e) {} if (aliran) aliran.getTracks().forEach(t => t.stop()); aliran = null; perekam = null; }

  C.bukaSuara = async function (p) {
    P = p;
    try { S = await C.muatIsi(p); } catch (e) { TM.pakrt('Bukunya belum bisa dibuka. Sambungkan internet sebentar, ya.', { pose: 'pikir' }); return; }
    menu();
  };

  async function jumlahRekam(b) { const ada = await C.idb.kunci('suara'); return b.hal.filter((_, i) => ada.includes(kunci(b, i))).length; }

  async function menu() {
    lepasMik();
    C.warna(['#1E6FA8', '#A8D8F0']);
    const g = el('div', { class: 'gulir suara-menu' });
    g.appendChild(el('div', { class: 'kepala' }, [el('div', { class: 'ik-besar', teks: '🎙️' }), el('h1', { teks: 'Buku Suaraku' }), el('p', { teks: 'Bacakan ceritanya dengan suaramu sendiri!' })]));
    const rak = el('div', { class: 'rak-buku' });
    for (const b of S.buku) {
      const n = await jumlahRekam(b);
      rak.appendChild(el('button', { class: 'sampul-buku', gaya: `--b1:${b.warna[0]};--b2:${b.warna[1]}`, onclick: () => { TM.bunyi('balik'); halaman(b, 0); } }, [
        el('div', { class: 'punggung' }), C.ikon(b.ikon, 'width:84px;height:84px'), el('b', { teks: b.judul }),
        el('span', { class: 'kecil', teks: n === b.hal.length ? '✅ Sudah lengkap, putar yuk!' : n ? n + '/' + b.hal.length + ' halaman terekam' : b.hal.length + ' halaman' })]));
    }
    if (S.cicip) rak.appendChild(el('button', { class: 'sampul-buku terkunci', gaya: '--b1:#9AA7B5;--b2:#DDE3EA', onclick: () => C.terkunci(P, 'Buku lain masih terkunci') }, [el('div', { class: 'punggung' }), el('div', { class: 'ik-besar', teks: '🔒' }), el('b', { teks: 'Buku lain' }), el('span', { class: 'kecil', teks: 'di versi lengkap' })]));
    g.appendChild(rak);
    TM.kerangka(C.bilah(() => { lepasMik(); C.buka(); }, 'Buku Suaraku'), g);
    tutupRT();
  }

  // ---------- satu halaman ----------
  function kartuHalaman(b, i, kelas) {
    const h = b.hal[i];
    return el('div', { class: 'halaman-buku ' + (kelas || ''), gaya: `--b1:${b.warna[0]};--b2:${b.warna[1]}` }, [
      el('div', { class: 'gbr-halaman' }, (h.ikon || []).slice(0, 3).map((ik, j) => C.ikon(ik, 'animation-delay:' + (j * 0.3) + 's'))),
      el('p', { class: 'teks-halaman', teks: C.ganti(h.teks) }),
      el('div', { class: 'no-halaman', teks: (i + 1) + ' / ' + b.hal.length })]);
  }

  async function halaman(b, i) {
    lepasMik();
    const rekaman = await C.idb.ambil('suara', kunci(b, i));
    const g = el('div', { class: 'layar suara-halaman' });
    const kartu = kartuHalaman(b, i, 'balik-masuk');
    const status = el('div', { class: 'status-rekam', teks: rekaman ? '✅ Suaramu sudah terekam' : 'Ketuk tombol merah, lalu bacakan halaman ini' });
    const meter = el('div', { class: 'meter-suara' }, el('i'));
    let putarAudio = null;
    const tombolRekam = el('button', { class: 'tombol-rekam', title: 'Rekam', onclick: () => rekam() }, el('span'));
    const tombolPutar = el('button', { class: 'btn-dua', teks: '▶ Dengar suaraku', disabled: !rekaman, onclick: async () => {
      const d = await C.idb.ambil('suara', kunci(b, i)); if (!d) return;
      if (putarAudio) putarAudio.pause();
      putarAudio = new Audio(URL.createObjectURL(d.blob)); putarAudio.play().catch(() => {});
      kartu.classList.add('bersuara'); putarAudio.onended = () => kartu.classList.remove('bersuara');
    } });
    const contoh = el('button', { class: 'btn-dua', teks: '👂 Contoh', title: 'Dengar contoh dibacakan', onclick: () => TM.ucap(C.ganti(b.hal[i].teks)) });
    const nav = el('div', { class: 'nav-halaman' }, [
      el('button', { class: 'bulat', teks: '◀', disabled: i === 0, onclick: () => { TM.bunyi('balik'); halaman(b, i - 1); } }),
      el('div', { class: 'aksi-rekam' }, [tombolRekam, meter]),
      i < b.hal.length - 1 ? el('button', { class: 'bulat', teks: '▶', onclick: () => { TM.bunyi('balik'); halaman(b, i + 1); } })
        : el('button', { class: 'bulat bulat-kuning', teks: '📖', title: 'Putar bukuku', onclick: () => putarBuku(b) })]);
    g.appendChild(kartu);
    g.appendChild(status);
    g.appendChild(nav);
    g.appendChild(el('div', { class: 'baris', gaya: 'justify-content:center;gap:8px;flex-wrap:wrap;padding:0 12px 24px' }, [tombolPutar, contoh, el('button', { class: 'btn-dua', teks: '📖 Putar bukuku', onclick: () => putarBuku(b) })]));
    TM.kerangka(C.bilah(menu, b.judul), g);
    tutupRT();
    TM.bersihNanti(() => { lepasMik(); if (putarAudio) putarAudio.pause(); });

    async function rekam() {
      if (perekam && perekam.state === 'recording') { perekam.stop(); return; }
      const jenis = C.formatSuara();
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { status.textContent = 'HP ini belum bisa merekam suara di sini.'; return; }
      try { aliran = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
      catch (e) { status.textContent = 'Izinkan mikrofon dulu, ya. Minta bantuan ayah atau bunda.'; return; }
      const potong = [];
      perekam = jenis ? new MediaRecorder(aliran, { mimeType: jenis }) : new MediaRecorder(aliran);
      perekam.ondataavailable = e => { if (e.data && e.data.size) potong.push(e.data); };
      let ac = null, analis = null, raf = 0;
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); analis = ac.createAnalyser(); analis.fftSize = 256; ac.createMediaStreamSource(aliran).connect(analis); } catch (e) {}
      const buf = analis ? new Uint8Array(analis.frequencyBinCount) : null;
      const gerakMeter = () => { if (analis) { analis.getByteTimeDomainData(buf); let m = 0; for (const v of buf) m = Math.max(m, Math.abs(v - 128)); meter.firstChild.style.width = Math.min(100, m * 1.6) + '%'; } raf = requestAnimationFrame(gerakMeter); };
      gerakMeter();
      const mulai = Date.now();
      const jam = setInterval(() => { const d = Math.floor((Date.now() - mulai) / 1000); status.textContent = '🔴 Merekam… ' + d + ' detik. Ketuk lagi bila selesai.'; if (d >= 25) perekam.stop(); }, 250);
      perekam.onstop = async () => {
        clearInterval(jam); cancelAnimationFrame(raf); meter.firstChild.style.width = '0';
        try { if (ac) ac.close(); } catch (e) {}
        tombolRekam.classList.remove('rekam');
        if (aliran) aliran.getTracks().forEach(t => t.stop()); aliran = null;
        const blob = new Blob(potong, { type: (perekam && perekam.mimeType) || jenis || 'audio/webm' });
        perekam = null;
        if (blob.size < 800) { status.textContent = 'Belum terdengar. Coba lagi, ya.'; return; }
        await C.idb.taruh('suara', kunci(b, i), { blob, kapan: Date.now() });
        TM.bunyi('koin'); status.textContent = '✅ Hebat! Suaramu tersimpan.'; tombolPutar.disabled = false;
        const semua = await jumlahRekam(b);
        if (semua === b.hal.length) { status.textContent = '🎉 Bukumu lengkap! Ketuk 📖 untuk memutarnya.'; TM.konfeti(); }
        else if (i < b.hal.length - 1) setTimeout(() => { if (document.body.contains(kartu)) halaman(b, i + 1); }, 1400);
      };
      perekam.start(); TM.diam();
      tombolRekam.classList.add('rekam');
    }
  }

  // ---------- putar buku ----------
  async function putarBuku(b) {
    lepasMik();
    const g = el('div', { class: 'layar suara-putar' });
    const tempat = el('div', { class: 'tempat-halaman' });
    let jalan = true, audio = null;
    g.appendChild(tempat);
    const aksi = el('div', { class: 'baris', gaya: 'justify-content:center;gap:8px;flex-wrap:wrap;padding:10px 12px 24px' }, [
      el('button', { class: 'btn-dua', teks: '🔁 Putar lagi', onclick: () => putarBuku(b) }),
      window.MediaRecorder && C.formatVideo() && HTMLCanvasElement.prototype.captureStream ? el('button', { class: 'btn-utama', teks: '🎬 Jadikan video', onclick: () => { jalan = false; if (audio) audio.pause(); buatVideo(b); } }) : null]);
    g.appendChild(aksi);
    TM.kerangka(C.bilah(() => { jalan = false; if (audio) audio.pause(); menu(); }, b.judul), g);
    tutupRT();
    TM.bersihNanti(() => { jalan = false; if (audio) audio.pause(); });
    for (let i = 0; i < b.hal.length && jalan; i++) {
      TM.kosongkan(tempat); tempat.appendChild(kartuHalaman(b, i, 'balik-masuk bersuara'));
      TM.bunyi('balik');
      const d = await C.idb.ambil('suara', kunci(b, i));
      await new Promise(ok => {
        if (!d) { TM.ucap(C.ganti(b.hal[i].teks)).then(ok); return; }
        audio = new Audio(URL.createObjectURL(d.blob)); audio.onended = ok; audio.onerror = ok; audio.play().catch(ok);
      });
      await TM.tunggu(600);
    }
    if (jalan) { TM.kosongkan(tempat); tempat.appendChild(el('div', { class: 'halaman-buku tamat balik-masuk', gaya: `--b1:${b.warna[0]};--b2:${b.warna[1]}` }, [el('div', { class: 'ik-besar', teks: '🌟' }), el('h2', { teks: 'Tamat' }), el('p', { teks: 'Dibacakan oleh ' + C.nama() })])); TM.bunyi('menang'); TM.konfeti(); }
  }

  // ---------- video: halaman + suara si kecil ----------
  async function buatVideo(b) {
    const jenis = C.formatVideo();
    const tutup = TM.modal([el('div', { class: 'tengah', gaya: 'font-size:56px' }, '🎬'), el('h2', { class: 'tengah', teks: 'Membuat video…' }), el('p', { class: 'tengah kecil', teks: 'Biarkan layar menyala sampai selesai.' })], { lepas: false });
    try {
      await document.fonts.ready;
      const cv = el('canvas', { width: 720, height: 900 }), x = cv.getContext('2d');
      const ac = new (window.AudioContext || window.webkitAudioContext)(), tujuan = ac.createMediaStreamDestination();
      const gbr = {};
      for (const h of b.hal) for (const ik of h.ikon || []) if (!gbr[ik] && /^[a-z0-9_]+$/.test(ik)) gbr[ik] = await new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = TM.gambarEmoji(ik); });
      const alir = new MediaStream([...cv.captureStream(30).getVideoTracks(), ...tujuan.stream.getAudioTracks()]);
      const rek = new MediaRecorder(alir, { mimeType: jenis, videoBitsPerSecond: 2500000 }), potong = [];
      rek.ondataavailable = e => { if (e.data && e.data.size) potong.push(e.data); };
      const henti = new Promise(ok => rek.onstop = ok);
      let hal = -1, mulai = 0, raf = 0;
      const gambar = () => {
        const t = (performance.now() - mulai) / 1000;
        const gr = x.createLinearGradient(0, 0, 0, 900); gr.addColorStop(0, b.warna[1]); gr.addColorStop(1, '#FFF6E4');
        x.fillStyle = gr; x.fillRect(0, 0, 720, 900);
        x.fillStyle = '#fff'; x.strokeStyle = '#3A222E'; x.lineWidth = 8;
        x.beginPath(); x.roundRect ? x.roundRect(40, 40, 640, 760, 36) : x.rect(40, 40, 640, 760); x.fill(); x.stroke();
        x.textAlign = 'center'; x.fillStyle = '#3A222E';
        if (hal < 0 || hal >= b.hal.length) {
          x.font = '64px "Lilita One"'; tulis(x, hal < 0 ? b.judul : 'Tamat', 360, hal < 0 ? 380 : 420, 560, 72);
          x.font = '38px "Patrick Hand"'; x.fillText('Dibacakan oleh ' + C.nama(), 360, hal < 0 ? 560 : 520);
        } else {
          const h = b.hal[hal], ik = (h.ikon || []).filter(k => gbr[k]);
          ik.forEach((k, j) => { const n = ik.length, s = n > 1 ? 200 : 280, cx = 360 + (j - (n - 1) / 2) * 230, cy = 270 + Math.sin(t * 2 + j) * 10; x.drawImage(gbr[k], cx - s / 2, cy - s / 2, s, s); });
          x.font = '44px "Patrick Hand"'; tulis(x, C.ganti(h.teks), 360, 530, 560, 54);
          x.font = '28px "Patrick Hand"'; x.fillStyle = '#8A7E72'; x.fillText((hal + 1) + ' / ' + b.hal.length, 360, 770);
        }
        x.fillStyle = '#3A222E'; x.font = '30px "Lilita One"'; x.fillText('Buku Suaraku · Taman Main', 360, 852);
        x.font = '24px "Patrick Hand"'; x.fillText('@littlefindsbylia', 360, 884);
        raf = requestAnimationFrame(gambar);
      };
      mulai = performance.now(); gambar(); rek.start(250);
      await TM.tunggu(1800);
      for (hal = 0; hal < b.hal.length; hal++) {
        const d = await C.idb.ambil('suara', kunci(b, hal));
        if (d) {
          try {
            const buf = await ac.decodeAudioData(await d.blob.arrayBuffer());
            const src = ac.createBufferSource(); src.buffer = buf; src.connect(tujuan);
            await new Promise(ok => { src.onended = ok; src.start(); });
          } catch (e) { await TM.tunggu(3000); }
        } else await TM.tunggu(3500);
        await TM.tunggu(700);
      }
      hal = b.hal.length; await TM.tunggu(1800);
      rek.stop(); await henti; cancelAnimationFrame(raf); try { ac.close(); } catch (e) {}
      tutup();
      C.bagikan(new Blob(potong, { type: jenis.split(';')[0] }), 'Buku-Suaraku-' + b.id + (jenis.includes('mp4') ? '.mp4' : '.webm'), b.judul + ', dibacakan ' + C.nama());
    } catch (e) { tutup(); TM.pakrt('Video belum bisa dibuat di HP ini. Bukunya tetap bisa diputar.', { pose: 'pikir' }); }
  }
  function tulis(x, teks, cx, y, lebar, tinggi) {
    const kata = teks.split(' '), baris = []; let b = '';
    kata.forEach(k => { const coba = b ? b + ' ' + k : k; if (x.measureText(coba).width > lebar && b) { baris.push(b); b = k; } else b = coba; });
    if (b) baris.push(b);
    baris.forEach((l, i) => x.fillText(l, cx, y + i * tinggi - (baris.length - 1) * tinggi / 2));
  }
})(window.TM);
