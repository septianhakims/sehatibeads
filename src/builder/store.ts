import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { getCatalog } from '@/catalog';
import { initialState, reduce } from './reducer';
import type { Action, BuilderState } from './reducer';

export type BuilderStore = BuilderState & { dispatch: (action: Action) => void };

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
      storage: createJSONStorage(() => sessionStorage),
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
