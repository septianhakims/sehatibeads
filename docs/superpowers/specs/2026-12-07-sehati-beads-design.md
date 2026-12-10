# Sehati Beads — Dokumen Desain Website

Tanggal: 2026-12-07
Status: draf, menunggu persetujuan pemilik

Penanda di dokumen ini:
- **[Keputusan pemilik]**: diputuskan oleh pemilik (pasangan pendiri Sehati Beads).
- **[Usulan Claude]**: keputusan teknis atau desain dari Claude. Boleh ditolak pemilik.
- **[Menunggu data]**: bergantung pada data yang belum diukur atau difoto.

---

## 1. Maksud dan alasan

Sehati Beads adalah brand gelang manik-manik baru milik sepasang kekasih. Mereka membangunnya untuk menumbuhkan usaha dan hubungan mereka. Pacar pemilik sudah pernah berjualan gelang dan bisa merakitnya sendiri.

Gelang manik di pasaran Indonesia sudah umum. Pembeda Sehati Beads adalah **pengalamannya**:

1. Customer **merakit gelangnya sendiri** di website, manik demi manik. Toko gelang custom lain cuma menerima foto contoh lewat chat. Fitur ini tidak bisa dibuat di Shopee atau marketplace lain.
2. Customer bisa memesan **kartu packaging custom** dengan foto sendiri, misalnya foto couple. Gelang langsung tampil tergantung di kartu itu.
3. Tampilannya cantik dan elegan, dan mendorong pembeli (terutama perempuan muda Indonesia yang mudah FOMO) untuk membagikan hasilnya.

Tujuan bisnis: website ini menjadi alasan orang memilih Sehati Beads, bukan sekadar katalog.

## 2. Siapa pembelinya

**[Keputusan pemilik]** Ada tiga tipe pembeli, dan ketiganya wajib dilayani:

| Tipe | Yang dia mau | Jalur |
|---|---|---|
| Pembeli cepat | "Aku mau yang kayak gitu." | Koleksi siap pakai, beli apa adanya |
| Pembeli kreatif | "Aku mau versi aku." | Remix koleksi, atau rakit sendiri |
| Pembeli couple | Gelang serasi untuk berdua, sering sebagai hadiah | Jalur couple |

Pemilik setuju bahwa pembeli FOMO biasanya mulai dari "aku mau yang kayak gitu", baru kemudian ingin sedikit beda.

Hampir semua pembeli datang dari HP, lewat link di Instagram atau TikTok. **Desain wajib mobile-first.**

## 3. Tujuan, bukan tujuan, dan anti-tujuan

**Tujuan**
- Customer bisa mendapat gelang yang ia mau tanpa membuang waktu. Yang ingin cepat selesai dalam beberapa tap. Yang kreatif bebas berlama-lama.
- Customer selalu melihat gelangnya utuh di layar sejak awal, bukan membayangkannya.
- Manik di layar terlihat nyata karena memakai foto manik asli, bukan render 3D atau gambar AI.
- Setiap pesanan sampai ke admin lengkap dengan urutan manik dan foto kartu yang siap dicetak.
- Hasil desain mudah dibagikan (PNG untuk story).

**Bukan tujuan (fase ini)**
- Payment gateway dan checkout otomatis. Pembayaran lewat WhatsApp (QRIS/transfer manual). Kode disiapkan supaya bisa ditambah nanti.
- Perhitungan ongkir otomatis. Ongkir dihitung admin di WhatsApp.
- Akun customer, login, dan riwayat pesanan.
- Model 3D.
- Video yang dibuat khusus per pesanan.

**Anti-tujuan (gagal walau secara teknis jalan)**
- Customer harus tap puluhan kali untuk mendapat satu gelang penuh.
- Customer mulai dari gelang kosong dan bingung harus mulai dari mana.
- Website berat atau patah-patah di HP kelas menengah ke bawah.
- Tampilan ramai dan norak. Pemilik secara eksplisit menolak versi yang "terlalu rame".
- Gelang di layar terlihat palsu atau seperti AI.
- Foto pribadi customer (foto couple) bisa dilihat orang lain.

## 4. Batasan

- **Data produk belum ada.** **[Menunggu data]** Ukuran manik (diameter/lebar mm), panjang tali, daftar jenis manik dan hiasan, stok, dan harga belum diukur. Website harus dibangun supaya semua ini cukup diisi sebagai data, tanpa mengubah kode. Isi sementara memakai data contoh.
- **Foto manik** akan diberikan pemilik di `assets/beads/`. Panduan foto ada di bagian 9.
- **Budget kecil.** Pakai layanan berpaket gratis. Biaya pasti cuma domain.
- **Lisensi.** Elemen Canva tidak boleh diambil untuk website. Semua ornamen cross-stitch digambar ulang lewat kode.
- **Link WhatsApp (`wa.me`) cuma bisa mengisi teks**, tidak bisa melampirkan gambar atau file. Desain dikirim sebagai kode dan link.
- **Privasi.** Foto yang diunggah customer adalah data pribadi.

## 5. Pendekatan yang dipertimbangkan

| # | Pendekatan | Untung | Rugi | Status |
|---|---|---|---|---|
| 1 | Website custom: Next.js, Supabase (database dan penyimpanan file), hosting Vercel | Editor manik, kartu foto, kode desain, dan lembar produksi bisa dibuat persis sesuai alur. Tampilan dan animasi dikontrol penuh. Paket gratis cukup untuk awal. | Waktu bangun paling lama | **Dipilih** |
| 2 | Website statis tanpa database | Paling cepat jadi | Tidak bisa menyimpan desain dengan kode, membuat link desain untuk admin, atau menyimpan foto kartu. Inti alur hilang. | Dicoret |
| 3 | Shopify/WordPress dengan plugin custom | Toko dan pembayaran langsung tersedia | Biaya bulanan. Plugin cuma mendukung pilihan varian, tidak bisa rakit manik satu per satu atau gelang di kartu foto. Pembeda hilang. | Dicoret |

