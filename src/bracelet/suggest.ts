import { colorBeads } from '@/catalog';
import type { Catalog, Strand } from '@/catalog';
import { buildBase } from './pattern';
import type { PatternId } from './pattern';
import { insertWordCentered } from './hiasan';

export type Vibe = 'kalem' | 'ceria' | 'couple';
export interface SuggestInput { vibe: Vibe; favoriteBeadId: string; name?: string; cordId: string; wristCm: number; }

type Slot = 'fav' | { list: 'netral' | 'warna'; index: number };
interface Plan { slots: Slot[]; pattern: PatternId }

const N = (index: number): Slot => ({ list: 'netral', index });
const W = (index: number): Slot => ({ list: 'warna', index });

const PLANS: Record<Vibe, Plan[]> = {
  kalem: [
    { slots: ['fav', N(0)], pattern: 'seling' },
    { slots: ['fav', N(0), N(1)], pattern: 'gradasi' },
    { slots: [N(0), 'fav'], pattern: 'tengah' },
  ],
  ceria: [
    { slots: ['fav', W(0), W(1), W(2)], pattern: 'acak' },
    { slots: ['fav', W(0)], pattern: 'blok' },
    { slots: ['fav', W(1)], pattern: 'seling' },
  ],
  couple: [
    { slots: ['fav', N(0)], pattern: 'seling' },
    { slots: ['fav', N(0)], pattern: 'tengah' },
    { slots: ['fav', W(0)], pattern: 'seling' },
  ],
};

export function suggestDesigns(input: SuggestInput, catalog: Catalog): Strand[] {
  const dasar = colorBeads(catalog).filter(b => b.available);
  const fav = dasar.some(b => b.id === input.favoriteBeadId) ? input.favoriteBeadId : dasar[0]?.id;
  if (!fav) return [];
  const lists = {
    netral: dasar.filter(b => b.mood === 'netral' && b.id !== fav).map(b => b.id),
    warna: dasar.filter(b => b.mood === 'warna' && b.id !== fav).map(b => b.id),
  };

  const resolve = (slots: Slot[]): string[] => {
    const used = new Set<string>([fav]);
    return slots.map(slot => {
      if (slot === 'fav') return fav;
      const other = slot.list === 'netral' ? 'warna' : 'netral';
      const wanted = lists[slot.list][slot.index];
      let id = wanted && !used.has(wanted) ? wanted : undefined;
      id ??= lists[slot.list].find(x => !used.has(x)) ?? lists[other].find(x => !used.has(x));
      id ??= fav;
      used.add(id);
      return id;
    });
  };

  return PLANS[input.vibe].map(plan => {
    const empty: Strand = { cordId: input.cordId, wristCm: input.wristCm, items: [] };
    const strand = buildBase(empty, resolve(plan.slots), plan.pattern, catalog, 1);
    if (!input.name) return strand;
    const r = insertWordCentered(strand, input.name, catalog);
    return r.ok ? r.strand : strand;
  });
}
