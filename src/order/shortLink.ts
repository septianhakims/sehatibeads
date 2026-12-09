// Link pendek /d/<id> untuk pesan WhatsApp. [Keputusan pemilik 2026-12-09]
// id diturunkan dari kode desainnya (SHA-256), jadi desain yang sama selalu dapat id yang sama
// dan menyimpan ulang tidak menambah baris di database.

const ID_LEN = 8;
const ID_SPACE = 36 ** ID_LEN; // 8 karakter base36 ≈ 2,8 triliun kemungkinan
// Kode desain paling panjang yang diterima: jauh di atas couple terpanjang, tapi membatasi isi sampah.
const MAX_KODE = 4000;

export async function shortId(kode: string): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(kode)));
  // 6 byte pertama (48 bit) masih aman dihitung sebagai number biasa.
  let n = 0;
  for (let i = 0; i < 6; i++) n = n * 256 + digest[i];
  return (n % ID_SPACE).toString(36).padStart(ID_LEN, '0');
}

export function isShortId(id: unknown): id is string {
  return typeof id === 'string' && /^[0-9a-z]{8}$/.test(id);
}

// Hanya karakter format link desain (lihat share.ts), supaya isi database tetap bersih.
export function isKode(kode: unknown): kode is string {
  return typeof kode === 'string' && kode.length > 0 && kode.length <= MAX_KODE && /^[a-z0-9\-.,:!]+$/.test(kode);
}