**[Usulan Claude]** Pemilik menyerahkan semua keputusan teknis ke Claude ("gue tinggal ngarahin"). Pendekatan 1 adalah pilihan Claude.

## 6. Identitas visual

**[Keputusan pemilik]** Minimalis dan elegan. Versi yang penuh ornamen ditolak.

- **Latar:** putih bersih, banyak ruang kosong.
- **Tipografi [Usulan Claude, disetujui lewat mockup]:** judul memakai serif elegan (Cormorant Garamond), dengan kata "Beads" miring dan berwarna pink. Teks UI memakai sans bulat (Quicksand). Label kecil memakai huruf kapital dengan spasi lebar.
- **Warna [Usulan Claude]:** teks utama cokelat tua keunguan `#4A3A3E`, aksen pink `#E39AAE`, jahitan muda `#F7C3D3`, jahitan tua `#EE8DB0`, latar lembut `#FFF9FA`.
- **Cross-stitch [Keputusan pemilik]:** mengikuti referensi pemilik, yaitu sulur spiral, pita, dan bintang kecil dari jahitan "×" halus dalam dua tingkat pink. Digambar lewat kode di atas grid. Titik-titik disampel dari path SVG lalu dibulatkan ke grid, dan tiap titik digambar sebagai "×".
- **Pita cross-stitch sebagai simbol brand [Keputusan pemilik, atas rekomendasi Claude]:**
  - ~~Di beranda, cuma ada pita di atas judul. Tidak ada ornamen lain.~~ Sejak 2026-12-09, bagian atas beranda memakai logo manik pemilik (lihat 7.1).
  - Pita yang sama dipakai di logo, kartu packaging, favicon, dan layar "Desain siap".
- **Sulur [Usulan Claude]:** dipakai cuma sebagai pemisah antar bagian di halaman bawah (misalnya antara "Koleksi" dan "Cara kerja"), tidak di layar pembuka.
- **Animasi jahit [Usulan Claude, ditunjukkan di mockup]:** ornamen muncul jahitan demi jahitan seperti sedang dijahit. Animasi lain (manik masuk ke tali, transisi antar langkah) memakai GSAP. Animasi tidak boleh membuat HP lambat dan harus menghormati `prefers-reduced-motion`.
- **Manik:** memakai foto PNG asli dengan latar transparan, disusun melingkar. Tiap manik diberi rotasi acak kecil dan bayangan halus supaya tidak terlihat copy-paste.

## 7. Struktur situs dan alur

### 7.1 Beranda

```
     logo Sehati Beads (pasangan memancing)
        HANDMADE WITH LOVE

  [ Rakit gelangmu ]  [ Koleksi ]  [ Couple ]
```

**[Keputusan pemilik, 2026-12-09]** Bagian atas beranda memakai logo pemilik: pasangan memancing, kerang mutiara, dan tulisan "sehati beads". Logo ini menggantikan pita cross-stitch dan judul teks "Sehati Beads". Contoh gelang di bawah judul dihapus.
- Yang dipakai adalah versi logo dari kartu ucapan, gambar pixel hitam-pink. Latar pinknya dibuat transparan supaya menyatu dengan latar putih.
- Versi logo manik berlatar hitam (berpendar) dicoba dulu, tapi ditolak. Di latar putih logo itu tampil sebagai kotak hitam.
- File: `public/brand/logo.webp` (472 × 355 px), dari gambar kiriman pemilik. Kalau ada file asli yang lebih tajam, file ini tinggal diganti.

**[Keputusan pemilik]** Ada tiga pintu: Koleksi, Rakit, dan Couple. Di bawahnya (di-scroll) ada contoh koleksi, cara kerja singkat, dan contoh kartu foto. Antar bagian dipisah sulur cross-stitch.

### 7.2 Koleksi: "Special made by Sehati Beads"

**[Keputusan pemilik, 2026-12-08, menggantikan versi "Beli apa adanya / Remix"]** Koleksi adalah produk jadi buatan Sehati Beads. Desainnya tidak bisa diubah customer.
- Halaman `/koleksi` dibuka dengan **foto header**: beberapa gelang di tempat/stand gelang. Di bawahnya ada daftar produk, **2 produk per baris** [Keputusan pemilik, 2026-12-08]; bagian Koleksi di beranda ikut 2 per baris supaya konsisten (usulan Claude). Tiap produk berisi **foto asli**, nama, harga, dan label "Special made by Sehati Beads". Produk yang memakai manik habis tetap tampil dengan label "sementara habis".
- Halaman detail berisi:
  - foto produk (bisa beberapa, digeser)
  - deskripsi dan harga
  - pilihan **ukuran pergelangan** (chip plus "Ukuran lain")
  - tombol **"Pesan"**, yang lanjut ke kartu packaging (7.6) lalu ke "Desainmu siap"
- Tidak ada Remix dan tidak ada pilihan tali; tali mengikuti desain. Gelang dibuat sesuai ukuran pesanan.
- Customer tetap bisa memilih kartu biasa atau kartu foto.
- **Koleksi couple** adalah produk pasangan: dua gelang dengan foto berdua. Customer memilih ukuran Gelang 1 dan Gelang 2. Pasangannya **tidak** dibuat dengan tukar warna.
- Daftar manik tiap produk tetap dicatat di data (tidak ditampilkan ke customer), dipakai untuk gambar gelang di preview kartu dan lembar produksi.
- Foto: `public/koleksi/header.jpg` untuk header, dan `public/koleksi/<slug>/1.jpg`, `2.jpg`, dst. untuk produk. **[Menunggu data: foto dari pemilik]** Selama foto belum ada, tampil gambar gelang hasil render.

