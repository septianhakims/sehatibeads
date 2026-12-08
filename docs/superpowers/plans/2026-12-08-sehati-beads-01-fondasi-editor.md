# Sehati Beads — Rencana 1: Fondasi, Identitas Visual, dan Perakit Gelang

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Website Next.js yang berjalan lokal. Isinya beranda elegan dengan pita cross-stitch, koleksi, tiga pintu "Rakit", editor dua lapis (manik dasar + hiasan), jalur couple, dan preview kartu packaging. Semua data memakai contoh, belum ada backend.

**Architecture:** Semua logika gelang adalah fungsi TypeScript murni di `src/bracelet/`. Model datanya urutan item di satu tali, dengan panjang dalam mm, dan diuji dengan Vitest. UI React (App Router) cuma memanggil fungsi itu lewat satu store Zustand yang disimpan di `sessionStorage`. Katalog (manik, tali, koleksi) dibaca lewat satu pintu `getCatalog()`, supaya di Rencana 2 sumbernya bisa diganti ke Supabase tanpa menyentuh UI. Ornamen cross-stitch dihitung dari geometri murni (spiral, kurva Bézier, poligon), lalu digambar sebagai SVG "×".

**Tech Stack:** Next.js (versi stabil terbaru, App Router, TypeScript), Tailwind CSS v4, Zustand, GSAP + `@gsap/react`, Vitest + Testing Library + jsdom, Node 24, npm.

**Spec:** `docs/superpowers/specs/2026-12-07-sehati-beads-design.md`

### Peta jalan (3 rencana)

| Rencana | Isi | Status |
|---|---|---|
| **1 (dokumen ini)** | Fondasi, identitas visual, katalog contoh, mesin gelang, editor, koleksi, couple, preview kartu | ditulis |
| 2 | Supabase, simpan desain (`SB-xxxx`), video AI, layar "Desainmu siap!", Download PNG, keranjang, pesanan (`PS-xxxx`), pesan WhatsApp, deploy ke Vercel | ditulis setelah Rencana 1 selesai |
| 3 | Login admin, halaman pesanan dan lembar produksi, status desain dan stok, pembersihan terjadwal, skrip pengolahan foto manik, pengisian data asli | ditulis setelah Rencana 2 selesai |

## Global Constraints

- Mobile-first. Setiap halaman wajib rapi di lebar 360 px. Desktop cukup memusatkan kolom dengan lebar maksimum 480 px.
- Semua teks UI berbahasa Indonesia.
- Warna (dari spec bagian 6): teks `#4A3A3E`, aksen `#E39AAE`, jahitan muda `#F7C3D3`, jahitan tua `#EE8DB0`, latar lembut `#FFF9FA`, latar halaman `#FFFFFF`.
- Font: Cormorant Garamond untuk judul (kata "Beads" miring dan pink), Quicksand untuk UI. Dimuat lewat `next/font/google`.
- Gaya minimalis dan elegan. Ornamen tidak boleh ditambah di luar yang disebut tiap task. Beranda cuma memakai pita di atas judul.
- Tidak ada 3D. Manik selalu digambar dari `bead.image`.
- Semua animasi mati kalau `prefers-reduced-motion: reduce`.
- Tidak ada nilai produk yang ditulis langsung di kode. Ukuran, harga, kelonggaran, dan toleransi diambil dari katalog. Data contoh ditandai `// CONTOH — ganti dengan data asli`.
- Satuan panjang internal selalu milimeter (`number`). Ukuran pergelangan disimpan dalam cm.
- Harga `null` berarti belum ada. Tampilkan "harga dikonfirmasi admin".

## Review Focus

1. **Ukuran pergelangan diganti setelah hiasan dipasang.** Hiasan harus tetap ada, urutannya tetap, dan panjang kembali pas. Diuji di Task 4 (`resizeBase keeps hiasan order when wrist changes`).
2. **Customer mengetik nama dengan huruf kecil, spasi, emoji, atau huruf yang tidak ada di stok.** Huruf kecil dijadikan kapital dan spasi dibuang. Karakter yang tidak ada ditolak dengan daftar karakternya, dan gelang tidak berubah. Diuji di Task 5 (`insertWord rejects unsupported characters`).
3. **Hiasan ditambah terus sampai tidak ada manik dasar tersisa.** Penambahan ditolak dengan alasan `terlalu-panjang`, dan gelang tetap seperti sebelumnya. Diuji di Task 5 (`placeHiasan refuses when no dasar left to remove`).
4. **Manik berstatus habis.** Manik tidak bisa ditambahkan lewat tap, pola, maupun hiasan. Koleksi yang memakainya diberi label "sementara habis". Diuji di Task 5 (`placeHiasan rejects unavailable bead`), Task 9 (`tapBase ignores unavailable bead`), dan Task 12 (`marks collection with unavailable bead`).
5. **Foto kartu berupa HEIC, PDF, atau berukuran 6000 px.** Hanya JPEG, PNG, dan WebP yang diterima, dengan pesan "Pakai foto JPG atau PNG ya". Ukuran diperkecil ke sisi terpanjang 2500 px. Diuji di Task 14 (`acceptImageType`, `fitWithin`).

---

### Task 1: Kerangka proyek, tema, dan alat uji

