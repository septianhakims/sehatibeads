import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { getCatalog } from '@/catalog';
import type { Catalog } from '@/catalog';
import { initialState, reduce } from './reducer';
import type { Action, BuilderState } from './reducer';

export type BuilderStore = BuilderState & { dispatch: (action: Action) => void };

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

// Gelang tersimpan sah bila bentuknya benar dan semua id tali/manik ada di katalog.
function strandsValid(strands: unknown, catalog: Catalog): boolean {
  if (!Array.isArray(strands)) return false;
  return strands.every(
    s =>
      isObject(s) &&
      typeof s.wristCm === 'number' &&
      catalog.cords.some(c => c.id === s.cordId) &&
      Array.isArray(s.items) &&
      s.items.every(it => isObject(it) && typeof it.uid === 'string' && catalog.beads.some(b => b.id === it.beadId)),
  );
}

// Data sessionStorage bisa basi (katalog berubah): kalau ada gelang yang tidak sah, semua gelang dibuang
// dan halaman mengalihkan ke /rakit.
function sanitize(persisted: unknown, catalog: Catalog): Partial<BuilderState> {
  if (!isObject(persisted)) return {};
  const p = persisted as Partial<BuilderState>;
  if (strandsValid(p.strands, catalog)) return p;
  return { ...p, strands: [], mode: 'single', active: 0 };
}

export const useBuilder = create<BuilderStore>()(
  persist(
    (set, get) => ({
      ...initialState,
      dispatch: action => {
        const { dispatch, ...current } = get();
        void dispatch;
        set(reduce(current, action, getCatalog()));
      },
    }),
    {
      name: 'sehati-builder',
      version: 1,
      storage: createJSONStorage(() => sessionStorage),
      // Versi 0 punya bentuk yang sama; pembersihan dilakukan di merge.
      migrate: persisted => persisted as BuilderStore,
      merge: (persisted, current) => ({ ...current, ...sanitize(persisted, getCatalog()) }),
      // Riwayat dan pesan tidak disimpan; foto data: besar bisa melampaui kuota sessionStorage.
      partialize: ({ history, message, card, ...rest }) => {
        void history;
        void message;
        const { photoUrl, ...cardRest } = card;
        const keepPhoto = photoUrl !== undefined && !photoUrl.startsWith('data:');
        return { ...rest, card: keepPhoto ? { ...cardRest, photoUrl } : cardRest };
      },
    },
  ),
);
