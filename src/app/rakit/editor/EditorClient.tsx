'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import Shell from '@/components/Shell';
import { useBuilder } from '@/builder/store';
import EditorBody from './EditorBody';

const subscribe = () => () => {};

export default function EditorClient() {
  const router = useRouter();
  // Render hanya setelah mount agar HTML server tidak berbeda dari sessionStorage.
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const strand = useBuilder(s => s.strands[s.active]);

  useEffect(() => {
    if (mounted && !strand) router.replace('/rakit');
  }, [mounted, strand, router]);

  if (!mounted || !strand) return null;
  return (
    <Shell>
      <EditorBody strand={strand} />
    </Shell>
  );
}
