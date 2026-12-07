# Desain: perombakan porto menjadi "terbang bersama rumah"

Tanggal: 7 Desember 2026 · Branch: `redesign` · Status: menunggu persetujuan Ivan

## Maksud

Ivan ingin siapa pun yang membuka portonya langsung terkesan: layar pertama harus terasa seperti lukisan latar anime yang hidup, bukan template portofolio. Isinya tetap sama (hero, projects, skills, experience, education, awards, connect); yang dirombak adalah tampilan, susunan, dan interaksinya.

Situs lama terasa berat. Penyebabnya terukur: tiga latar shader WebGL (`components/ui/shader-background.tsx`, dipakai di hero, projects, skills) yang menggambar ulang sampai 2 juta piksel 60 kali per detik saat terlihat, ditambah sekitar 4 MB foto yang tidak dikecilkan karena `output: "export"` dengan `images.unoptimized`. Versi baru harus terasa ringan di laptop biasa dan HP kelas menengah.

## Sasaran, bukan sasaran, dan anti-sasaran

**Sasaran**
- Layar pertama memukau: langit, rumah terbang di atas pulau batu, padang bunga yang bergoyang, dalam selera `taste/ghibli-daylight`.
- Scroll menjadi satu cerita: rumah lepas landas, terbang di atas awan, turun, lalu mendarat. Setiap section adalah satu titik di perjalanan itu.
- Hidup dengan animasi terbatas ala anime (sekitar 12 gambar per detik), bukan animasi 60 fps yang licin.
- Versi malam lengkap: langit berbintang, bulan, jendela menyala, kunang-kunang.
- Recruiter tetap bisa memindai isi (siapa, proyek apa, pengalaman apa, cara menghubungi) dalam sekitar 30 detik.

**Bukan sasaran**
- Mengubah isi `lib/data.ts` (teks, proyek, pengalaman). Perombakan ini soal tampilan.
- Foto Ivan bersama teman-teman. Tidak dipakai di halaman untuk sekarang; berkasnya tetap di `public/photos`.
- Halaman tambahan, blog, atau CMS.

**Anti-sasaran** (gagal walaupun secara teknis jalan)
- Terasa lag: patah saat dibuka, saat scroll, atau saat ganti siang/malam.
- Isi sulit dibaca karena tertimpa lukisan.
- Meniru aset Ghibli: kastil Howl, karakter, logo, atau gambar mereka. Yang diambil hanya rasa (palet, cahaya, tekstur).
- Terlihat seperti ilustrasi vektor yang flat.
- Scroll-jacking: scroll tidak boleh dibajak atau diperlambat; halaman bergerak sejauh roda/jari menggerakkannya.

## Batasan

- Next.js 16.2.9 dengan `output: "export"`, Tailwind v4, deploy Vercel dari `main`. Tidak ada server; semua lukisan dibuat di browser.
- Tanpa WebGL dan tanpa library 3D. Canvas 2D, CSS, dan SVG saja.
- Anggaran performa (diukur di Chrome, laptop Ivan dan HP mid-range via throttling 4× CPU):
  - satu tugas main-thread terpanjang di bawah 50 ms, termasuk saat halaman dibuka dan saat ganti mode
  - redraw animasi hidup di bawah 4 ms per frame pada 12 fps
  - JavaScript lukisan dan animasi total di bawah sekitar 30 KB gzip
  - target Lighthouse mobile Performance minimal 90
  - canvas lembut (langit, awan, padang) di 1×; pulau dan rumput depan maksimal 1,5×
- Aksesibilitas: semua isi adalah teks DOM sungguhan; kontras minimal WCAG AA; fokus keyboard terlihat; `prefers-reduced-motion` mematikan semua gerak dan menampilkan adegan diam.
- Commit tanpa trailer atribusi Claude (aturan repo Ivan).

## Pendekatan yang dipertimbangkan

### Sumber lukisan

| Cara | Plus | Minus |
|---|---|---|
| **1. Dilukis oleh kode (dipilih)** | Semua bisa bergerak; mode malam tinggal ganti cahaya pada adegan yang sama; file kecil; tajam di layar apa pun; sekaligus memamerkan kemampuan programmer | Ada batas kualitas; butuh iterasi supaya tidak flat |
| 2. Gambar lukisan berlapis (PNG/WebP) | Kualitas lukisan tertinggi | Butuh ilustrator atau AI; gambar AI bergaya Ghibli berisiko dinilai negatif; semua gambar perlu versi malam; animasi terbatas |
| 3. Campuran | Kualitas lukisan di latar diam | Masalah sumber gambar sama dengan cara 2 |