**Files:**
- Create: proyek Next.js di root folder (`package.json`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`, `tsconfig.json`, dst.)
- Create: `vitest.config.ts`, `vitest.setup.ts`, `.gitignore`
- Test: `src/app/page.test.tsx`

**Interfaces:**
- Produces: kelas Tailwind dari token `@theme` di `globals.css`: `text-ink`, `text-accent`, `bg-soft`, `font-serif` (Cormorant), dan `font-sans` (Quicksand). Ada juga komponen tata letak `<Shell>` di `src/components/Shell.tsx` (kolom tengah dengan lebar maksimum 480 px dan padding 16 px).

- [ ] **Step 1: Buat proyek dan repo git**

Folder root masih berisi `docs/` dan `.superpowers/`. Buat aplikasi di folder sementara, lalu pindahkan isinya ke root:

```bash
npx create-next-app@latest _app --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --no-turbopack
```

Pindahkan isi `_app/` ke root, lalu hapus `_app/`. Jalankan `git init`. Tambahkan `.superpowers/` ke `.gitignore`.

- [ ] **Step 2: Pasang dependensi**

```bash
npm i zustand gsap @gsap/react
npm i -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event vite-tsconfig-paths
```

Tambahkan script `"test": "vitest run"` dan `"test:watch": "vitest"`. `vitest.config.ts` memakai `environment: 'jsdom'`, plugin react, tsconfig-paths, dan `setupFiles: ['./vitest.setup.ts']`. File setup cukup berisi `import '@testing-library/jest-dom/vitest'`.

- [ ] **Step 3: Tulis tes yang gagal**

```tsx
// src/app/page.test.tsx
import { render, screen } from '@testing-library/react';
import Home from './page';
test('beranda menampilkan nama brand', () => {
  render(<Home />);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Sehati Beads');
});
```

- [ ] **Step 4: Jalankan tes dan pastikan gagal**

Run: `npm test -- src/app/page.test.tsx`
Expected: FAIL (heading bawaan create-next-app bukan "Sehati Beads").

- [ ] **Step 5: Isi tema dan beranda sementara**

Di `globals.css`, definisikan blok `@theme` dengan warna dari Global Constraints (`--color-ink`, `--color-accent`, `--color-stitch-light`, `--color-stitch-dark`, `--color-soft`) dan dua variabel font. Di `layout.tsx`, muat Cormorant Garamond (500, 600, italic) dan Quicksand (500, 600, 700) lewat `next/font/google`, set `lang="id"`, judul "Sehati Beads", dan latar putih. Di `page.tsx`, pakai `<Shell>` dengan `<h1>` "Sehati <i>Beads</i>". Hapus konten bawaan create-next-app.

- [ ] **Step 6: Jalankan tes dan pastikan lulus**

Run: `npm test`
Expected: PASS

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "chore: scaffold Next.js app with theme and test setup"
```

---

### Task 2: Tipe katalog, data contoh, dan validasi

**Files:**
- Create: `src/catalog/types.ts`, `src/catalog/sample.ts`, `src/catalog/validate.ts`, `src/catalog/index.ts`
- Create: `public/beads/sample/*.svg` (gambar contoh manik dan hiasan)
- Test: `src/catalog/validate.test.ts`

**Interfaces:**
- Produces (`src/catalog/types.ts`):
```ts
export type BeadLayer = 'dasar' | 'hiasan';
export type BeadCategory = 'manik' | 'huruf' | 'charm' | 'bentuk';
export interface Bead {
  id: string; name: string; layer: BeadLayer; category: BeadCategory;
  widthMm: number; image: string; tone: string;      // tone = hex untuk tampilan kecil
  mood: 'netral' | 'warna';                          // dipakai "Bantu aku pilih"
  letter?: string;                                   // hanya kategori 'huruf', satu huruf kapital A–Z
  priceIdr: number | null; available: boolean;
}
export interface Cord { id: string; name: string; note: string; allowanceMm: number; toleranceMm: number; swatch: string; available: boolean; }
export interface StrandItem { uid: string; beadId: string; groupId?: string; }
export interface Strand { cordId: string; wristCm: number; items: StrandItem[]; }
export interface CollectionDesign { slug: string; name: string; description: string; strand: Strand; priceIdr: number | null; }
export interface Catalog { beads: Bead[]; cords: Cord[]; collections: CollectionDesign[]; wristOptionsCm: number[]; }
```
- Produces: `getCatalog(): Catalog` dan `findBead(catalog: Catalog, id: string): Bead` (melempar error kalau id tidak ada), dari `src/catalog/index.ts`. Ada juga `validateCatalog(c: Catalog): string[]` (daftar pesan error, kosong berarti valid) dan `makeUid(): string` (`crypto.randomUUID()`) dari `src/catalog/index.ts`.

- [ ] **Step 1: Tulis tes yang gagal**

```ts
// src/catalog/validate.test.ts
import { validateCatalog } from './validate';
import { sampleCatalog } from './sample';
test('data contoh valid', () => { expect(validateCatalog(sampleCatalog)).toEqual([]); });
test('menolak id manik ganda', () => {
  const c = structuredClone(sampleCatalog); c.beads.push({ ...c.beads[0] });
  expect(validateCatalog(c)).toContain(`id manik ganda: ${c.beads[0].id}`);
});
test('menolak lebar manik <= 0', () => {
  const c = structuredClone(sampleCatalog); c.beads[0].widthMm = 0;
  expect(validateCatalog(c)).toContain(`lebar manik tidak valid: ${c.beads[0].id}`);
});
test('menolak koleksi yang memakai manik tidak dikenal', () => {
  const c = structuredClone(sampleCatalog); c.collections[0].strand.items[0].beadId = 'tidak-ada';
  expect(validateCatalog(c)).toContain(`koleksi ${c.collections[0].slug} memakai manik tidak dikenal: tidak-ada`);
});
test('menolak huruf tanpa letter A-Z', () => {
  const c = structuredClone(sampleCatalog); const h = c.beads.find(b => b.category === 'huruf')!; h.letter = 'ab';
  expect(validateCatalog(c)).toContain(`huruf tidak valid: ${h.id}`);
});
```

- [ ] **Step 2: Jalankan tes dan pastikan gagal**

Run: `npm test -- src/catalog`
Expected: FAIL (modul belum ada)

- [ ] **Step 3: Tulis tipe, data contoh, dan validator**

Isi data contoh (`// CONTOH — ganti dengan data asli`):
- **8 manik dasar** dengan `widthMm: 3`: pink `#F7B6C6`, mutiara `#FDFDFD`, krem `#E8DCCB`, lilac `#D9C3E6`, biru `#BFD9F2`, kuning `#F9E3A3`, rose `#E58AA3`, mint `#C8E6D6`. Mood: mutiara dan krem `netral`, sisanya `warna`. Rose diberi `available: false`.
- **Hiasan:** 26 huruf A–Z (`widthMm: 6`, `huruf-a` … `huruf-z`), charm hati (`widthMm: 8`), ikan (`widthMm: 10`), bintang (`widthMm: 7`), dan manik besar mutiara (`widthMm: 6`).
- **Harga:** semua `null`.
- **Tali:** `senar` (Tali senar elastis, `allowanceMm: 10`, `toleranceMm: 3`) dan `benang` (Tali benang, `allowanceMm: 20`, `toleranceMm: 3`).
- **`wristOptionsCm`:** `[14, 15, 16, 17, 18]`.
- **3 koleksi:** `peony`, `cloud`, `nara`. Masing-masing berupa strand lengkap yang sudah pas panjangnya untuk 16 cm. `nara` memakai huruf N-A-R-A, sedangkan `cloud` memakai rose (manik habis).
- **Gambar SVG contoh:** lingkaran dengan gradien radial yang meniru kilap mockup. Untuk huruf, kotak putih berisi huruf.

Validator memeriksa: id manik dan id tali ganda, `widthMm > 0`, `letter` cocok `/^[A-Z]$/` untuk kategori huruf, semua `beadId` dan `cordId` di koleksi dikenal, dan `layer` konsisten dengan `category` (`manik` boleh dasar atau hiasan, sedangkan kategori lain wajib hiasan).

- [ ] **Step 4: Jalankan tes dan pastikan lulus**

Run: `npm test -- src/catalog`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat(catalog): types, sample data and validation"
```

---

### Task 3: Aturan panjang gelang

**Files:**
- Create: `src/bracelet/length.ts`, `src/bracelet/test-utils.ts`
- Test: `src/bracelet/length.test.ts`

**Interfaces:**
- Consumes: `Catalog`, `Strand`, `findBead` (Task 2).
- Produces:
```ts
export function targetLengthMm(strand: Strand, catalog: Catalog): number;   // wristCm*10 + cord.allowanceMm
export function filledLengthMm(strand: Strand, catalog: Catalog): number;   // jumlah widthMm semua item
export type LengthState = 'kurang' | 'pas' | 'lebih';
export function lengthStatus(strand: Strand, catalog: Catalog): { filledMm: number; targetMm: number; state: LengthState };
// test-utils.ts (hanya untuk tes, dipakai semua tes gelang):
export function strandOf(cordId: string, wristCm: number, beadIds: string[]): Strand; // uid = `${beadId}-${i}`
export function item(beadId: string): StrandItem;                                     // uid acak
```

- [ ] **Step 1: Tulis tes yang gagal**

```ts
// src/bracelet/length.test.ts (pakai sampleCatalog; helper strandOf(cordId, wristCm, beadIds[]))
test('target = pergelangan + kelonggaran tali', () => {
  expect(targetLengthMm(strandOf('senar', 16, []), sampleCatalog)).toBe(170);
  expect(targetLengthMm(strandOf('benang', 16, []), sampleCatalog)).toBe(180);
});
test('panjang terisi = jumlah lebar', () => {
  expect(filledLengthMm(strandOf('senar', 16, ['pink', 'huruf-a', 'ikan']), sampleCatalog)).toBe(19);
});
test('status memakai toleransi ±3 mm', () => {
  const s = (n: number) => strandOf('senar', 16, Array(n).fill('pink'));
  expect(lengthStatus(s(55), sampleCatalog).state).toBe('kurang'); // 165
  expect(lengthStatus(s(56), sampleCatalog).state).toBe('pas');    // 168
  expect(lengthStatus(s(57), sampleCatalog).state).toBe('pas');    // 171
  expect(lengthStatus(s(58), sampleCatalog).state).toBe('lebih');  // 174
});
```

Batas `pas` inklusif: `|filled − target| ≤ toleranceMm`.

- [ ] **Step 2: Jalankan tes dan pastikan gagal**

Run: `npm test -- src/bracelet/length`
Expected: FAIL

- [ ] **Step 3: Tulis ketiga fungsi di `src/bracelet/length.ts`**

- [ ] **Step 4: Jalankan tes dan pastikan lulus**

Run: `npm test -- src/bracelet/length`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat(bracelet): length rules with cord allowance and tolerance"
```

---

### Task 4: Pola manik dasar dan penyesuaian panjang

**Files:**
- Create: `src/bracelet/pattern.ts`, `src/bracelet/resize.ts`
- Test: `src/bracelet/pattern.test.ts`, `src/bracelet/resize.test.ts`

**Interfaces:**
- Consumes: Task 2 dan Task 3.
- Produces:
```ts
export type PatternId = 'seling' | 'blok' | 'gradasi' | 'acak' | 'tengah';
export const PATTERNS: { id: PatternId; label: string; hint: string }[];  // label/hint persis seperti mockup isi-pola.html
export function fillPattern(beadIds: string[], pattern: PatternId, count: number, seed?: number): string[];
export function buildBase(strand: Strand, beadIds: string[], pattern: PatternId, catalog: Catalog, seed?: number): Strand; // ganti semua manik dasar, hiasan tetap, lalu resizeBase
export function resizeBase(strand: Strand, catalog: Catalog): Strand;
```

Aturan pola, sama dengan demo yang sudah disetujui. `k = beadIds.length` (2–4), `i` = indeks 0..count−1:
- `seling`: `beadIds[i % k]`
- `blok`: `beadIds[Math.floor(i / 4) % k]`
- `gradasi`: `t = i / count * 2; t = t > 1 ? 2 - t : t;` lalu `beadIds[Math.min(k - 1, Math.floor(t * k))]`
- `acak`: PRNG mulberry32(seed, default 1), lalu `beadIds[Math.floor(r * k)]`
- `tengah`: `d = Math.min(i, count - i)`. Kalau `d < 5`, pakai `beadIds[1 % k]`. Kalau `k > 2 && d < 9`, pakai `beadIds[2]`. Selain itu pakai `beadIds[0]`. Indeks 0 digambar di bawah tengah (lihat Task 7).

Algoritma `resizeBase`, yang hanya menyentuh item ber-layer `dasar`:

```
loop sampai 500 kali:
  st = lengthStatus(strand)
  kalau st.state == 'pas': selesai
  D = daftar indeks item dasar; w = rata-rata widthMm item dasar (kalau D kosong, pakai manik dasar pertama yang available di katalog)
  n = max(1, round(|st.targetMm - st.filledMm| / w))
  posisi terpilih = unik { D[floor((t + 0.5) * |D| / n)] untuk t = 0..n-1 }
  kalau 'kurang': sisipkan salinan (beadId sama, uid baru) tepat setelah tiap posisi terpilih.
                  Kalau D kosong, sisipkan di akhir.
  kalau 'lebih':  hapus item di posisi terpilih. Kalau D kosong, berhenti.
kembalikan strand (state bisa tetap 'lebih' kalau manik dasar habis)
```

- [ ] **Step 1: Tulis tes yang gagal**

```ts
// pattern.test.ts
test('seling', () => { expect(fillPattern(['a','b'], 'seling', 5)).toEqual(['a','b','a','b','a']); });
test('blok per 4', () => { expect(fillPattern(['a','b'], 'blok', 10)).toEqual(['a','a','a','a','b','b','b','b','a','a']); });
test('gradasi naik lalu turun', () => { const r = fillPattern(['a','b','c'], 'gradasi', 12); expect(r[0]).toBe('a'); expect(r[6]).toBe('c'); expect(r[11]).toBe('a'); });
test('acak deterministik per seed', () => { expect(fillPattern(['a','b','c'], 'acak', 20, 7)).toEqual(fillPattern(['a','b','c'], 'acak', 20, 7)); });
test('tengah: aksen di sekitar indeks 0', () => { const r = fillPattern(['a','b'], 'tengah', 56); expect(r[0]).toBe('b'); expect(r[4]).toBe('b'); expect(r[28]).toBe('a'); expect(r[52]).toBe('b'); });
test('buildBase menghasilkan panjang pas', () => {
  const s = buildBase(strandOf('senar', 16, []), ['pink','mutiara'], 'seling', sampleCatalog);
  expect(lengthStatus(s, sampleCatalog).state).toBe('pas');
});

// resize.test.ts
test('resizeBase keeps hiasan order when wrist changes', () => {
  let s = buildBase(strandOf('senar', 16, []), ['pink','mutiara'], 'seling', sampleCatalog);
  s = { ...s, items: [...s.items.slice(0, 10), item('ikan'), ...s.items.slice(10, 30), item('huruf-a'), ...s.items.slice(30)] };
  const r = resizeBase({ ...s, wristCm: 18 }, sampleCatalog);
  expect(lengthStatus(r, sampleCatalog).state).toBe('pas');
  expect(r.items.filter(i => !i.beadId.startsWith('pink') && !i.beadId.startsWith('mutiara')).map(i => i.beadId)).toEqual(['ikan', 'huruf-a']);
});
test('resizeBase mengecilkan ke 14 cm tanpa menghapus hiasan', () => { /* sama, wristCm: 14, cek hiasan tetap 2 */ });
test('resizeBase pada strand kosong mengisi dengan manik dasar pertama yang tersedia', () => {
  const r = resizeBase(strandOf('senar', 16, []), sampleCatalog);
  expect(lengthStatus(r, sampleCatalog).state).toBe('pas');
});
```


- [ ] **Step 2: Jalankan tes dan pastikan gagal**

Run: `npm test -- src/bracelet`
Expected: FAIL

- [ ] **Step 3: Tulis `pattern.ts` dan `resize.ts` sesuai aturan di atas**

`buildBase` menghitung `count = Math.round((target − panjang hiasan) / rata-rata lebar beadIds)`. Hasil `fillPattern` disebar ke slot dasar dengan cara ini: item hiasan tetap di indeks relatifnya (`round(indeksLama / panjangLama * panjangBaru)`), dan manik dasar mengisi sisanya. Setelah itu panggil `resizeBase`.

- [ ] **Step 4: Jalankan tes dan pastikan lulus**

Run: `npm test -- src/bracelet`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat(bracelet): base patterns and length-preserving resize"
```

---

### Task 5: Hiasan: pasang, ketik nama, pindah, hapus

**Files:**
- Create: `src/bracelet/hiasan.ts`
- Test: `src/bracelet/hiasan.test.ts`

**Interfaces:**
- Consumes: Task 2–4.
- Produces:
```ts
export type EditResult =
  | { ok: true; strand: Strand }
  | { ok: false; reason: 'terlalu-panjang' | 'habis' | 'huruf-tidak-ada'; missing?: string[] };
export function placeHiasan(strand: Strand, beadId: string, atIndex: number, catalog: Catalog): EditResult;
export function insertWord(strand: Strand, text: string, atIndex: number, catalog: Catalog): EditResult;
export function moveItem(strand: Strand, uid: string, toIndex: number, catalog: Catalog): Strand; // memindah seluruh grup kalau item punya groupId
export function removeItem(strand: Strand, uid: string, catalog: Catalog): Strand;              // menghapus seluruh grup, lalu resizeBase
export function insertWordCentered(strand: Strand, text: string, catalog: Catalog): EditResult; // kata terpusat di indeks 0: ceil(n/2) huruf pertama di akhir array, sisanya di awal
export const ERROR_TEXT: Record<'terlalu-panjang' | 'habis' | 'huruf-tidak-ada', string>;
// 'terlalu-panjang': "Gelangnya sudah penuh. Hapus satu hiasan dulu ya."
// 'habis': "Yah, manik ini lagi habis."
// 'huruf-tidak-ada': "Huruf ini belum tersedia: "   (diikuti daftar missing)
```

Aturan:
- Setiap penyisipan diikuti `resizeBase`. Kalau hasilnya masih `lebih`, kembalikan `{ ok: false, reason: 'terlalu-panjang' }`. Strand asli tidak berubah karena semua fungsi immutable.
- `insertWord`:
  - Ubah teks ke kapital dan buang semua whitespace. Kosong berarti tetap `ok: true` dengan strand tidak berubah.
  - Setiap karakter harus cocok dengan `bead.letter`. Kalau ada yang tidak cocok, kembalikan `missing` berisi karakter unik sesuai urutan kemunculan.
  - Huruf yang habis menghasilkan `reason: 'habis'`.
  - Semua huruf satu kata memakai `groupId` yang sama (`makeUid()`).

- [ ] **Step 1: Tulis tes yang gagal**

```ts
test('placeHiasan menyisipkan dan panjang tetap pas', () => {
  const base = buildBase(strandOf('senar', 16, []), ['pink','mutiara'], 'seling', sampleCatalog);
  const r = placeHiasan(base, 'ikan', 5, sampleCatalog);
  expect(r.ok && r.strand.items[5].beadId).toBe('ikan');
  expect(r.ok && lengthStatus(r.strand, sampleCatalog).state).toBe('pas');
});
test('placeHiasan rejects unavailable bead', () => {
  const base = buildBase(strandOf('senar', 16, []), ['pink','mutiara'], 'seling', sampleCatalog);
  expect(placeHiasan(base, 'rose', 0, sampleCatalog)).toEqual({ ok: false, reason: 'habis' });
});
test('placeHiasan refuses when no dasar left to remove', () => {
  let s = strandOf('senar', 16, Array(17).fill('ikan'));               // 170 mm, tanpa dasar
  expect(placeHiasan(s, 'ikan', 0, sampleCatalog)).toEqual({ ok: false, reason: 'terlalu-panjang' });
});
test('insertWord menormalkan huruf kecil dan spasi', () => {
  const base = buildBase(strandOf('senar', 16, []), ['pink','mutiara'], 'seling', sampleCatalog);
  const r = insertWord(base, ' na ra ', 0, sampleCatalog);
  expect(r.ok && r.strand.items.slice(0, 4).map(i => i.beadId)).toEqual(['huruf-n','huruf-a','huruf-r','huruf-a']);
  expect(r.ok && new Set(r.strand.items.slice(0, 4).map(i => i.groupId)).size).toBe(1);
});
test('insertWord rejects unsupported characters', () => {
  const base = buildBase(strandOf('senar', 16, []), ['pink','mutiara'], 'seling', sampleCatalog);
  expect(insertWord(base, 'Nara❤2', 0, sampleCatalog)).toEqual({ ok: false, reason: 'huruf-tidak-ada', missing: ['❤', '2'] });
});
test('insertWordCentered memusatkan kata di indeks 0', () => {
  const base = buildBase(strandOf('senar', 16, []), ['pink','mutiara'], 'seling', sampleCatalog);
  const r = insertWordCentered(base, 'nara', sampleCatalog);
  const ids = r.ok ? r.strand.items.map(i => i.beadId) : [];
  expect([ids.at(-2), ids.at(-1), ids[0], ids[1]]).toEqual(['huruf-n','huruf-a','huruf-r','huruf-a']);
});
test('moveItem memindah satu grup utuh', () => { /* sisipkan "AB" di 0, pindah uid 'A' ke 20, cek indeks 20 dan 21 = huruf-a, huruf-b */ });
test('removeItem menghapus grup dan mengisi ulang manik dasar', () => { /* hapus satu huruf -> semua huruf grup hilang, state 'pas' */ });
```

Catatan: emoji `❤` dibaca per code point (`Array.from(text)`), bukan per unit UTF-16.

- [ ] **Step 2: Jalankan tes dan pastikan gagal**

Run: `npm test -- src/bracelet/hiasan`
Expected: FAIL

- [ ] **Step 3: Tulis `hiasan.ts`**

- [ ] **Step 4: Jalankan tes dan pastikan lulus**

Run: `npm test -- src/bracelet`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat(bracelet): place ornaments, words, move and remove"
```

---

### Task 6: Pasangan couple dan "Bantu aku pilih"

**Files:**
- Create: `src/bracelet/partner.ts`, `src/bracelet/suggest.ts`
- Test: `src/bracelet/partner.test.ts`, `src/bracelet/suggest.test.ts`

**Interfaces:**
- Consumes: Task 2–5.
- Produces:
```ts
export function makePartner(strand: Strand, catalog: Catalog): Strand;
export type Vibe = 'kalem' | 'ceria' | 'couple';
export interface SuggestInput { vibe: Vibe; favoriteBeadId: string; name?: string; cordId: string; wristCm: number; }
export function suggestDesigns(input: SuggestInput, catalog: Catalog): Strand[]; // selalu 3 strand, semua 'pas'
```

Aturan `makePartner`:
- Hitung frekuensi `beadId` manik dasar. Dua yang terbanyak (A, B) ditukar, A↔B. Kalau cuma satu jenis, dasarnya tidak diubah.
- Hiasan dan huruf tetap.
- Semua `uid` dan `groupId` dibuat baru, dengan grup yang sama tetap satu grup.
- `cordId` dan `wristCm` disalin.

Aturan `suggestDesigns`. Dari katalog, `netral` = manik dasar available dengan mood netral, dan `warna` = manik dasar available dengan mood warna selain favorit, sesuai urutan katalog.
- `kalem`: [favorit + netral[0], `seling`], [favorit + netral[0] + netral[1], `gradasi`], [netral[0] + favorit, `tengah`]
- `ceria`: [favorit + warna[0..2], `acak`], [favorit + warna[0], `blok`], [favorit + warna[1], `seling`]
- `couple`: [favorit + netral[0], `seling`], [favorit + netral[0], `tengah`], [favorit + warna[0], `seling`]
- Kalau `name` diisi, panggil `insertWordCentered` (Task 5) di ketiga usulan. Kalau hasilnya `ok: false`, usulan dikembalikan tanpa nama.

- [ ] **Step 1: Tulis tes yang gagal**

```ts
test('makePartner menukar dua warna dasar terbanyak', () => {
  const s = buildBase(strandOf('senar', 16, []), ['pink','mutiara'], 'seling', sampleCatalog);
  const p = makePartner(s, sampleCatalog);
  expect(p.items.map(i => i.beadId)).toEqual(s.items.map(i => i.beadId === 'pink' ? 'mutiara' : 'pink'));
  expect(p.items[0].uid).not.toBe(s.items[0].uid);
});
test('makePartner membiarkan hiasan', () => { /* strand dengan ikan + kata AB: posisi & beadId hiasan sama */ });
test('suggestDesigns mengembalikan 3 strand pas', () => {
  const r = suggestDesigns({ vibe: 'kalem', favoriteBeadId: 'pink', cordId: 'senar', wristCm: 16 }, sampleCatalog);
  expect(r).toHaveLength(3);
  r.forEach(s => expect(lengthStatus(s, sampleCatalog).state).toBe('pas'));
});
test('suggestDesigns menyisipkan nama terpusat', () => {
  const [s] = suggestDesigns({ vibe: 'couple', favoriteBeadId: 'pink', name: 'nara', cordId: 'senar', wristCm: 16 }, sampleCatalog);
  const ids = s.items.map(i => i.beadId);
  expect([ids.at(-2), ids.at(-1), ids[0], ids[1]]).toEqual(['huruf-n','huruf-a','huruf-r','huruf-a']);
});
test('suggestDesigns tidak memakai manik habis', () => {
  const r = suggestDesigns({ vibe: 'ceria', favoriteBeadId: 'pink', cordId: 'senar', wristCm: 16 }, sampleCatalog);
  r.forEach(s => expect(s.items.some(i => i.beadId === 'rose')).toBe(false));
});
```

- [ ] **Step 2: Jalankan tes dan pastikan gagal**

Run: `npm test -- src/bracelet`
Expected: FAIL

- [ ] **Step 3: Tulis `partner.ts` dan `suggest.ts`**

- [ ] **Step 4: Jalankan tes dan pastikan lulus**

Run: `npm test -- src/bracelet`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat(bracelet): couple partner swap and guided suggestions"
```

---

### Task 7: Geometri lingkaran gelang dan komponen `BraceletView`

**Files:**
- Create: `src/bracelet/layout.ts`, `src/components/BraceletView.tsx`
- Test: `src/bracelet/layout.test.ts`, `src/components/BraceletView.test.tsx`

**Interfaces:**
- Consumes: Task 2.
- Produces:
```ts
export interface Placed { uid: string; beadId: string; x: number; y: number; sizePx: number; rotationDeg: number; }
export function layoutRing(strand: Strand, catalog: Catalog, radiusPx: number, startAngleRad?: number): Placed[]; // default Math.PI/2 (bawah)
// <BraceletView strand catalog size={number} onBeadTap?={(uid: string, index: number) => void} onGapTap?={(index: number) => void} highlightUid?: string />
```

Aturan:
- Total = `filledLengthMm`.
- Pusat item ke-i ada di sudut `start + 2π · (kumulatif_i + w_i/2) / total`. `x, y` relatif terhadap pusat lingkaran.
- `sizePx = w_i · (2πR / total)`.
- `rotationDeg` = hash deterministik dari `uid`, dipetakan ke [−8, 8], supaya tidak goyang tiap render.
- `BraceletView` menggambar `<img src={bead.image} alt={bead.name}>` di tiap posisi, dengan bayangan halus `drop-shadow(0 1.5px 2px rgba(120,60,80,.25))`.
- Kalau `onGapTap` ada, ada titik tap tak terlihat di antara item untuk memasang hiasan.
- Manik yang baru muncul dianimasikan scale 0→1 dengan GSAP `useGSAP`, kecuali kalau reduced motion aktif.

- [ ] **Step 1: Tulis tes yang gagal**

```ts
test('item pertama berpusat di bawah untuk strand seragam', () => {
  const s = strandOf('senar', 16, Array(4).fill('pink'));
  const [p0] = layoutRing(s, sampleCatalog, 100);
  const a = Math.PI / 2 + 2 * Math.PI * (1.5 / 12);
  expect(p0.x).toBeCloseTo(100 * Math.cos(a)); expect(p0.y).toBeCloseTo(100 * Math.sin(a));
});
test('ukuran sebanding dengan lebar', () => {
  const s = strandOf('senar', 16, ['pink', 'ikan']);
  const [a, b] = layoutRing(s, sampleCatalog, 100);
  expect(b.sizePx / a.sizePx).toBeCloseTo(10 / 3);
});
test('rotasi stabil dan dalam batas', () => {
  const s = strandOf('senar', 16, Array(30).fill('pink'));
  const r1 = layoutRing(s, sampleCatalog, 100), r2 = layoutRing(s, sampleCatalog, 100);
  r1.forEach((p, i) => { expect(p.rotationDeg).toBe(r2[i].rotationDeg); expect(Math.abs(p.rotationDeg)).toBeLessThanOrEqual(8); });
});
// BraceletView.test.tsx
test('menggambar satu gambar per item dengan alt nama manik', () => {
  render(<BraceletView strand={strandOf('senar', 16, ['pink','mutiara','ikan'])} catalog={sampleCatalog} size={240} />);
  expect(screen.getAllByRole('img')).toHaveLength(3);
  expect(screen.getByAltText('Ikan')).toBeInTheDocument();
});
```

Catatan: `strandOf` membuat uid dari beadId dan indeks, jadi kedua render memakai uid yang sama.

- [ ] **Step 2: Jalankan tes dan pastikan gagal**

Run: `npm test -- layout BraceletView`
Expected: FAIL

- [ ] **Step 3: Tulis `layout.ts` dan `BraceletView.tsx`**

- [ ] **Step 4: Jalankan tes dan pastikan lulus**

Run: `npm test`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat(ui): ring layout and BraceletView"
```

---

### Task 8: Ornamen cross-stitch (pita dan sulur)

**Files:**
- Create: `src/stitch/geometry.ts`, `src/stitch/shapes.ts`, `src/components/StitchArt.tsx`
- Test: `src/stitch/geometry.test.ts`, `src/components/StitchArt.test.tsx`

**Interfaces:**
- Produces:
```ts
export type Pt = [number, number];
export function snapUnique(points: Pt[], grid: number): Pt[];                       // bulatkan ke grid, buang duplikat, urutan tetap
export function sampleCubic(p0: Pt, p1: Pt, p2: Pt, p3: Pt, step: number): Pt[];    // titik tiap ±step px di sepanjang kurva
export function spiral(c: Pt, rMax: number, turns: number, endAngle: number, dir: 1 | -1, steps?: number): Pt[]; // r = rMax*(0.18+0.82t), θ = endAngle − dir*(1−t)*turns*2π
export function scrollPoints(a: Pt, rA: number, eA: number, dA: 1|-1, b: Pt, rB: number, eB: number, dB: 1|-1, handle: number): Pt[]; // spiral A → Bézier → spiral B (terbalik)
export function fillPolygon(poly: Pt[], grid: number): Pt[];                         // titik grid di dalam poligon (ray casting)
export function bowStitches(grid: number): { outline: Pt[]; knot: Pt[] };           // pita dari mockup
export function dividerStitches(grid: number): Pt[];                                 // satu sulur horizontal + bintang kecil di tengah
// <StitchArt kind="bow" | "divider" width={number} grid?={number} animate?={boolean} className? />
```

Bentuk pita diambil dari mockup `visual-style-v5.html`, dalam koordinat asli dengan `viewBox="680 330 230 180"`:
- **Loop kiri:** kubik `(772,392)(730,330)(670,350)(700,400)` lalu `(700,400)(715,425)(750,415)(772,404)`. **Loop kanan:** pencerminan loop kiri di x = 786.
- **Empat ekor** (masing-masing satu kubik):
  - `(778,410)(760,440)(735,470)(700,488)`
  - `(790,412)(776,446)(752,478)(718,498)`
  - `(796,410)(812,440)(836,468)(872,486)`
  - `(784,412)(800,446)(822,478)(856,498)`
- **Simpul:** poligon `[(770,388),(786,381),(802,388),(802,414),(786,420),(770,414)]`, diisi penuh.

Sulur pemisah memakai `scrollPoints([396,58],20,0,1,[504,58],20,π,1,55)` dan bintang di (450,46) dengan lengan 2, dalam `viewBox="360 20 180 80"`.

Gaya gambar:
- Tiap titik digambar sebagai "×": dua garis dari `(x−s, y−s)` ke `(x+s, y+s)` dan dari `(x+s, y−s)` ke `(x−s, y+s)`, dengan `s = 0.32·grid` dan `stroke-width = 0.22·grid`, ujung garis bulat.
- Garis luar memakai `#EE8DB0` untuk pita. Sulur memakai `#F7C3D3`, dan bintangnya `#EE8DB0`.
- Kalau `animate`, tiap "×" muncul berurutan dengan jeda 5 ms (scale 0.2→1 dan opacity 0→1, 180 ms). Animasi tidak berjalan kalau `prefers-reduced-motion`.

- [ ] **Step 1: Tulis tes yang gagal**

```ts
test('snapUnique membulatkan dan membuang duplikat', () => {
  expect(snapUnique([[1,1],[2,2],[6,1]], 5)).toEqual([[0,0],[5,0]]);
});
test('sampleCubic garis lurus', () => {
  const p = sampleCubic([0,0],[10,0],[20,0],[30,0], 10);
  expect(p[0]).toEqual([0,0]); expect(p.at(-1)![0]).toBeCloseTo(30);
});
test('fillPolygon persegi', () => {
  expect(fillPolygon([[0,0],[10,0],[10,10],[0,10]], 5)).toEqual([[0,0],[5,0],[0,5],[5,5]]);
});
test('bowStitches deterministik dan tidak kosong', () => {
  const a = bowStitches(9), b = bowStitches(9);
  expect(a.outline.length).toBeGreaterThan(40); expect(a.knot.length).toBeGreaterThan(3); expect(a).toEqual(b);
});
// StitchArt.test.tsx
test('satu path per jahitan', () => {
  const { container } = render(<StitchArt kind="bow" width={70} grid={9} />);
  const { outline, knot } = bowStitches(9);
  expect(container.querySelectorAll('path')).toHaveLength(new Set([...outline, ...knot].map(String)).size);
});
```

Aturan `fillPolygon`: titik grid dihitung masuk menurut ray casting, dengan tepi kiri dan atas masuk sedangkan tepi kanan dan bawah tidak. Urutan hasil: baris demi baris (y naik), lalu x naik.

- [ ] **Step 2: Jalankan tes dan pastikan gagal**

Run: `npm test -- stitch StitchArt`
Expected: FAIL

- [ ] **Step 3: Tulis `geometry.ts`, `shapes.ts`, dan `StitchArt.tsx`**

- [ ] **Step 4: Jalankan tes dan pastikan lulus**

Run: `npm test`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat(ui): cross-stitch bow and divider ornaments"
```

---

### Task 9: Store perakit (state, undo, simpan sesi)

**Files:**
- Create: `src/builder/reducer.ts`, `src/builder/store.ts`
- Test: `src/builder/reducer.test.ts`

**Interfaces:**
- Consumes: Task 2–6.
- Produces:
```ts
export type Mode = 'single' | 'couple';
export interface CardChoice { kind: 'biasa' | 'foto'; photoUrl?: string; text?: string; crop?: { x: number; y: number; zoom: number } }
export interface BuilderState {
  mode: Mode; active: 0 | 1;            // gelang aktif (1 hanya untuk couple)
  strands: Strand[];                    // panjang 1 (single) atau 2 (couple)
  source?: { kind: 'koleksi' | 'bantu' | 'nol'; slug?: string };
  card: CardChoice; history: Strand[][]; message?: string;  // message = teks ERROR_TEXT terakhir, untuk toast
}
export type Action =
  | { type: 'start'; mode: Mode; strand: Strand; source: BuilderState['source'] }
  | { type: 'setCord'; cordId: string } | { type: 'setWrist'; wristCm: number }
  | { type: 'applyPattern'; beadIds: string[]; pattern: PatternId; seed?: number }
  | { type: 'tapBase'; beadId: string; atIndex?: number }   // tanpa atIndex: ganti item dasar terpilih / tambahkan di akhir
  | { type: 'placeHiasan'; beadId: string; atIndex: number }
  | { type: 'insertWord'; text: string; atIndex: number }        // atIndex -1 = terpusat (insertWordCentered)
  | { type: 'move'; uid: string; toIndex: number } | { type: 'remove'; uid: string }
  | { type: 'makePartner' } | { type: 'setActive'; index: 0 | 1 }
  | { type: 'setCard'; card: CardChoice } | { type: 'undo' } | { type: 'clear' } | { type: 'dismissMessage' };
export function reduce(state: BuilderState, action: Action, catalog: Catalog): BuilderState;
export const useBuilder: UseBoundStore<...>; // Zustand + persist(sessionStorage, key 'sehati-builder'), expose state + dispatch(action)
```

Aturan:
- Setiap aksi yang mengubah `strands` mendorong snapshot lama ke `history` (maksimum 30). `undo` mengambil snapshot terakhir.
- `tapBase`:
  - Kalau `atIndex` ada dan item di sana dasar, ganti beadId-nya. Kalau tidak, sisipkan di akhir lalu jalankan `resizeBase`.
  - Manik yang `available: false` diabaikan dan mengisi `message` dengan `ERROR_TEXT.habis`.
- `clear` mengganti strand aktif dengan `buildBase` memakai manik dasar pertama yang tersedia dan pola `seling`. Gelang tidak pernah kosong.
- `makePartner` hanya berlaku di mode couple. Aksi ini mengisi `strands[1]` dan mengubah `active` menjadi 1.
- `EditResult` yang `ok: false` membuat strand tidak berubah dan mengisi `message`.

- [ ] **Step 1: Tulis tes yang gagal**

```ts
const start = (cat = sampleCatalog) => reduce(initialState, { type: 'start', mode: 'single', strand: buildBase(strandOf('senar',16,[]), ['pink','mutiara'], 'seling', cat), source: { kind: 'nol' } }, cat);
test('undo mengembalikan strand sebelum aksi', () => {
  const s1 = start(); const s2 = reduce(s1, { type: 'placeHiasan', beadId: 'ikan', atIndex: 3 }, sampleCatalog);
  expect(reduce(s2, { type: 'undo' }, sampleCatalog).strands).toEqual(s1.strands);
});
test('tapBase ignores unavailable bead', () => {
  const s1 = start(); const s2 = reduce(s1, { type: 'tapBase', beadId: 'rose', atIndex: 0 }, sampleCatalog);
  expect(s2.strands).toEqual(s1.strands); expect(s2.message).toBe(ERROR_TEXT.habis);
});
test('setWrist menjaga panjang pas', () => {
  const s = reduce(start(), { type: 'setWrist', wristCm: 18 }, sampleCatalog);
  expect(lengthStatus(s.strands[0], sampleCatalog).state).toBe('pas');
});
test('clear tidak pernah mengosongkan gelang', () => {
  const s = reduce(start(), { type: 'clear' }, sampleCatalog);
  expect(s.strands[0].items.length).toBeGreaterThan(0);
});
test('makePartner mengisi gelang kedua di mode couple', () => {
  const c = reduce(initialState, { type: 'start', mode: 'couple', strand: start().strands[0], source: { kind: 'nol' } }, sampleCatalog);
  const s = reduce(c, { type: 'makePartner' }, sampleCatalog);
  expect(s.strands).toHaveLength(2); expect(s.active).toBe(1);
});
test('history dibatasi 30', () => { /* 40x applyPattern -> history.length === 30 */ });
```

- [ ] **Step 2: Jalankan tes dan pastikan gagal**

Run: `npm test -- src/builder`
Expected: FAIL

- [ ] **Step 3: Tulis `reducer.ts` dan `store.ts`**

- [ ] **Step 4: Jalankan tes dan pastikan lulus**

Run: `npm test`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat(builder): reducer with undo and session-persisted store"
```

---

### Task 10: Beranda

**Files:**
- Modify: `src/app/page.tsx`
- Create: `src/components/DoorButton.tsx`, `src/components/CollectionCard.tsx`
- Test: `src/app/page.test.tsx` (perluas)

**Interfaces:**
- Consumes: `StitchArt` (Task 8), `BraceletView` (Task 7), `getCatalog` (Task 2).
- Produces: `<CollectionCard design catalog />`, yang dipakai lagi di Task 12.

Isi halaman, dari atas ke bawah, mengikuti mockup `visual-style-v5.html` opsi C:
1. `StitchArt kind="bow"` dengan animasi.
2. Label "HANDMADE WITH LOVE".
3. `<h1>` "Sehati *Beads*".
4. `BraceletView` dari koleksi pertama, ukuran 160.
5. Tiga tombol pintu dengan teks dan link persis:
   - "Rakit Gelangmu" (`/rakit`) sebagai tombol utama, isi gelap.
   - "Lihat Koleksi" (`/koleksi`) dengan garis.
   - "Gelang Couple" (`/couple`) dengan garis.

Lalu, dipisah `StitchArt kind="divider"`:
- Bagian "Koleksi" berisi 3 `CollectionCard`.
- Bagian "Cara kerja" berisi 3 langkah singkat: "Pilih tali & ukuran", "Rakit manik & hiasan", dan "Pesan lewat WhatsApp".

- [ ] **Step 1: Tulis tes yang gagal**

```tsx
test('tiga pintu dengan tujuan benar', () => {
  render(<Home />);
  expect(screen.getByRole('link', { name: 'Rakit Gelangmu' })).toHaveAttribute('href', '/rakit');
  expect(screen.getByRole('link', { name: 'Lihat Koleksi' })).toHaveAttribute('href', '/koleksi');
  expect(screen.getByRole('link', { name: 'Gelang Couple' })).toHaveAttribute('href', '/couple');
});
test('menampilkan koleksi contoh', () => { render(<Home />); expect(screen.getByText('Peony')).toBeInTheDocument(); });
```

- [ ] **Step 2: Jalankan tes dan pastikan gagal**

Run: `npm test -- src/app/page`
Expected: FAIL

- [ ] **Step 3: Bangun beranda**

- [ ] **Step 4: Jalankan tes dan pastikan lulus**

Run: `npm test`
Expected: PASS

- [ ] **Step 5: Cek visual di ukuran HP**

Jalankan `npm run dev`. Ambil screenshot `http://localhost:3000` dengan headless Chrome di ukuran `--window-size=390,844`.
Expected: pita tidak menimpa teks, tiga tombol terlihat tanpa scroll, dan tidak ada scroll horizontal.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat(home): landing page with bow, three doors and sections"
```

---

### Task 11: Jalur Rakit: pilih pintu, tali dan ukuran, "Bantu aku pilih"

**Files:**
- Create: `src/app/rakit/page.tsx`, `src/app/rakit/tali/page.tsx`, `src/app/rakit/bantu/page.tsx`, `src/components/CordPicker.tsx`
- Test: `src/app/rakit/rakit.test.tsx`

**Interfaces:**
- Consumes: `useBuilder` (Task 9), `suggestDesigns` (Task 6), `buildBase` (Task 4).
- Produces: route `/rakit/tali?next=<route>&from=<nol|bantu>` dan `<CordPicker value onChange />` (tali dan pergelangan, dipakai lagi di Task 13).

Alur:
- `/rakit` punya tiga pintu, dengan "Mulai dari inspirasi" sebagai tombol utama:
  - **Inspirasi** ke `/koleksi?remix=1`.
  - **"Bantu aku pilih"** ke `/rakit/tali?next=/rakit/bantu`.
  - **"Rakit dari nol"** ke `/rakit/tali?next=/rakit/editor&from=nol`.
- `/rakit/tali`:
  - Pilih tali (kartu pilihan berisi swatch, nama, dan catatan; tali habis tampil abu-abu).
  - Pilih pergelangan (chip dari `wristOptionsCm`) dan link "cara ukur pakai benang". Link ini membuka lembar bawah berisi 3 langkah: lilitkan benang, tandai, lalu ukur dengan penggaris.
  - "Lanjut" baru aktif setelah tali dan ukuran dipilih.
  - Untuk `from=nol`, dispatch `start` dengan `buildBase` memakai dua manik dasar pertama yang tersedia dan pola `seling`.
- `/rakit/bantu`:
  - Tiga pertanyaan di satu layar: vibe (3 chip: Kalem / Ceria / Couple), warna favorit (baris manik dasar yang tersedia), dan nama/inisial (input opsional).
  - Tombol "Lihat usulan" menampilkan 3 `BraceletView` dari `suggestDesigns`.
  - Tap salah satu usulan akan dispatch `start` dan membuka `/rakit/editor`.

- [ ] **Step 1: Tulis tes yang gagal**

```tsx
test('/rakit: inspirasi adalah tombol utama', () => { /* render, cek link pertama bernama "Mulai dari inspirasi" href "/koleksi?remix=1" */ });
test('/rakit/tali: Lanjut nonaktif sampai tali dan ukuran dipilih', async () => { /* klik tali, cek disabled, klik 16, cek enabled */ });
test('/rakit/tali: tali habis tidak bisa dipilih', () => { /* ubah katalog uji: benang.available=false -> pilihan aria-disabled */ });
test('/rakit/bantu: menampilkan 3 usulan setelah menjawab', async () => { /* pilih Kalem + Pink, klik "Lihat usulan", cek 3 tombol "Pakai desain ini" */ });
```

Untuk tes halaman, mock `next/navigation` (`useRouter`, `useSearchParams`). `getCatalog` bisa ditimpa lewat `vi.mock('@/catalog')`.

- [ ] **Step 2: Jalankan tes dan pastikan gagal**

Run: `npm test -- src/app/rakit`
Expected: FAIL

- [ ] **Step 3: Bangun tiga halaman dan `CordPicker`**

- [ ] **Step 4: Jalankan tes dan pastikan lulus**

Run: `npm test`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat(rakit): entry doors, cord and wrist picker, guided suggestions"
```

---

### Task 12: Editor dua lapis

**Files:**
- Create: `src/app/rakit/editor/page.tsx`, `src/components/BeadTray.tsx`, `src/components/PatternSheet.tsx`, `src/components/LengthMeter.tsx`, `src/components/WordSheet.tsx`, `src/components/Toast.tsx`
- Test: `src/app/rakit/editor/editor.test.tsx`

**Interfaces:**
- Consumes: `useBuilder` (Task 9), `BraceletView` (Task 7), `PATTERNS` (Task 4), `lengthStatus` (Task 3), `ERROR_TEXT` (Task 5).
- Produces: route `/rakit/editor`. Tombol "Lanjut" membuka `/kartu`. Di mode couple, editor juga dipakai Task 13 dengan tab "Gelang 1" dan "Gelang 2".

Tata letak di HP, dari atas ke bawah:
1. `BraceletView` ukuran 260. Bagian ini sticky di atas.
2. `LengthMeter`, misalnya "terisi 14,2 / 17 cm". Warnanya mengikuti status: kurang abu, pas hijau lembut, lebih merah lembut, dengan teks status.
3. Baris alat: "✨ Isi pola" (membuka `PatternSheet`), "↶ Undo", dan "Kosongkan".
4. `BeadTray` dengan dua tab, **Dasar** dan **Hiasan**. Tab Hiasan punya sub-filter Huruf / Charm / Bentuk dan tombol "Ketik nama" (membuka `WordSheet`).
5. Tombol "Lanjut" di bawah, yang hanya aktif kalau state `pas`.

Interaksi:
- **Tab Dasar:** tap manik di baki untuk mengganti item dasar yang terpilih di gelang (tap manik di gelang untuk memilihnya). Kalau tidak ada yang terpilih, manik ditambahkan.
- **Tab Hiasan:** tap hiasan di baki untuk mengaktifkan mode "pasang". Gelang menampilkan titik-titik sisip, dan tap titik akan dispatch `placeHiasan`.
- **Hiasan di gelang:** tap hiasan memunculkan menu kecil "Pindah" / "Hapus". "Pindah" memakai mode titik sisip yang sama.
- **`message`:** tampil sebagai `Toast` selama 3 detik, lalu dispatch `dismissMessage`.
- **Manik habis:** tampil abu-abu dengan label kecil "habis" dan `aria-disabled`.

Tampilan `PatternSheet` dan `WordSheet`:
- `PatternSheet` mengikuti demo `isi-pola.html`: pilih 2–4 warna (dengan nomor urut), lalu pilih pola. Tombol "Pakai" melakukan dispatch `applyPattern`.
- `WordSheet`: input teks dan tombol "Masukkan". Tombol ini dispatch aksi `insertWord` dengan `atIndex: -1`. Di reducer, `atIndex: -1` berarti panggil `insertWordCentered` (Task 5).

- [ ] **Step 1: Tulis tes yang gagal**

```tsx
test('Lanjut nonaktif saat kurang dan aktif setelah Isi pola', async () => { /* start dengan strand kosong-pendek via store, cek disabled; buka Isi pola, pilih Pink+Mutiara, Selang-seling, Pakai; cek enabled */ });
test('mengetik nama dengan karakter tak tersedia menampilkan toast', async () => { /* WordSheet "Nara❤" -> teks "Huruf ini belum tersedia: ❤" */ });
test('manik habis di baki tidak bisa dipilih', () => { /* Rose aria-disabled="true" */ });
test('Undo mengembalikan gelang', async () => { /* pasang ikan, klik Undo, Ikan hilang dari alt list */ });
test('marks collection with unavailable bead', () => { /* render CollectionCard 'cloud' -> teks "sementara habis" */ });
```

Tes terakhir menguji `CollectionCard` dari Task 10, yang dipakai juga di Task 13. Tes itu ditaruh di sini karena aturan "habis" ada di task ini. Tambahkan label tersebut di `CollectionCard`.

- [ ] **Step 2: Jalankan tes dan pastikan gagal**

Run: `npm test -- editor`
Expected: FAIL

- [ ] **Step 3: Bangun editor dan komponennya**

- [ ] **Step 4: Jalankan tes dan pastikan lulus**

Run: `npm test`
Expected: PASS

- [ ] **Step 5: Cek manual di ukuran HP**

Jalankan `npm run dev`. Di ukuran 390×844, jalankan alur dari "Rakit dari nol", Isi pola, pasang Ikan, Ketik "NARA", sampai Lanjut.
Expected: semua bisa dilakukan dengan jempol, gelang selalu terlihat, dan tidak ada scroll horizontal.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat(editor): two-layer bracelet editor with patterns, ornaments and words"
```

---

### Task 13: Koleksi dan jalur couple

**Files:**
- Create: `src/app/koleksi/page.tsx`, `src/app/koleksi/[slug]/page.tsx`, `src/app/couple/page.tsx`
- Modify: `src/app/rakit/editor/page.tsx` (tab gelang dan tombol "Buat pasangannya" untuk mode couple)
- Test: `src/app/koleksi/koleksi.test.tsx`, `src/app/couple/couple.test.tsx`

**Interfaces:**
- Consumes: `CollectionCard` (Task 10), `CordPicker` (Task 11), `useBuilder` (Task 9).
- Produces: route `/koleksi`, `/koleksi/[slug]`, dan `/couple`.

Aturan:
- `/koleksi` menampilkan semua koleksi. Dengan `?remix=1`, judulnya menjadi "Pilih inspirasimu".
- `/koleksi/[slug]` menampilkan `BraceletView` besar, nama, deskripsi, dan harga (atau "harga dikonfirmasi admin"), plus `CordPicker` yang terisi dari desain.
  - **"Beli apa adanya":** dispatch `start` dengan `source: { kind: 'koleksi', slug }` (strand disesuaikan ke ukuran pilihan lewat `setWrist`), lalu buka `/kartu`.
  - **"Remix desain ini":** sama, tapi membuka `/rakit/editor`.
  - Kedua tombol nonaktif kalau koleksi "sementara habis".
- `/couple`:
  - Penjelasan singkat dan tiga pintu yang sama seperti `/rakit`. Semua pintu dispatch dengan `mode: 'couple'`.
  - Di editor mode couple, muncul tab "Gelang 1" / "Gelang 2".
  - Kalau gelang 2 belum ada, tab "Gelang 2" berisi tombol "Buat pasangannya" (dispatch `makePartner`).
  - Setiap gelang punya `CordPicker` sendiri, yang dibuka dari ikon ukuran di atas gelang.
  - "Lanjut" aktif hanya kalau kedua gelang `pas`.

- [ ] **Step 1: Tulis tes yang gagal**

```tsx
test('Beli apa adanya menuju /kartu dengan sumber koleksi', async () => { /* render [slug]=peony, klik, cek router.push('/kartu') & store.source */ });
test('Remix menuju editor', async () => { /* cek router.push('/rakit/editor') */ });
test('koleksi habis menonaktifkan tombol beli', () => { /* slug=cloud -> kedua tombol disabled */ });
test('couple: Lanjut aktif hanya setelah gelang 2 dibuat', async () => { /* mode couple, cek disabled, klik "Buat pasangannya", cek enabled */ });
```

- [ ] **Step 2: Jalankan tes dan pastikan gagal**

Run: `npm test -- koleksi couple`
Expected: FAIL

- [ ] **Step 3: Bangun halaman dan tab couple di editor**

- [ ] **Step 4: Jalankan tes dan pastikan lulus**

Run: `npm test`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: collection pages and couple flow"
```

---

### Task 14: Kartu packaging (preview lokal)

**Files:**
- Create: `src/card/config.ts`, `src/card/image.ts`, `src/components/CardPreview.tsx`, `src/components/PhotoCropper.tsx`, `src/app/kartu/page.tsx`, `src/app/siap/page.tsx`
- Test: `src/card/image.test.ts`, `src/app/kartu/kartu.test.tsx`

**Interfaces:**
- Consumes: `useBuilder` (Task 9), `BraceletView` (Task 7), `StitchArt` (Task 8).
- Produces:
```ts
export const CARD = { widthMm: 60, heightMm: 90, holeTopMm: 6, photoDiameterMm: 40 } as const; // CONTOH — ganti dengan ukuran kartu asli
export function acceptImageType(mime: string): boolean;                       // image/jpeg, image/png, image/webp
export function fitWithin(w: number, h: number, max?: number): { w: number; h: number }; // default 2500, tidak pernah membesarkan
export async function compressImage(file: File, max?: number): Promise<Blob>;   // canvas → JPEG 0.9
export const PHOTO_TYPE_ERROR = 'Pakai foto JPG atau PNG ya';
// <CardPreview strands card scale? />  — kartu dengan lubang gantung, foto bulat (atau pita untuk kartu biasa), teks miring, gelang tergantung
```
- Produces: route `/kartu`. "Selesai" membuka `/siap`, yaitu halaman sementara yang menampilkan ringkasan dan `CardPreview`. Halaman ini diganti di Rencana 2.

Aturan:
- **Pilihan kartu:** chip "Kartu biasa" / "Kartu foto".
- **Kartu foto:** tombol unggah dengan `accept="image/jpeg,image/png,image/webp"`.
  - Kalau tipenya tidak diterima, tampilkan `PHOTO_TYPE_ERROR`.
  - Kalau diterima, foto dikompres dengan `compressImage`, lalu `URL.createObjectURL` disimpan di `card.photoUrl` dan ikut tersimpan lewat sessionStorage. Catatan: object URL tidak bertahan setelah reload. Itu diterima untuk Rencana 1 dan akan diganti dengan unggahan sungguhan di Rencana 2.
- `PhotoCropper`: geser dengan seret dan zoom dengan slider (1–3). Hasilnya disimpan di `card.crop`.
- **Teks:** input opsional, maksimum 24 karakter.
- **Couple:** `CardPreview` menggantung dua gelang berdampingan dan sedikit bertumpuk.
- **Posisi gelang:** tergantung lewat lubang di atas kartu. Bagian atas lingkaran gelang melewati lubang, dan sisanya menutupi bagian bawah foto, seperti mockup `alur-v1.html` langkah 4.

- [ ] **Step 1: Tulis tes yang gagal**

```ts
test('acceptImageType', () => {
  expect(acceptImageType('image/jpeg')).toBe(true); expect(acceptImageType('image/png')).toBe(true);
  expect(acceptImageType('image/webp')).toBe(true); expect(acceptImageType('image/heic')).toBe(false);
  expect(acceptImageType('application/pdf')).toBe(false);
});
test('fitWithin', () => {
  expect(fitWithin(6000, 4000)).toEqual({ w: 2500, h: 1667 });
  expect(fitWithin(4000, 6000)).toEqual({ w: 1667, h: 2500 });
  expect(fitWithin(800, 600)).toEqual({ w: 800, h: 600 });
});
// kartu.test.tsx
test('file HEIC menampilkan pesan', async () => { /* upload File type image/heic -> teks PHOTO_TYPE_ERROR */ });
test('teks kartu dibatasi 24 karakter', async () => { /* ketik 30 karakter -> value length 24 */ });
test('kartu biasa tidak meminta foto', async () => { /* pilih Kartu biasa -> tombol unggah tidak ada, Selesai aktif */ });
```

`compressImage` tidak diuji di jsdom karena tidak ada canvas. Fungsi ini diverifikasi manual di Step 5.

- [ ] **Step 2: Jalankan tes dan pastikan gagal**

Run: `npm test -- card kartu`
Expected: FAIL

- [ ] **Step 3: Bangun `config.ts`, `image.ts`, `CardPreview`, `PhotoCropper`, `/kartu`, dan `/siap`**

- [ ] **Step 4: Jalankan tes dan pastikan lulus**

Run: `npm test`
Expected: PASS

- [ ] **Step 5: Cek manual**

Jalankan `npm run dev` di ukuran 390×844. Unggah JPG 4000×3000, geser, dan zoom. Lalu ulangi dengan mode couple.
Expected: preview menampilkan gelang tergantung di kartu dengan foto, dan berat blob hasil kompresi di bawah 1,5 MB (cek di DevTools atau log sementara).

- [ ] **Step 6: Jalankan seluruh tes, lint, dan build**

Run: `npm test && npm run lint && npm run build`
Expected: semua lulus tanpa error.

- [ ] **Step 7: Commit**

```bash
git add -A && git commit -m "feat(card): packaging card with photo crop and live preview"
```

---

## Cakupan spec vs rencana

| Bagian spec | Task |
|---|---|
| 6 Identitas visual | 1, 8, 10 |
| 7.1 Beranda | 10 |
| 7.2 Koleksi | 13 |
| 7.3 Tiga pintu, tali, ukuran | 11 |
| 7.4 Editor dua lapis, aturan panjang, stok | 3, 4, 5, 9, 12 |
| 7.5 Couple | 6, 13 |
| 7.6 Kartu packaging | 14 |
| 7.7 Video, 7.8 Siap/keranjang/WA | Rencana 2 |
| 7.9 Lembar produksi, 7.10 data admin, 8 privasi dan masa simpan, 9 pengolahan foto | Rencana 3 (unggah foto privat: Rencana 2) |
