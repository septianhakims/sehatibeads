'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import Shell from '@/components/Shell';
import { useBuilder } from '@/builder/store';
import EditorBody from './EditorBody';
import CoupleTabs, { PANEL_ID, TAB_IDS } from './CoupleTabs';

const subscribe = () => () => {};

export default function EditorClient() {
  const router = useRouter();
  // Render hanya setelah mount agar HTML server tidak berbeda dari sessionStorage.
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const strand = useBuilder(s => s.strands[s.active]);
  const couple = useBuilder(s => s.mode === 'couple');
  const active = useBuilder(s => s.active);

  useEffect(() => {
    if (mounted && !strand) router.replace('/rakit');
  }, [mounted, strand, router]);

  if (!mounted || !strand) return null;
  return (
    <Shell>
      {couple && <CoupleTabs />}
      <div role={couple ? 'tabpanel' : undefined} id={couple ? PANEL_ID : undefined} aria-labelledby={couple ? TAB_IDS[active] : undefined}>
        <EditorBody key={active} strand={strand} />
      </div>
    </Shell>
  );
}
