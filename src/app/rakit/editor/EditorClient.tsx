'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Shell from '@/components/Shell';
import { useBuilder } from '@/builder/store';
import { useMounted } from '@/builder/useMounted';
import EditorBody from './EditorBody';
import CoupleTabs, { PANEL_ID, TAB_IDS } from './CoupleTabs';

export default function EditorClient() {
  const router = useRouter();
  // Render hanya setelah mount agar HTML server tidak berbeda dari sessionStorage.
  const mounted = useMounted();
  const strand = useBuilder(s => s.strands[s.active]);
  const couple = useBuilder(s => s.mode === 'couple');
  const active = useBuilder(s => s.active);
  const source = useBuilder(s => s.source);
  // Pesanan koleksi adalah produk jadi: tidak bisa diubah, kembali ke halaman produk.
  const koleksiSlug = source?.kind === 'koleksi' ? source.slug : undefined;

  useEffect(() => {
    if (!mounted) return;
    if (!strand) router.replace('/rakit');
    else if (koleksiSlug !== undefined) router.replace(`/koleksi/${koleksiSlug}`);
  }, [mounted, strand, koleksiSlug, router]);

  if (!mounted || !strand || koleksiSlug !== undefined) return null;
  return (
    <Shell>
      <h1 className="sr-only">Rakit gelang</h1>
      {couple && <CoupleTabs />}
      <div role={couple ? 'tabpanel' : undefined} id={couple ? PANEL_ID : undefined} aria-labelledby={couple ? TAB_IDS[active] : undefined}>
        <EditorBody key={active} strand={strand} />
      </div>
    </Shell>
  );
}