Ivan memilih cara 1 setelah melihat percobaan `taste/ghibli-daylight/spike-hero.html`, yang membuktikan rasanya cukup "anime" dan biayanya kecil: redraw sekitar 2,6 ms per frame, potongan lukis terpanjang sekitar 40 ms.

### Alur cerita scroll

| Cara | Keterangan |
|---|---|
| **A. Terbang bersama rumah (dipilih)** | Hero tetap seperti percobaan. Saat scroll, kamera ikut naik ke atas awan (projects), lalu turun ke padang (skills), menyusuri jalan setapak (experience, education, awards), dan mendarat (connect). |
| B. Hero mulai dari ketinggian | Hero tanpa padang; padang baru muncul di akhir. Lebih murni "langit ke tanah", tapi kehilangan padang bergoyang di layar pertama yang Ivan suka. |

Layout keseluruhan juga sudah dipilih: arah A "perjalanan dari langit ke tanah", di atas B (buku cerita per bab) dan C (hanya hero yang dilukis).

## Desain

### Peta perjalanan

```
 ┌───────────────────────────────┐
 │ 1. HERO          (sticky)     │  padang, rumah terbang, nama
 │    lepas landas saat scroll   │  padang turun menjauh, awan naik
 ├───────────────────────────────┤
 │ 2. DI ATAS AWAN  → projects   │  lautan awan di bawah, langit tinggi
 │    proyek = pulau melayang    │
 ├───────────────────────────────┤
 │ 3. MENEMBUS AWAN → skills     │  dinding awan, lalu padang dari atas
 │    skill = petak bunga        │
 ├───────────────────────────────┤
 │ 4. JALAN SETAPAK → experience │  jalan berkelok menembus padang
 │    education, awards          │  tiap peran = batu/papan penunjuk
 ├───────────────────────────────┤
 │ 5. MENDARAT      → connect    │  rumah yang sama, sudah di tanah
 │    pintu = kontak utama       │  footer di bawah rumput
 └───────────────────────────────┘
   rumah pendamping: kecil, di tepi kanan, turun mengikuti scroll (2 sampai 4)
```

### Sistem adegan (dipakai semua section)

- **Lapisan diam dilukis sekali** ke canvas, per mode (siang/malam), dan hanya saat section-nya berada dalam jarak satu layar dari viewport. Lapisan yang tidak tampil di-`visibility: hidden` supaya tidak membebani GPU.
- **Penjadwal lukis**: setiap lapisan adalah satu tugas, dijalankan di `requestIdleCallback`, sehingga tidak ada tugas panjang. Siang dilukis duluan; malam disiapkan di belakang tepat setelahnya, jadi tombol mode langsung bereaksi. Gradien CSS tampil instan sebagai frame pertama, lalu tiap lapisan fade-in.
- **Animasi hidup** (rumput, bunga, kincir, asap, air terjun) digambar ulang pada 12 fps di satu canvas per section, hanya untuk section yang terlihat, dan berhenti saat tab tidak aktif.
- **Gerak murah lewat CSS**: awan jauh bergeser, pulau naik-turun, burung, kunang-kunang, bintang berkelip.
- **Gerak terkait scroll**: transform pada lapisan yang sudah dilukis (parallax), memakai CSS scroll-driven animations bila didukung, dengan fallback handler scroll yang di-throttle ke `requestAnimationFrame`. Tidak ada lukis ulang saat scroll.
- **Kuas bersama** (dari canvas taste dan percobaan): `cloud`, `meadow`, `grain`, `cottage`/pulau, `sky`, `streaks`. Ini menjadi satu modul `lib/paint/` yang diuji secara visual lewat halaman canvas.
- Semua acak memakai seed tetap, jadi adegan sama di setiap kunjungan dan sama antara siang dan malam.

### 1. Hero: lepas landas

- Frame awal persis seperti `spike-hero.html`: langit, awan, pulau batu dengan rumah, menara, kincir, padang bergoyang, nama, tagline, dan dua tombol (View projects, Download CV).
- Hero adalah panggung sticky sekitar 180vh (sekitar 130vh di HP). Selama sekitar 80vh scroll pertama, padang dan rumput depan turun lebih cepat dari langit, awan bank naik, langit bergeser ke palet "di atas awan", dan pulau naik sedikit sambil mengecil, lalu diserahkan ke rumah pendamping.
- Teks hero memudar dan bergeser naik saat lepas landas.

