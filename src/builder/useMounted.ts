import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

// True hanya setelah hydrate, agar HTML server tidak berbeda dari sessionStorage.
export function useMounted(): boolean {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