### 7.3 Rakit: tiga pintu masuk ke satu editor

**[Usulan Claude, disetujui pemilik]** Editor tidak pernah dimulai dari gelang kosong.

| Pintu | Isinya | Perkiraan tap sampai gelang jadi |
|---|---|---|
| **Mulai dari inspirasi** (tombol utama) | Pilih dari **desain contoh** (`/rakit/inspirasi`), lalu masuk editor dengan desain itu. Desain contoh terpisah dari koleksi dan bebas diubah. **[Keputusan pemilik, 2026-12-08]** | 3–6 |
| **Bantu aku pilih** | Tiga pertanyaan singkat: vibe (kalem / ceria / couple), warna favorit, nama atau inisial (opsional). Lalu tampil 3 usulan gelang, pilih satu, dan masuk editor. | 5–8 |
| **Rakit dari nol** | Pilih tali dan ukuran, pilih warna dan pola untuk manik dasar, lalu masuk editor | 8–20 |

Sebelum masuk editor lewat pintu mana pun, customer memilih **tali** dan **lingkar pergelangan**. Kalau desain asalnya sudah punya tali, nilainya terisi otomatis dan bisa diganti.
- **[Keputusan pemilik]** Pilihan tali minimal: tali senar dan tali benang, ditambah jenis lain sesuai stok. **[Menunggu data]**
- **[Usulan Claude]** Lingkar pergelangan dipilih dari chip (14–18 cm, ditambah "ukuran lain"). Ada panduan "cara ukur pakai benang".

### 7.4 Editor: dua lapis

**[Usulan Claude, pemilik menyetujui arah ini]** Gelang terdiri dari dua lapis.

**Lapis 1: manik dasar (pengisi).** Manik kecil berjumlah puluhan.
- Tombol **"Isi pola"**: pilih 2–4 warna, lalu pilih pola. Gelang penuh seketika.
- Pola yang ditunjukkan di mockup: Selang-seling (A B A B), Blok (AAAA BBBB), Gradasi, Acak, Fokus tengah.
- Pola **opsional**. Customer tetap bisa mengganti manik dasar satu per satu: tiap tap warna di baki mengganti satu manik (yang dipilih di gelang, atau manik pertama), lalu pilihan pindah ke manik dasar berikutnya. Panjang gelang tidak berubah.

**Tali kosong dan model gelang [Keputusan pemilik, 2026-12-09].** Gelang tidak harus penuh manik. Bagian yang kosong berupa tali polos.
- **"Tali kosong"** jadi salah satu pilihan di baki Dasar, seperti warna. Tap "Tali kosong" mengganti manik yang dipilih dengan potongan tali selebar satu manik dasar, jadi aturan panjang tetap berlaku. Di data, tali kosong adalah item lapis dasar berkategori `tali` tanpa gambar (`src/catalog/sample.ts`). Tampilannya digambar sebagai tali dengan warna tali gelang (`Cord.swatch`).
- **Model gelang**: Penuh manik, Satu blok (sepertiga gelang, manik ngumpul di depan), Tiga titik (3 kelompok kecil berjarak sama), dan Berjarak (satu manik tiap tiga slot). Model menentukan slot mana yang manik dan mana yang tali; pola warna hanya mengisi slot manik. Kumpulan manik pertama selalu berpusat di sambungan, jadi menghadap depan kartu.
- Model dipilih di langkah **Tali & ukuran** pada alur "Rakit dari nol" (bawaan: Penuh manik), dan bisa diganti lagi di **Isi pola** (langkah pertama). Isi pola dibuka dengan model gelang yang sedang diedit, supaya ganti warna tidak diam-diam mengisi tali kosong. Kembali dari editor ke Tali & ukuran lalu mengganti model menyusun ulang manik dasar dengan warna yang sama; hiasan tetap dan bisa di-undo.
- Gelang yang punya tali kosong: saat ukuran diganti atau hiasan ditambah, **tali yang ditambah atau dikurangi dulu**, jadi jumlah manik tetap. Manik baru dikurangi kalau talinya sudah habis.
- **Kosongkan** sekarang mengubah gelang jadi tali polos. Gelang yang cuma tali dianggap kosong: Lanjut dan Lihat 3D nonaktif, dengan alasan "Gelangnya masih kosong. Tambah manik dulu."
- Gelang pasangan: tali kosong tetap di tempatnya, dua warna manik terbanyak yang bertukar. "Bantu aku pilih" tidak pernah memakai tali kosong sebagai warna.
- **[Usulan Claude]** Pembuat gelang dianggap bisa mengunci posisi manik di tali (simpul atau crimp) untuk semua jenis tali. **[Menunggu data: konfirmasi dari pembuat gelang]** Kalau ternyata hanya bisa di tali benang, tali kosong perlu dibatasi per jenis tali.