### 2. Projects: di atas awan

- Latar: langit tinggi yang lebih terang di bawah, dengan lautan puncak awan yang tersinari di bagian bawah section.
- Setiap proyek adalah kartu awan (`#fefff9`, radius 24, bayangan `0 18px 40px rgba(34,64,83,.14)`) yang duduk di atas pulau batu kecil yang dilukis dengan seed berbeda. Pulau-pulau tersusun zig-zag dua kolom di desktop dan satu kolom di HP, masing-masing naik-turun pelan dengan fase berbeda.
- Hi-Fi (featured) mendapat pulau terbesar. Maskot (robot Hi-Fi, macaw Talk-Active) berdiri di pulau, di luar kartu. Logo app tetap di samping judul.
- Isi kartu sama dengan sekarang: judul, deskripsi, tag, link (ikon GitHub di kanan, link web dengan panah).
- `CardStack` (deck yang bisa digeser) diganti oleh pulau-pulau ini.

### 3. Skills: menembus awan ke padang

- Transisi: dinding awan tebal yang dilalui kamera saat scroll (lapisan awan dengan parallax berbeda), lalu padang terlihat dari atas dengan cahaya sore.
- Setiap `skillGroup` adalah satu petak bunga dengan nama kategori. Setiap item adalah tag berbentuk pill dengan warna dari palet bunga, dengan teks tinta di atas warna pucat supaya lolos kontras.
- Petak bunga di sekitarnya bergoyang memakai sistem rumput yang sama.

### 4. Experience, education, awards: jalan setapak

Diubah setelah ulasan Ivan (7 Desember 2026): dari tampak atas menjadi perspektif satu titik setinggi mata, supaya cerita turun dari langit lengkap sampai berjalan di tanah.

- Latar sticky setinggi layar: langit di atas cakrawala (36% tinggi layar), jalan tanah menyempit ke titik hilang, padang bunga yang mengecil ke kejauhan, dan rumah yang sudah mendarat kecil di titik hilang.
- Batu-batu jalan digambar ulang sesuai posisi scroll, jadi terasa berjalan mendekat. Dengan reduced motion, batunya diam.
- Setiap bagian dibuka papan judul besar di tengah jalan (Fraunces 56 px, plus satu baris jumlah dan rentang tahun): papan kayu untuk Experience, tonggak batu untuk Education, bendera atap untuk Awards.
- Kartu pengalaman muncul bergantian di kiri dan kanan jalan. Judul "The Journey" ada di kartu awan karena langit di belakangnya berubah dari biru tua ke cakrawala pucat saat di-scroll.
- Rumah pendamping mengecil ke cakrawala saat Journey dimulai, lalu menghilang. Rumah di titik hilang adalah rumah yang sama.

Sambungan antar section besar (hero ke Projects, Projects ke Skills, Skills ke Journey, Journey ke Connect): section berikutnya naik 200 px menimpa sambungan, bagian atasnya transparan, dan satu deret awan atau kabut utuh menutupi sambungan, sehingga tidak ada tepi kanvas yang tampak sebagai garis.

### 5. Connect: mendarat

- Rumah yang sama dengan hero, kini berdiri di padang. Batu pulaunya tertanam di tanah, kincir masih berputar, asap masih naik.
- Pintu rumah adalah aksi utama: "Say hello", membuka `mailto:` email Ivan. Di sampingnya ada kotak surat kayu berisi email, telepon, GitHub (dan LinkedIn bila diisi), serta Download CV.
- Footer berada di bawah garis rumput, kecil, dengan tinta di atas tanah gelap.

### Rumah pendamping

- Versi kecil rumah terbang, `position: fixed` di sekitar 8% dari tepi kanan, terlihat dari akhir hero sampai awal connect. Posisi vertikal dan skalanya mengikuti kemajuan scroll di jalur yang telah ditentukan (naik di projects, turun bertahap di skills dan jalan), lalu "mendarat" menyatu dengan rumah di connect.
- Hanya transform CSS; gambar rumahnya dilukis sekali.
- Disembunyikan di bawah 900 px lebar layar supaya tidak menutupi isi.

### Navigasi

