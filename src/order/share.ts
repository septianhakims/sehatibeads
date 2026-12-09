import type { Catalog, Strand } from '@/catalog';

// Desain yang dikirim lewat link WhatsApp. [Keputusan pemilik 2026-12-09]
// Seluruh desain dikodekan jadi satu teks: di bagian # link panjang /desain (tidak terkirim ke server),
// atau disimpan di database untuk link pendek /d/<id> (lihat store.ts).
export interface SharedDesign { strands: Strand[]; card: 'biasa' | 'foto'; }

export type DecodeResult = { ok: true; design: SharedDesign } | { ok: false; reason: string };

// Format versi 1:  1!<kartu b|f>!<gelang>[!<gelang 2>]
// Gelang:          <id tali>,<lingkar cm>,<deret>     contoh: senar,16,pink.tali:20.lilac
// Deret:           id manik dipisah titik; ":n" = n kali berturut-turut.
// Hanya huruf kecil, angka, dan - . , : ! supaya link utuh di WhatsApp (* _ ~ dipakai WA untuk format teks).
const VERSION = '1';
const MAX_RUN = 500;

function encodeStrand(strand: Strand): string {
  const runs: string[] = [];
  let i = 0;
  while (i < strand.items.length) {
    const id = strand.items[i].beadId;
    let n = 1;
    while (i + n < strand.items.length && strand.items[i + n].beadId === id) n++;
    runs.push(n > 1 ? `${id}:${n}` : id);
    i += n;
  }
  return [strand.cordId, String(strand.wristCm), runs.join('.')].join(',');
}

export function encodeDesign(design: SharedDesign): string {
  return [VERSION, design.card === 'foto' ? 'f' : 'b', ...design.strands.map(encodeStrand)].join('!');
}

export function decodeDesign(code: string, catalog: Catalog): DecodeResult {
  const bad = (reason = 'Link desain tidak lengkap atau rusak.'): DecodeResult => ({ ok: false, reason });
  const parts = code.split('!');
  if (parts[0] !== VERSION || parts.length < 3 || parts.length > 4) return bad();
  const card = parts[1] === 'b' ? 'biasa' : parts[1] === 'f' ? 'foto' : null;
  if (!card) return bad();

  const strands: Strand[] = [];
  const unknown: string[] = [];
  for (const [si, raw] of parts.slice(2).entries()) {
    const [cordId, wrist, deret, ...rest] = raw.split(',');
    const wristCm = Number(wrist);
    if (rest.length > 0 || !deret || !(wristCm > 0)) return bad();
    if (!catalog.cords.some(c => c.id === cordId)) return bad(`Tali tidak dikenal: ${cordId}`);
    const items: Strand['items'] = [];
    for (const run of deret.split('.')) {
      const [id, count, ...more] = run.split(':');
      const n = count === undefined ? 1 : Number(count);
      if (more.length > 0 || !id || !Number.isInteger(n) || n < 1 || n > MAX_RUN) return bad();
      if (!catalog.beads.some(b => b.id === id)) {
        if (!unknown.includes(id)) unknown.push(id);
        continue;
      }
      for (let k = 0; k < n; k++) items.push({ uid: `g${si}-${items.length}`, beadId: id });
    }
    strands.push({ cordId, wristCm, items });
  }
  if (unknown.length > 0) return bad(`Manik tidak dikenal: ${unknown.join(', ')}`);
  return { ok: true, design: { strands, card } };
}