**Lapis 2: hiasan (bagian kreatif).** Contohnya ikan, huruf, hati, charm, dan manik besar. **[Menunggu data: daftar lengkap dan jumlah jenisnya]**
- Customer menaruh hiasan di posisi mana pun. ~~Tap hiasan, lalu tap titik di gelang.~~ **Keputusan pemilik 2026-12-09:** tap hiasan di baki langsung memasangnya di titik atas gelang, lalu customer menahan dan menyeret hiasan itu muter di lingkaran ke posisi yang diinginkan (dilepas di titik sisip terdekat). Tombol "Pindah" (tap titik di gelang) tetap ada sebagai cara tanpa menyeret. Manik dasar di sekitarnya otomatis bergeser. Deretan hiasan yang menempel di titik bawah (sambungan) digambar berpusat tepat di tengah bawah, jadi misalnya 3 hati yang diseret ke bawah tetap di tengah, tidak menumpuk ke satu sisi.
- **Huruf:** ketik nama atau kata, dan hurufnya masuk berurutan sebagai satu kelompok yang bisa digeser.
- Hiasan yang sudah terpasang bisa dipindah atau dihapus.

**Panjang gelang.** Karena ukuran hiasan berbeda dari manik dasar, gelang dihitung dari **panjang**, bukan jumlah manik. Contoh tampilan: "terisi 14,2 / 16 cm". Setiap jenis manik dan hiasan wajib punya lebar (mm) di data. **[Menunggu data]**

**Aturan panjang [Usulan Claude]:**
- Panjang target = lingkar pergelangan + **kelonggaran per jenis tali**. Kelonggaran disimpan sebagai data tiap tali, karena tali elastis dan tali benang yang diikat butuh kelonggaran berbeda. **[Menunggu data: nilai kelonggaran dari pengalaman pacar pemilik]**
- Customer baru bisa lanjut kalau panjang terisi berada dalam batas toleransi target. Toleransi juga disimpan sebagai data, dengan nilai awal ±3 mm.
- Kalau hiasan membuat gelang melebihi panjang, manik dasar dikurangi otomatis. Kalau gelang tetap terlalu panjang meski manik dasar sudah habis, tampil peringatan dan hiasan terakhir tidak bisa ditambahkan.
- Saat ukuran pergelangan diganti (termasuk memesan koleksi di ukuran lain), **hanya manik dasar** yang ditambah atau dikurangi mengikuti polanya. Posisi hiasan relatif tetap.

**Stok [Usulan Claude]:**
- Setiap jenis manik dan hiasan punya status "tersedia" atau "habis". Yang habis tetap tampil dalam keadaan abu-abu dengan label "habis" dan tidak bisa dipilih. Desain koleksi yang memakai manik habis ditandai "sementara habis".
- Stok **tidak** berkurang otomatis, karena pesanan baru pasti setelah dikonfirmasi di WhatsApp. Admin mengubah status secara manual.

**Alat lain:** Undo, Kosongkan, dan indikator panjang. Preview gelang selalu terlihat di bagian atas layar HP, dan baki pilihan manik ada di bawah.

**Lihat 3D [Keputusan pemilik, 2026-12-09]:** gelang tetap diedit di pratinjau 2D (mudah ditap dan ringan). Tombol **"3D"** di kiri atas pratinjau membuka lembar "Gelang 3D": gelang yang sedang diedit tergeletak dan berputar pelan, dan customer bisa menggeser untuk memutarnya. Tombol nonaktif bila gelang kosong. File 3D baru diunduh saat tombol ditekan. Gelang 3D hanya ada di editor, tidak di koleksi atau "Desainmu siap". Pilihan lain yang tidak dipilih pemilik: editor 3D penuh (manik kecil susah ditap saat gelang bisa diputar) dan pratinjau 3D yang selalu tampil (berat di HP).

**Tampilan manik [Keputusan pemilik, 2026-12-09]:** manik di baki, gelang 2D (editor dan koleksi), dan kartu memakai bentuk dan bahan yang sama dengan animasi 3D. **[Usulan Claude]** Supaya tetap ringan di HP, three.js tidak dijalankan per manik. Tiap jenis manik dirender sekali menjadi gambar (`scripts/render-manik-3d.mjs` → `public/beads/3d/<id>.webp`) dari model dan cahaya yang sama. Render ulang setiap manik di katalog berubah. Gambar ini sementara sampai foto manik asli dari pemilik ada (bagian 9).

### 7.5 Jalur couple

**[Keputusan pemilik: opsi A]** Satu orang merakit dua gelang.
1. Rakit gelang pertama di editor yang sama (lewat salah satu dari tiga pintu).
2. Tombol **"Buat pasangannya"** menyalin desain dengan warna ditukar. Contohnya pink-putih menjadi putih-pink. Kelompok huruf bisa diganti, misalnya ke inisial pasangan.
3. Gelang kedua bisa diedit bebas di editor.
4. Kartu packaging berisi **dua gelang** pada satu kartu foto.

Ukuran pergelangan diisi terpisah untuk tiap gelang.

Jalur ini untuk gelang rakitan sendiri. Couple dari koleksi memakai produk pasangan jadi (7.2), tanpa "Buat pasangannya".

### 7.6 Kartu packaging