- Pill awan mengambang di atas (`#fefff9`, tanpa blur kaca): nama Ivan di kiri, link section (Work, Skills, Journey, Contact) di tengah, tombol matahari/bulan di kanan.
- Di HP, link masuk ke menu yang dibuka tombol, gaya kartu awan.

### Siang dan malam

- `next-themes` tetap dipakai, kelas `dark` dipetakan ke mode malam. Bawaan: siang. Pilihan pengunjung disimpan.
- Malam: palet malam dari percobaan untuk semua lapisan, bulan, bintang, jendela menyala hangat, kunang-kunang di padang, burung disembunyikan. Kartu tetap terang (awan yang tersinari bulan, `#e9e8f6`) dengan tinta `#1b2747`, supaya isinya tetap mudah dibaca.
- Ganti mode: crossfade 1,2 detik antar lapisan yang sudah siap.

### Tipografi dan warna

- Mengikuti `taste/ghibli-daylight/index.html`: Fraunces (SOFT 100) untuk judul, Source Serif 4 untuk teks, Geist Mono untuk tag dan tanggal. Fraunces ditambahkan lewat `next/font/google`.
- Token warna di `app/globals.css` diganti dengan nilai taste: ground `#fefff9`, cream `#faeed8`, sky `#2878a3`, sky-pale `#bfe4f5`, blush `#f0abb0`, ink `#224053`, plum `#643a6c`, meadow `#a9d159`, roof `#e17a66`, flower `#f585cf`.
- Tidak ada hitam atau putih murni, tidak ada garis abu-abu 1 px, sudut minimal 12 px.

### Yang dihapus

- `components/ui/shader-background.tsx`, `components/section-shader.tsx`, `components/hero-masonry.tsx`, `components/ui/card-stack.tsx`, `components/ui/spotlight-card.tsx`, `components/grain-overlay.tsx`, dan komponen lain yang tidak lagi dipakai setelah perombakan.
- Dependensi yang tidak terpakai lagi (misalnya `react-icons` bila memang tidak dipakai).
- Gambar besar yang tetap dipakai dikecilkan: `hifi-robot.png` (732 KB) dan `talk-active-macaw.png` dikonversi ke WebP dengan ukuran tampil 2×.

### Pengujian

- Visual: tangkapan layar headless (desktop 1440×900, HP 390×844, siang dan malam) untuk setiap section, dibandingkan dengan canvas taste.
- Performa: Lighthouse mobile, rekaman Performance Chrome (long task, redraw per frame) saat buka halaman, scroll penuh, dan ganti mode.
- Aksesibilitas: navigasi keyboard penuh, kontras teks di atas setiap latar, `prefers-reduced-motion`.
- `npm run build` (static export) lolos, dan preview Vercel untuk branch `redesign` dicek Ivan sebelum merge ke `main`.

## Diputuskan Ivan

- Isi: hero, projects, skills, experience, education, awards, connect.
- Foto bersama teman tidak dipakai di hero untuk sekarang.
- Ada versi malam.
- Arah layout A, pusat perhatian berupa rumah terbang buatan sendiri (bukan kastil Howl), bervolume dan bergaya anime.
- Lukisan dibuat dengan kode (cara 1).
- Alur scroll A: terbang bersama rumah, hero tetap seperti percobaan.
- Animasi terbatas ala anime; situs tidak boleh berat atau lag.

## Keputusan builder (usulan, bisa dikoreksi Ivan)

1. Deck kartu proyek yang bisa digeser diganti pulau-pulau melayang.
2. Mode bawaan siang (situs lama bawaannya gelap), dengan pilihan pengunjung disimpan.
3. Kartu tetap terang di mode malam, supaya isi selalu mudah dibaca.
4. Rumah pendamping disembunyikan di layar di bawah 900 px.
5. Hero sticky sekitar 180vh untuk lepas landas, tanpa membajak scroll.
6. Folder `taste/` (canvas dan percobaan) ikut di-commit sebagai referensi, kecuali `source.png`.
7. Pintu rumah di connect membuka `mailto:`, bukan formulir.

## Diserahkan ke builder

- Komposisi persis tiap adegan, seed, jumlah pulau dan bunga, dan jalur rumah pendamping, selama memenuhi anggaran performa dan aturan taste.
- Pembagian komponen React dan struktur modul `lib/paint/`.
- Teks kecil antarmuka (label tombol, judul section) dalam bahasa Inggris seperti sekarang.
