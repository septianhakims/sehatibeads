'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import BraceletView from '@/components/BraceletView';
import BeadTray from '@/components/BeadTray';
import type { TrayTab } from '@/components/BeadTray';
import LengthMeter from '@/components/LengthMeter';
import PatternSheet from '@/components/PatternSheet';
import WordSheet from '@/components/WordSheet';
import Toast from '@/components/Toast';
import Sheet from '@/components/Sheet';
import CordPicker from '@/components/CordPicker';
import { lengthStatus } from '@/bracelet/length';
import { seamGroup } from '@/bracelet/hiasan';
import { useBuilder } from '@/builder/store';
import { findBead, getCatalog } from '@/catalog';
import type { Bead, Catalog, Strand } from '@/catalog';

// three.js besar: baru diunduh saat customer menekan "Lihat 3D".
const BraceletScene = dynamic(() => import('@/pack3d/BraceletScene').then(m => m.BraceletScene), {
  ssr: false,
  loading: () => <div role="status" className="flex h-full w-full items-center justify-center text-sm text-ink/60">Memuat 3D…</div>,
});

const TOAST_MS = 3000;
type SheetKind = 'pola' | 'kata' | 'ukuran' | '3d' | null;
// Mode titik sisip: memasang hiasan baru, atau memindahkan item yang sudah ada.
type GapMode = { kind: 'pasang'; beadId: string } | { kind: 'pindah'; uid: string } | null;

const btn = 'min-h-11 rounded-full border border-ink/20 px-4 text-[15px] font-semibold text-ink disabled:opacity-40';