**[Keputusan pemilik]** Gelang dijual tergantung pada kartu. Customer bisa memilih kartu custom dengan foto sendiri.
- Pilihan: **Kartu biasa** atau **Kartu foto**.
- **Kartu biasa [Keputusan pemilik, 2026-12-08]:** desain bawaan dari pemilik. Kartu pink dengan lubang gantung, logo sehati beads, dan tulisan "Thank you for supporting our little dream. Hope this little treasure makes you smile!". Gambar ada di `public/kartu/kartu-biasa.webp`, dipotong dari `assets/kartu/kartu-biasa-sumber.jpg`. Kartu biasa tidak bisa dikustom dan tidak punya tulisan custom.
  - Gelang dililit lewat **dua takik V** di sisi kiri dan kanan. Dari depan hanya tampil **separuh gelang**, yang melengkung ke bawah karena gravitasi.
  - **[Keputusan pemilik, 2026-12-08]** Gelang tergantung **di bawah logo "sehati beads" dan di atas tulisan "Thank you…"**. Karena itu takik dipindah ke celah tersebut: ujungnya di y 790 dari 1297 px. **Kartu fisik harus dipotong di tinggi yang sama.** Gambar diproses ulang dengan `scripts/proses-kartu-biasa.py`.
  - **[Keputusan pemilik, 2026-12-09]** Di pratinjau, **semua ukuran gelang punya lengkung yang sama**: tidak ada yang menggantung terlalu dalam, tidak ada yang tertarik lurus. Titik terendahnya ada di tengah celah antara logo dan tulisan "Thank you…" (≈ 5,7 mm di bawah takik, dihitung dari gambar kartu; angkanya `KARTU_BIASA.sagMm`).
  - Bentuk lengkungnya tetap kurva tali menggantung (catenary) dari takik ke takik dengan kedalaman tetap itu. Setengah gelang direntangkan atau dirapatkan supaya pas di busur tersebut, dan ukuran manik ikut diskalakan. Gelang pendek tampil dengan manik sedikit lebih besar, gelang panjang dengan manik sedikit lebih kecil. Manik selalu bersambung dari takik ke takik.
  - Gelang yang punya tali kosong: talinya digambar dari takik ke takik di bawah manik, dengan warna tali gelang. Tanpa hiasan, yang menghadap depan adalah kumpulan manik dasarnya (bukan tali kosong). Model Tiga titik hanya memperlihatkan satu kelompok di depan; dua lainnya ada di sisi belakang kartu.
  - **[Usulan Claude]** Bagian yang menghadap depan dipusatkan pada hiasan (huruf dan charm, dibobot lebarnya). Nama di sambungan berarti nama di depan. Tanpa hiasan, sambungan ada di depan.
  - Couple: dua gelang di satu kartu lewat takik yang sama. Satu gelang sedikit di atas ujung V dan satu sedikit di bawah, berjarak setengah manik dasar terbesar.
  - **[Menunggu data]** Lebar kartu asli. Sementara dipakai 9 cm; angkanya ada di `KARTU_BIASA.widthMm` (`src/card/config.ts`). File desain asli beresolusi tinggi dibutuhkan untuk cetak.
- **Kartu foto [Keputusan pemilik, 2026-12-08]:** desainnya terpisah dari kartu biasa dan **[Menunggu data: desain dari pemilik]**. Sementara memakai tata letak lama: foto bulat, gelang tergantung dari lubang, dan teks pendek opsional seperti "Raka & Nara". Unggah foto PNG/JPG.
- **Preview langsung:** gelang (atau dua gelang untuk couple) tampil di kartu persis seperti yang akan diterima.
- **[Usulan Claude]** Foto di-crop di dalam bingkai kartu, dengan geser dan zoom sederhana. Ukuran file dibatasi dan foto dikompres di HP sebelum diunggah. Foto beresolusi asli tetap disimpan untuk dicetak.
- **[Menunggu data]** Ukuran kartu fisik dan posisi lubang gantungan. Pemilik sudah punya printer.

### 7.7 Animasi "sedang dikemas"

**[Keputusan pemilik, 2026-12-10] Animasi 3D diganti video AI.** Pemilik membuat video baru (realistis, kamera diam): maid kecil menurunkan kartu putih polos yang digantung tali tipis ke pouch berdepan bening, tali diputus, lalu zip ditutup. Kartu biasa berisi gelang customer ditempel di atas kartu putih itu, jadi di akhir video gelang customer terlihat utuh di dalam pouch. Poin 3D di bawah tidak berlaku lagi, kecuali yang disebut di sini.
- Video 8 detik, 768 × 1344, tanpa suara, dikompres ke H.264 (sekitar 780 KB) di `public/kemas/kemas.mp4`, dengan frame pertama sebagai poster (`kemas-awal.webp`).
- Posisi kartu putih diukur per frame (24 fps) dari videonya dan disimpan di `src/kemas/video.ts`. **Kalau videonya diganti, ukur ulang.**
- Kartu digambar dengan *multiply* di atas kartu putih: warnanya utuh, sedangkan tangan maid, tali, zip, dan kilap plastik yang ada di depannya tetap terlihat. Garis potong, takik, dan cincin lubang dari file desain kartu disembunyikan, jadi lubang yang tampak adalah lubang asli di video (tempat tali masuk).
- Kartu putih di video sedikit lebih tinggi (416 × 433 px) daripada kartu asli. Sisa bawahnya diisi warna dasar kartu.
- Tetap: hanya kartu biasa, penuh hanya untuk item pertama dalam satu kunjungan, tombol "Lewati", teks yang sama, jeda 1,2 detik setelah selesai lalu ke "Desainmu siap", dan "kurangi gerakan" langsung ke "Desainmu siap".
- Video yang gagal dimuat atau ditolak diputar otomatis (misalnya mode hemat daya iPhone) langsung ke "Desainmu siap".
- Video diunduh lebih dulu saat customer di langkah kartu (menggantikan pemuatan file 3D).

