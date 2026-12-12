# Taman Main · little finds by Lia

Permainan edukatif anak 4–7 tahun bersama Pak RT. Aplikasi web (PWA) yang bisa dipasang di HP dan dimainkan tanpa internet.
Tanpa iklan, tanpa login, tanpa mengumpulkan data anak.

## Isi repo
- `index.html`, `css/`, `js/`: aplikasi (lobi, 12 permainan, Pojok Orang Tua)
- `tema/katalog.json`: daftar tema dan gembok kunci (dibuat oleh Pabrik Main)
- `tema/<id>.json`: tema gratis · `tema/<id>.enc`: tema berbayar (terenkripsi, hanya terbuka dengan kode)
- `aset/emoji/`: Fluent Emoji 3D © Microsoft, lisensi MIT
- `aset/warga/`, `aset/pakrt/`: tokoh Kos Tanggal Tua © little finds by Lia
- `suara/<tema>/`: rekaman suara opsional (dibuat lewat menu Suara AI Studio di Pabrik Main)
- `fonts/`: Lilita One & Patrick Hand (SIL Open Font License)

## Memperbarui tema
Semua tema dirancang dan dikunci lewat **Pabrik Main** (dasbor pribadi), lalu hasil "Bangun rilis" (ZIP) diunggah ke repo ini.
Jangan mengubah `tema/*.enc` atau `tema/katalog.json` dengan tangan.

## Rumah Cerita
Pintu baru di lobi, di samping gerbang. Isinya dibuat dan dikunci lewat **Pabrik Cerita** (`cerita.html` di dasbor studio), lalu didorong ke repo ini.
- `cerita/katalog.json`: daftar produk cerita, harga, tautan beli, dan gembok kunci
- `cerita/<id>.cicip.json`: isi cicip gratis · `cerita/<id>.enc`: isi penuh terenkripsi (hanya terbuka dengan kode)
- `cerita/latar/<jilid>/<latar>.webp`: gambar latar adegan (opsional, dibuat di luar lalu diunggah lewat Pabrik Cerita)
- `cerita/tokoh.json`, `cerita/tokoh/<pose>.webp`: avatar tokoh per suasana (biasa, senang, pikir, kaget, bingung), diambil dari Pustaka ilustrasi Pabrik Lembar lewat tab Tokoh di Pabrik Cerita. Tanpa file ini, gambar lama di `aset/warga/` yang dipakai
- `jilid-1/`: halaman promo Jilid 1 (dan seterusnya untuk jilid berikutnya)
- `js/cerita_*.js`, `css/cerita.css`: Cerita Petualangan, Kuis Kepribadian, Warnai lalu Hidup, Buku Suaraku

Awalan kode: `JLD1` (Jilid 1, lalu `JLD2` dst), `KUIS1`, `HIDUP1`, `SUARA1`, paket `CERITA1`. Kode kunci utama gerbang tetap hanya membuka gerbang permainan.
Nama anak, foto gambar warnai, dan rekaman suara hanya disimpan di perangkat.
Jangan mengubah `cerita/*.enc` atau `cerita/katalog.json` dengan tangan.
