import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useMounted } from './useMounted';
import { useBuilder } from './store';

// Setelah hydrate, kembali ke /rakit kalau belum ada gelang. `ready` true bila halaman boleh dirender.
export function useRequireStrands(): boolean {
  const router = useRouter();
  const mounted = useMounted();
  const has = useBuilder(s => s.strands.length > 0);
  useEffect(() => {
    if (mounted && !has) router.replace('/rakit');
  }, [mounted, has, router]);
  return mounted && has;
}
