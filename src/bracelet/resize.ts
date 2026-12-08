import { findBead, makeUid } from '@/catalog';
import type { Catalog, Strand, StrandItem } from '@/catalog';
import { lengthStatus } from './length';

const MAX_ITERATIONS = 500;

// Manik dasar pertama yang tersedia menurut urutan katalog.
export function firstAvailableBase(catalog: Catalog) {
  return catalog.beads.find(b => b.layer === 'dasar' && b.available);
}

function distanceToTarget(strand: Strand, catalog: Catalog): number {
  const { filledMm, targetMm } = lengthStatus(strand, catalog);
  return Math.abs(filledMm - targetMm);
}

// Menyesuaikan jumlah manik dasar sampai panjang pas. Hiasan tidak disentuh.
export function resizeBase(strand: Strand, catalog: Catalog): Strand {
  let current: Strand = { ...strand, items: [...strand.items] };
  let prev: Strand | null = null;
  let prevState: string | null = null;

  for (let guard = 0; guard < MAX_ITERATIONS; guard++) {
    const st = lengthStatus(current, catalog);
    if (st.state === 'pas') return current;

    // Satu langkah melompati pita toleransi: berhenti, ambil yang terdekat ke target.
    if (prev && prevState && prevState !== st.state) {
      return distanceToTarget(prev, catalog) < distanceToTarget(current, catalog) ? prev : current;
    }

    const baseIdx: number[] = [];
    current.items.forEach((it, i) => {
      if (findBead(catalog, it.beadId).layer === 'dasar') baseIdx.push(i);
    });

    let w: number;
    let fallbackId: string | null = null;
    if (baseIdx.length > 0) {
      w = baseIdx.reduce((sum, i) => sum + findBead(catalog, current.items[i].beadId).widthMm, 0) / baseIdx.length;
    } else {
      if (st.state === 'lebih') return current;
      const fallback = firstAvailableBase(catalog);
      if (!fallback) return current;
      fallbackId = fallback.id;
      w = fallback.widthMm;
    }

    const n = Math.max(1, Math.round(Math.abs(st.targetMm - st.filledMm) / w));
    let next: StrandItem[];

    if (st.state === 'kurang') {
      if (baseIdx.length === 0) {
        const extra = Array.from({ length: n }, () => ({ uid: makeUid(), beadId: fallbackId as string }));
        next = [...current.items, ...extra];
      } else {
        const picked = new Set<number>();
        for (let t = 0; t < n; t++) picked.add(baseIdx[Math.floor(((t + 0.5) * baseIdx.length) / n)]);
        next = [];
        current.items.forEach((it, i) => {
          next.push(it);
          if (picked.has(i)) next.push({ uid: makeUid(), beadId: it.beadId });
        });
      }
    } else {
      const picked = new Set<number>();
      for (let t = 0; t < n; t++) picked.add(baseIdx[Math.floor(((t + 0.5) * baseIdx.length) / n)]);
      next = current.items.filter((_, i) => !picked.has(i));
    }

    prev = current;
    prevState = st.state;
    current = { ...current, items: next };
  }
  return current;
}