// Badan editor untuk satu gelang; EditorClient membungkusnya dengan tab Gelang 1/2 di mode couple.
export default function EditorBody({ strand, catalog = getCatalog() }: { strand: Strand; catalog?: Catalog }) {
  const router = useRouter();
  const dispatch = useBuilder(s => s.dispatch);
  const message = useBuilder(s => s.message);
  const allPas = useBuilder(s => s.strands.every(x => lengthStatus(x, catalog).state === 'pas') && (s.mode !== 'couple' || s.strands.length === 2));
  const canUndo = useBuilder(s => s.history.length > 0);
  const [tab, setTab] = useState<TrayTab>('dasar');
  const [sheet, setSheet] = useState<SheetKind>(null);
  const [selectedUid, setSelectedUid] = useState<string>();
  const [menuUid, setMenuUid] = useState<string>();
  const [gapMode, setGapMode] = useState<GapMode>(null);

  useEffect(() => {
    if (message === undefined) return;
    const t = setTimeout(() => dispatch({ type: 'dismissMessage' }), TOAST_MS);
    return () => clearTimeout(t);
  }, [message, dispatch]);

  const isBase = (beadId: string) => findBead(catalog, beadId).layer === 'dasar';
  // Manik dasar sesudah uid itu searah urutan gelang, berputar ke awal; tanpa uid itu, manik dasar pertama.
  function nextBaseUid(s: Strand, uid: string): string | undefined {
    const from = s.items.findIndex(it => it.uid === uid); // -1: mulai dari indeks 0
    for (let k = 1; k <= s.items.length; k++) {
      const it = s.items[(from + k) % s.items.length];
      if (isBase(it.beadId)) return it.uid;
    }
    return undefined;
  }

  const status = lengthStatus(strand, catalog);
  const menuItem = strand.items.find(it => it.uid === menuUid);
  const seamWord = seamGroup(strand)?.map(it => findBead(catalog, it.beadId).letter ?? '').join('');

  // Mode kuas: tiap tap baki mengganti satu manik dasar (yang dipilih, atau yang pertama),
  // lalu pilihan pindah ke manik dasar berikutnya searah gelang, berputar di ujung.
  // Panjang gelang tidak berubah, jadi tap berulang mewarnai manik demi manik.
  function pickBead(bead: Bead) {
    if (tab === 'dasar') {
      const selected = strand.items.findIndex(it => it.uid === selectedUid && isBase(it.beadId));
      const at = selected >= 0 ? selected : strand.items.findIndex(it => isBase(it.beadId));
      if (at < 0) {
        dispatch({ type: 'tapBase', beadId: bead.id });
        return;
      }
      const uid = strand.items[at].uid;
      dispatch({ type: 'tapBase', beadId: bead.id, atIndex: at });
      if (!bead.available) return;
      // Penggantian menjaga uid; baca gelang terbaru karena panjang bisa disesuaikan ulang.
      const s = useBuilder.getState();
      setSelectedUid(nextBaseUid(s.strands[s.active] ?? strand, uid));
    } else {
      setMenuUid(undefined);
      setGapMode(m => (m?.kind === 'pasang' && m.beadId === bead.id ? null : { kind: 'pasang', beadId: bead.id }));
    }
  }

  function tapBeadOnRing(uid: string, index: number) {
    const item = strand.items[index];
    if (findBead(catalog, item.beadId).layer === 'hiasan') {
      setMenuUid(uid);
    } else if (tab === 'dasar') {
      setSelectedUid(s => (s === uid ? undefined : uid));
    }
  }

  function tapGap(g: number) {
    if (gapMode?.kind === 'pasang') {
      dispatch({ type: 'placeHiasan', beadId: gapMode.beadId, atIndex: g });
    } else if (gapMode?.kind === 'pindah') {
      const moved = strand.items.find(it => it.uid === gapMode.uid);
      const group = moved?.groupId === undefined ? [] : strand.items.map((it, i) => (it.groupId === moved.groupId ? i : -1)).filter(i => i >= 0);
      const own = strand.items.findIndex(it => it.uid === gapMode.uid);
      const before = (group.length > 0 ? group : [own]).filter(i => i >= 0 && i < g).length;
      dispatch({ type: 'move', uid: gapMode.uid, toIndex: g - before });
    }
    setGapMode(null);
  }

  return (
    <div className="flex flex-col gap-4 pb-6">
      <div className="sticky top-0 z-10 flex flex-col items-center gap-2 bg-white pb-2 pt-2">
        <div className="relative flex w-full justify-center">
          <button
            type="button"
            aria-label="Lihat 3D"
            disabled={strand.items.length === 0}
            onClick={() => setSheet('3d')}
            className="absolute left-0 top-0 flex h-11 w-11 items-center justify-center rounded-full border border-ink/20 text-sm font-semibold text-ink disabled:opacity-40"
          >
            3D
          </button>
          <button
            type="button"
            aria-label="Ubah tali & ukuran"
            onClick={() => setSheet('ukuran')}
            className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center rounded-full border border-ink/20 text-ink"
          >
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 8l3-3 15 15-3 3z" /><path d="M7 9l2 2M10 12l2 2M13 15l2 2" />
            </svg>
          </button>
        <BraceletView
          strand={strand}
          catalog={catalog}
          size={260}
          highlightUid={selectedUid}
          onBeadTap={gapMode ? undefined : tapBeadOnRing}
          onGapTap={gapMode ? tapGap : undefined}
        />
        </div>
        <LengthMeter {...status} />
      </div>

      {gapMode && (
        <div className="flex items-center justify-between gap-2 rounded-2xl bg-soft px-4 py-2 text-sm text-ink">
          <span>Pilih titik di gelang</span>
          <button type="button" onClick={() => setGapMode(null)} className={btn}>Batal</button>
        </div>
      )}
      {menuItem && !gapMode && (
        <div role="group" aria-label={`Menu ${findBead(catalog, menuItem.beadId).name}`} className="flex items-center gap-2 rounded-2xl bg-soft px-4 py-2">
          <span className="mr-auto text-sm text-ink">{findBead(catalog, menuItem.beadId).name}</span>
          <button type="button" className={btn} onClick={() => { setGapMode({ kind: 'pindah', uid: menuItem.uid }); setMenuUid(undefined); }}>Pindah</button>
          <button type="button" className={btn} onClick={() => { dispatch({ type: 'remove', uid: menuItem.uid }); setMenuUid(undefined); }}>Hapus</button>
          <button type="button" aria-label="Tutup menu" className={btn} onClick={() => setMenuUid(undefined)}>×</button>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button type="button" className={btn} onClick={() => setSheet('pola')}><span aria-hidden="true">✨ </span>Isi pola</button>
        <button type="button" className={btn} disabled={!canUndo} onClick={() => dispatch({ type: 'undo' })}><span aria-hidden="true">↶ </span>Undo</button>
        <button type="button" className={btn} onClick={() => dispatch({ type: 'clear' })}>Kosongkan</button>
      </div>
      {tab === 'dasar' && (
        <p className="text-sm text-ink/60">Tap warna untuk mengganti manik satu per satu. Tap manik di gelang untuk mulai dari situ.</p>
      )}

      <BeadTray
        catalog={catalog}
        tab={tab}
        onTab={t => { setTab(t); setGapMode(null); }}
        onPick={pickBead}
        onWord={() => setSheet('kata')}
        pendingId={gapMode?.kind === 'pasang' ? gapMode.beadId : undefined}
      />

      <button
        type="button"
        disabled={!allPas}
        onClick={() => router.push('/kartu')}
        className="min-h-12 w-full rounded-full bg-ink px-6 text-[15px] font-semibold text-white disabled:opacity-40"
      >
        Lanjut
      </button>

      {sheet === 'pola' && (
        <PatternSheet
          catalog={catalog}
          onClose={() => setSheet(null)}
          onApply={(beadIds, pattern) => { dispatch({ type: 'applyPattern', beadIds, pattern }); setSelectedUid(undefined); setSheet(null); }}
        />
      )}
      {sheet === 'ukuran' && (
        <Sheet title="Tali & ukuran" onClose={() => setSheet(null)}>
          <CordPicker
            catalog={catalog}
            value={{ cordId: strand.cordId, wristCm: strand.wristCm }}
            onChange={next => {
              if (next.cordId !== undefined) dispatch({ type: 'setCord', cordId: next.cordId });
              if (next.wristCm !== undefined) dispatch({ type: 'setWrist', wristCm: next.wristCm });
            }}
          />
        </Sheet>
      )}
      {sheet === '3d' && (
        <Sheet title="Gelang 3D" onClose={() => setSheet(null)}>
          <div className="h-[320px] overflow-hidden rounded-3xl bg-[#FAF7F4]">
            <BraceletScene strand={strand} catalog={catalog} />
          </div>
          <p className="mt-2 text-center text-sm text-ink/60">Geser untuk memutar. Warna dan kilap manik masih perkiraan.</p>
        </Sheet>
      )}
      {sheet === 'kata' && (
        <WordSheet
          initial={seamWord || undefined}
          onClose={() => setSheet(null)}
          onSubmit={text => { dispatch({ type: 'insertWord', text, atIndex: -1 }); setSheet(null); }}
        />
      )}
      {message !== undefined && <Toast message={message} />}
    </div>
  );
}