**[Keputusan pemilik, 2026-12-09]** Video AI (opsi A) diganti animasi 3D yang dibuat kode (three.js). Video tangan sebelumnya ditunda karena gelangnya terlihat "kaya hantu".
- Kartu biasa berisi gelang customer turun masuk **pouch zip**, zip menutup dari kiri ke kanan, lalu pouch berputar sekali memamerkan kilapnya.
- Pouch meniru kemasan pemilik: pouch zip dengan lubang gantung bulat di atas. **Depan plastik bening** (kartu terlihat dari luar), **belakang holografik**.
- Kartu berhenti **di tengah ruang pouch**, di antara segel bawah dan zip, bukan di dasar (keputusan pemilik setelah melihat contoh).
- Diputar otomatis tanpa suara, sekitar 8 detik, dengan tombol "Lewati". Teks: "Gelangmu sedang dikemas dengan cinta…". Setelah selesai, lanjut sendiri ke "Desainmu siap".
- Diputar setelah langkah kartu, sebelum "Desainmu siap" (halaman `/kemas`). Animasi penuh cuma untuk item pertama dalam satu kunjungan. Untuk item berikutnya, cuma ada transisi singkat dengan animasi jahit pita.
- **[Usulan Claude]** Hanya untuk **kartu biasa**. Kartu foto langsung ke "Desainmu siap" sampai desain kartu foto ada.
- **[Usulan Claude]** Plastik bening dibuat dari pantulan yang ditambahkan di atas isi pouch, bukan efek tembus cahaya (transmission). Transmission membuat kartu di dalam terlihat buram dan lebih berat di HP.
- **[Usulan Claude]** File 3D (sekitar 425 KB) dimuat lebih dulu saat customer di langkah kartu, dan hanya diunduh di sana dan di `/kemas`. Halaman lain tetap 2D.
- **[Usulan Claude]** Kalau browser tidak bisa WebGL, atau customer memilih "kurangi gerakan" di HP, animasi dilewati dan langsung ke "Desainmu siap".
- **[Usulan Claude]** Semua manik memakai permukaan satin (mutiara) sampai ada data bahan per manik.
- **[Menunggu data]** Ukuran pouch asli. Sementara 11 × 16 cm; angkanya ada di `POUCH` (`src/card/config.ts`).

### 7.8 Desain siap, keranjang, dan pesan

**[Keputusan pemilik, 2026-12-09] Tahap pertama: pesan langsung lewat WhatsApp, tanpa keranjang.** Alur lengkap di bawah (kode desain, keranjang, kode pesanan, halaman pesanan dengan foto kartu) ditunda.
- Layar "Desainmu siap" punya tombol **"Pesan via WhatsApp"** yang membuka chat ke nomor admin (`src/order/config.ts`) dengan teks otomatis: asal desain (koleksi, inspirasi, Bantu aku pilih, atau rakit sendiri), tali, ukuran, model gelang kalau ada tali kosong, hiasan (huruf dibaca sebagai kata), jenis kartu, dan **link desain**.
- **Link desain** (`/desain#…`) menyimpan seluruh desain di dalam link itu sendiri: tali, ukuran, urutan manik (deretan yang sama diringkas), dan jenis kartu. Bagian setelah `#` tidak pernah dikirim ke server. Hanya huruf kecil, angka, dan `- . , : !`, supaya link tidak rusak oleh format teks WhatsApp. Link yang rusak atau memakai manik yang sudah tidak ada di katalog ditolak dengan penjelasan.
- Halaman **/desain** untuk admin berisi gambar gelang, **urutan manik bernomor** mulai dari simpul (tali kosong berurutan jadi satu baris tanpa nomor, dengan panjangnya), jumlah per jenis manik plus total tali kosong, dan pratinjau kartu biasa. Halaman ini tidak diindeks mesin pencari.
- Kartu foto: fotonya tidak ikut di link. Pesan WhatsApp menulis "fotonya aku kirim di chat ini", dan layar "Desainmu siap" mengingatkan customer untuk mengirim foto di chat.

**[Keputusan pemilik, 2026-12-09] Link pendek.** Link `/desain#…` terlalu panjang di chat, jadi pesan WhatsApp memakai **link pendek** `/d/<id>` (contoh `/d/x7k2qp9a`).
- Layar "Desainmu siap" mengirim kode desain ke `POST /api/desain`. Server mengecek kodenya bisa dibaca halaman admin, lalu menyimpannya di satu tabel Supabase `desain` (`id`, `kode`, `dibuat`). Tabelnya memakai row level security tanpa policy, jadi hanya kunci rahasia server yang bisa membaca dan menulis.
- `id` = 8 huruf/angka dari SHA-256 kode desainnya. Desain yang sama selalu dapat id yang sama, jadi menyimpan ulang tidak menambah baris. Kalau id ternyata sudah dipakai desain lain, server menolak dan halaman memakai link panjang.
- Link panjang `/desain#…` tetap ada sebagai **cadangan**: dipakai selama link pendek belum jadi, dan kalau Supabase belum diatur atau gagal. Pesanan tidak pernah terhambat oleh database.
- Halaman `/d/<id>` menampilkan isi yang sama dengan `/desain` (tidak diindeks). id yang tidak ada menampilkan halaman tidak ditemukan.
- **Gambar pratinjau link** (`opengraph-image`, 1200×630): gelang digambar dari warna manik (liontin hati dan bintang sesuai bentuknya, huruf sebagai kotak berhuruf), plus tali, ukuran, model, dan jumlah manik. Gambar manik `.webp` tidak didukung pembuat gambar ini. WhatsApp menampilkan gambar ini di bawah link; `wa.me` sendiri tetap tidak bisa melampirkan gambar.
- Pengaturan: `SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` (atau `SUPABASE_SECRET_KEY` format baru) di environment variables Vercel, tidak berawalan `NEXT_PUBLIC_`. SQL tabelnya, termasuk `grant select, insert … to service_role` yang wajib di project Supabase baru, ada di komentar `src/order/store.ts`. `SUPABASE_URL` diisi Project URL saja, tanpa `/rest/v1`. Aktif di production sejak 2026-12-10.
- Satu gelang (atau satu paket couple) per pesan. Keranjang untuk beberapa gelang sekaligus menyusul.
- ~~Harga dan ongkir tetap dikonfirmasi admin di chat.~~ Diganti oleh harga dan checkout Shopee di bawah.

