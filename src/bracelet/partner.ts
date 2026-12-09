import { findBead, isTali, makeUid } from '@/catalog';
import type { Catalog, Strand } from '@/catalog';

// Gelang pasangan: dua warna dasar terbanyak saling bertukar, hiasan, huruf, dan tali kosong tetap.
export function makePartner(strand: Strand, catalog: Catalog): Strand {
  const counts = new Map<string, number>(); // Map menjaga urutan kemunculan pertama
  for (const it of strand.items) {
    const b = findBead(catalog, it.beadId);
    if (b.layer === 'dasar' && !isTali(b)) counts.set(it.beadId, (counts.get(it.beadId) ?? 0) + 1);
  }
  // sort stabil: seri dipecah urutan kemunculan pertama
  const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const swap = new Map<string, string>();
  if (ranked.length >= 2) {
    swap.set(ranked[0][0], ranked[1][0]);
    swap.set(ranked[1][0], ranked[0][0]);
  }
  const groups = new Map<string, string>();
  const items = strand.items.map(it => {
    let groupId: string | undefined;
    if (it.groupId) {
      groupId = groups.get(it.groupId);
      if (!groupId) {
        groupId = makeUid();
        groups.set(it.groupId, groupId);
      }
    }
    const dasar = findBead(catalog, it.beadId).layer === 'dasar';
    const beadId = dasar ? (swap.get(it.beadId) ?? it.beadId) : it.beadId;
    return groupId ? { uid: makeUid(), beadId, groupId } : { uid: makeUid(), beadId };
  });
  return { cordId: strand.cordId, wristCm: strand.wristCm, items };
}