**[Keputusan pemilik, 2026-12-10] Harga dan checkout di Shopee.** Harga tampil di website, pembayaran lewat Shopee supaya pembeli dapat gratis ongkir.
- **Aturan harga:** harga tetap per model gelang (Penuh manik, Satu blok, Tiga titik, Berjarak), ditambah biaya tiap hiasan. Huruf dihitung per huruf. Hiasan yang punya `priceIdr` sendiri di katalog memakai harganya. Couple = dua gelang dijumlah. Kartu foto bisa diberi biaya (sekarang 0). Koleksi yang punya `priceIdr` memakai harga koleksinya; yang belum, harganya dihitung dari desainnya.
- Semua angka ada di satu file, `src/order/harga.ts`. **[Menunggu data]** Harga model masih `null` sampai pemilik memberi daftar harga asli, jadi semua halaman menampilkan "harga dikonfirmasi admin". **[Keputusan pemilik, 2026-12-10]** Harga contoh (model Rp10.000, hiasan Rp3.000) tidak boleh tampil di production; angka itu hanya dipakai tes.
- Harga tampil di kartu dan detail koleksi, di editor (baris "Harga gelang" atau "Harga sepasang" di atas tombol Lanjut), di layar "Desainmu siap" (rincian dan total), di pesan WhatsApp (`Total: Rp…` dan `Kode desain: …`), dan di halaman admin `/desain` dan `/d/<id>` (rincian dan total harga). Ongkir dan promo gratis ongkir mengikuti Shopee.
- **Dua langkah setara di layar "Desainmu siap":** (1) **Konfirmasi desain** lewat WhatsApp, (2) **Checkout di Shopee**. **[Usulan Claude, disetujui 2026-12-10]** Gerbang lunak: sebelum tombol WhatsApp diketuk, tombol WhatsApp yang utama dan tombol Shopee bergaris dengan catatan "Checkout setelah admin oke di WhatsApp ya." Setelah WhatsApp diketuk (diingat di `sessionStorage` per desain), tombol Shopee jadi utama.
- **Kode desain** = id link pendek dalam huruf besar (contoh `X7K2QP9A`). Pembeli menyalinnya ke catatan pesanan Shopee supaya admin bisa mencocokkan pesanan Shopee dengan desain. `/d/<id>` menerima huruf besar maupun kecil. Kalau link pendek gagal dibuat, pembeli diminta menulis nomor WhatsApp-nya di catatan pesanan.
- Link toko ada di `SHOPEE_URL` (`src/order/config.ts`). **[Menunggu data]** Selama masih `null`, layar menulis "Link toko Shopee menyusul." Struktur varian listing Shopee (satu varian per harga?) juga menunggu pemilik.

**[Keputusan pemilik]** Satu pesanan bisa berisi lebih dari satu gelang. Pacar pemilik sudah sering mendapat pembeli yang membeli beberapa gelang sekaligus.

Istilah:
- **Item** adalah satu desain di kartunya sendiri. Bisa berupa gelang koleksi (apa adanya atau remix), gelang custom, atau satu paket couple (dua gelang di satu kartu).
- **Pesanan** adalah kumpulan item yang dikirim bersama ke WhatsApp.

Alur:
1. Setelah langkah kartu, item disimpan ke database dengan **kode desain** unik (format contoh `SB-0421`) dan masuk keranjang.
2. Layar **"Desainmu siap!"** berisi pita, kode desain, gambar gelang di kartu, dan rincian (tali, ukuran, hiasan, kartu). Ada tombol **"Download PNG"**: gambar gelang di kartu dengan pita dan nama brand, siap untuk story IG.
3. Dari layar itu ada dua pilihan: **"Tambah gelang lagi"** (kembali ke beranda) atau **"Lihat keranjang"**.
4. **Keranjang** menampilkan semua item dengan gambar kecil, rincian, dan harga per item. Item bisa dihapus atau diedit (membuka editor dengan desain itu). Total harga tampil kalau data harga sudah ada. Sebelum itu tampil "harga dikonfirmasi admin".
5. Tombol **"Pesan via WhatsApp"** membuat **pesanan** dengan kode sendiri (format contoh `PS-0107`), lalu membuka WhatsApp ke nomor admin dengan teks otomatis:
   ```
   Halo Sehati Beads! Aku mau pesan PS-0107 (3 item)
   1. SB-0421 · Custom · 16 cm · kartu foto
   2. SB-0422 · Koleksi "Peony" · 15 cm · kartu biasa
   3. SB-0423 · Couple · 16 & 18 cm · kartu foto
   Total: Rp …
   Lihat pesanan: <domain>/p/<id-acak>
   ```
6. Pembayaran dan ongkir diurus admin di WhatsApp (QRIS/transfer).

**[Usulan Claude]** Isi keranjang disimpan di browser customer, jadi tetap ada kalau halaman ditutup lalu dibuka lagi di HP yang sama. Desain dan foto kartu sudah tersimpan di database sejak langkah 1.

### 7.9 Halaman pesanan dan lembar produksi (untuk admin)

**[Usulan Claude]** Link di pesan WhatsApp membuka halaman pesanan.
- Untuk umum, halaman itu menampilkan preview semua gelang **tanpa foto kartu**.
- Admin yang sedang login melihat **satu lembar produksi per item**, plus ringkasan pesanan di atas (jumlah item dan total kebutuhan tiap jenis manik untuk seluruh pesanan). Isi lembar produksi tiap item:
  - gambar gelang dan kartu;
  - **urutan manik bernomor** dari 1 sampai akhir, dengan nama dan foto tiap manik;
  - jumlah per jenis manik (daftar ambil stok);
  - tali dan ukuran;
  - **foto kartu resolusi penuh** dengan tombol unduh atau cetak.
- Lembar produksi rapi saat dicetak di kertas A4.
- Untuk couple, satu halaman berisi dua gelang.

### 7.10 Pengelolaan data oleh pemilik

**[Usulan Claude]** Fase awal tidak punya panel admin khusus. Katalog manik, hiasan, tali, dan koleksi disimpan sebagai data di Supabase dan diisi lewat dashboard Supabase atau file data. Kalau nanti dibutuhkan, panel admin sederhana bisa ditambah.

## 8. Privasi dan keamanan

- Link pesanan memakai ID acak yang panjang dan susah ditebak, bukan nomor urut. Kode `SB-xxxx` dan `PS-xxxx` cuma untuk komunikasi.
- Foto kartu disimpan di bucket **privat**. Foto hanya bisa diakses admin yang login atau lewat link bertanda tangan (signed URL) yang berlaku sementara.
- Halaman pesanan publik tidak pernah menampilkan foto kartu customer.
- Unggahan dibatasi pada tipe gambar dan ukuran maksimum.

**Status dan masa simpan [Usulan Claude]:**
- Setiap desain punya status `draf`, `dipesan`, atau `selesai`. Desain otomatis menjadi `dipesan` saat masuk ke pesanan lewat tombol "Pesan via WhatsApp". Admin menandai seluruh pesanan sebagai `selesai` dengan satu tombol di halaman pesanan.
- Foto kartu disimpan dalam resolusi cukup untuk dicetak, dengan sisi terpanjang maksimum 2500 px, bukan file asli mentah.
- Desain berstatus `draf` beserta fotonya **dihapus otomatis setelah 30 hari**. Desain `selesai` dihapus fotonya 90 hari setelah selesai, sedangkan data desainnya tetap disimpan. Pembersihan berjalan lewat tugas terjadwal harian.
- Admin dan halaman 7.10 perlu satu aksi kecil: mengubah status desain dan status stok.

## 9. Data yang ditunggu dari pemilik

**[Menunggu data]** Diserahkan setelah alur disetujui.

1. **Foto manik dan hiasan**, satu biji per jenis, diletakkan di `assets/beads/`:
   - Cahaya sama untuk semua foto (cahaya jendela siang hari, tanpa flash).
   - Kamera tegak lurus dari atas, latar polos kontras, dan jarak kamera sama untuk semua foto. Lebih baik ada penggaris di foto.
   - Hiasan berbentuk (ikan, huruf) difoto dalam posisi tegak/standar.
   - **[Usulan Claude]** Pemilik cukup menyerahkan foto mentah. Penghapusan latar, crop, dan penyamaan skala (mm ke piksel, memakai penggaris dan ukuran di data) dikerjakan lewat skrip pengolahan aset yang menjadi bagian dari pekerjaan builder. Hasilnya dicek pemilik.
2. **Data per jenis:** nama, kategori (dasar/hiasan), lebar atau diameter (mm), bahan, harga, dan stok.
3. **Tali:** jenis, warna, dan foto sepotong tali.
4. **Kartu:** ukuran fisik, posisi lubang, dan desain kartu biasa.
5. **Koleksi siap pakai:** daftar desain awal beserta nama dan harga.
6. **Pouch kemasan:** ukuran (lebar × tinggi) dan foto depan-belakang.
7. **Nomor WhatsApp admin**: 0815-3540-0881, diterima 2026-12-09 dan disimpan di `src/order/config.ts`. **[Menunggu data]** Nama domain, kalau sudah dipilih.
8. **Aturan harga.** Diputuskan 2026-12-10: harga paket per model ditambah biaya per hiasan (lihat 7.8). **[Menunggu data]** Angka asli per model, biaya hiasan (dan pengecualiannya), harga couple kalau bukan dijumlah, biaya kartu foto, serta link toko dan struktur varian Shopee.

## 10. Keputusan untuk builder

- Struktur kode dan pembagian komponen.
- Cara menggambar gelang (DOM/CSS atau Canvas), asalkan ringan di HP, foto manik tajam, dan PNG bisa diekspor.
- Algoritma penempatan manik di lingkaran berdasarkan lebar masing-masing.
- Detail logika "tukar warna" untuk pasangan couple.
- Isi persis pertanyaan "Bantu aku pilih" dan cara membuat 3 usulan.
- Skema database detail, mengikuti kebutuhan bagian 7.8–7.10 dan 8 (pesanan berisi banyak item, item berisi satu atau dua gelang).
- Cara admin login (cukup satu akun admin).
- Memakai data contoh sampai data asli tersedia.

## 11. Referensi mockup

Mockup yang ditunjukkan ke pemilik selama diskusi tersimpan di `.superpowers/brainstorm/319-1796641616/content/`:
- `visual-style-v5.html`: tiga versi minimalis. Pemilik memilih opsi "pita saja".
- `visual-style-v3.html`: ornamen lengkap mengikuti referensi pemilik. Ditolak sebagai tampilan beranda karena terlalu ramai, tapi gaya jahitannya disetujui.
- `alur-v1.html`: enam layar HP dari beranda sampai pesan via WhatsApp. Ini dibuat sebelum jalur couple dan tiga pintu ditambahkan.
- `isi-pola.html`: demo interaktif "Isi pola".
