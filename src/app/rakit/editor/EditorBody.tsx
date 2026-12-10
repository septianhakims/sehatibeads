'use client';

import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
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
import { topGapIndex } from '@/bracelet/layout';
import { guessModel } from '@/bracelet/pattern';
import { useBuilder } from '@/builder/store';
import { findBead, getCatalog, hasBeads } from '@/catalog';
import { orderQuote, rupiah } from '@/order/price';
import type { Bead, Catalog, Strand } from '@/catalog';

// three.js besar: baru diunduh saat customer menekan "Lihat 3D".
const BraceletScene = dynamic(() => import('@/pack3d/BraceletScene').then(m => m.BraceletScene), {
  ssr: false,
  loading: () => <div role="status" className="flex h-full w-full items-center justify-center text-sm text-ink/60">Memuat 3D…</div>,
});

const TOAST_MS = 3000;
type SheetKind = 'pola' | 'kata' | 'ukuran' | '3d' | 'kosongkan' | null;
// Mode titik sisip: memindahkan item yang sudah ada ke titik yang ditap.
type GapMode = { kind: 'pindah'; uid: string } | null;

const btn = 'min-h-11 rounded-full border border-ink/20 px-4 text-[15px] font-semibold text-ink disabled:opacity-40';
const iconBtn = 'flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ink/20 text-ink disabled:opacity-40';
const LANJUT_HINT_ID = 'editor-lanjut-hint';

// Ikon garis 24×24 (gaya Lucide), mewarisi warna teks.
function Icon({ children }: { children: ReactNode }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

// Badan editor untuk satu gelang; EditorClient membungkusnya dengan tab Gelang 1/2 di mode couple.
export default function EditorBody({ strand, catalog = getCatalog() }: { strand: Strand; catalog?: Catalog }) {
  const router = useRouter();
  const dispatch = useBuilder(s => s.dispatch);
  const message = useBuilder(s => s.message);
  // Bisa lanjut kalau semua gelang pas panjangnya dan punya manik (gelang yang cuma tali dianggap kosong).
  const allPas = useBuilder(s =>
    s.strands.every(x => lengthStatus(x, catalog).state === 'pas' && hasBeads(x, catalog)) && (s.mode !== 'couple' || s.strands.length === 2));
  const canUndo = useBuilder(s => s.history.length > 0);
  // Harga berjalan (harga model + hiasan); muncul begitu semua gelang punya manik.
  const total = useBuilder(s =>
    s.strands.every(x => hasBeads(x, catalog)) ? orderQuote(s, catalog)?.total ?? null : null);
  const couple = useBuilder(s => s.mode === 'couple');
  // Alasan Lanjut masih nonaktif, supaya pembeli tahu apa yang kurang.
  const lanjutHint = useBuilder(s => {
    if (s.mode === 'couple' && s.strands.length < 2) return 'Buat gelang pasangannya dulu.';
    const active = s.strands[s.active] ?? strand;
    if (!hasBeads(active, catalog)) return 'Gelangnya masih kosong. Tambah manik dulu.';
    if (lengthStatus(active, catalog).state !== 'pas') return 'Panjang gelang belum pas. Isi pola atau tambah manik dulu.';
    if (!s.strands.every(x => hasBeads(x, catalog))) return 'Gelang satunya masih kosong.';
    if (!s.strands.every(x => lengthStatus(x, catalog).state === 'pas')) return 'Panjang gelang satunya belum pas.';
    return undefined;
  });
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
  const empty = !hasBeads(strand, catalog);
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
      // Hiasan langsung terpasang di titik atas gelang (sambungan dan nama ada di bawah),
      // lalu menunya terbuka supaya bisa langsung dipindah atau dihapus.
      const before = new Set(strand.items.map(it => it.uid));
      dispatch({ type: 'placeHiasan', beadId: bead.id, atIndex: topGapIndex(strand, catalog) });
      const s = useBuilder.getState();
      const added = (s.strands[s.active] ?? strand).items.find(it => !before.has(it.uid));
      setGapMode(null);
      setMenuUid(added?.uid);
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

  // Pindahkan item (beserta kata/grupnya) ke titik sisip g; indeks tujuan dikurangi item grup yang ada di depan g.
  function moveToGap(uid: string, g: number) {
    const moved = strand.items.find(it => it.uid === uid);
    const group = moved?.groupId === undefined ? [] : strand.items.map((it, i) => (it.groupId === moved.groupId ? i : -1)).filter(i => i >= 0);
    const own = strand.items.findIndex(it => it.uid === uid);
    const before = (group.length > 0 ? group : [own]).filter(i => i >= 0 && i < g).length;
    dispatch({ type: 'move', uid, toIndex: g - before });
  }

  function tapGap(g: number) {
    if (gapMode?.kind === 'pindah') moveToGap(gapMode.uid, g);
    setGapMode(null);
  }

  return (
    <div className="flex flex-col gap-4 pb-6">
      <div className="sticky top-0 z-10 flex flex-col items-center gap-2 bg-white pb-2 pt-2">
        <div className="relative flex w-full justify-center">
          <button
            type="button"
            aria-label="Lihat 3D"
            disabled={empty}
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
          canDrag={uid => { const it = strand.items.find(x => x.uid === uid); return it !== undefined && !isBase(it.beadId); }}
          onDragMove={(uid, g) => { moveToGap(uid, g); setMenuUid(uid); }}
        />
        </div>
        <LengthMeter {...status} />
        {/* Bilah mode dan menu hiasan ikut menempel di atas, jadi tetap terlihat walau halaman digulir. */}
        {gapMode && (
          <div className="flex w-full items-center justify-between gap-2 rounded-2xl bg-soft px-4 py-2 text-sm text-ink">
            <span>Tap titik pink di gelang</span>
            <button type="button" onClick={() => setGapMode(null)} className={btn}>Batal</button>
          </div>
        )}
        {menuItem && !gapMode && (
          <div role="group" aria-label={`Menu ${findBead(catalog, menuItem.beadId).name}`} className="flex w-full flex-wrap items-center gap-2 rounded-2xl bg-soft px-4 py-2">
            <p className="order-last w-full text-xs text-ink/70">Tahan lalu seret hiasannya di gelang buat mindahin.</p>
            <span className="mr-auto text-sm text-ink">{findBead(catalog, menuItem.beadId).name}</span>
            <button type="button" className={btn} onClick={() => { setGapMode({ kind: 'pindah', uid: menuItem.uid }); setMenuUid(undefined); }}>Pindah</button>
            <button type="button" className={btn} onClick={() => { dispatch({ type: 'remove', uid: menuItem.uid }); setMenuUid(undefined); }}>Hapus</button>
            <button type="button" aria-label="Tutup menu" className={iconBtn} onClick={() => setMenuUid(undefined)}>
              <Icon><path d="M18 6 6 18" /><path d="m6 6 12 12" /></Icon>
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setSheet('pola')}
          className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full border border-accent bg-soft px-4 text-[15px] font-semibold text-ink"
        >
          <Icon><path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.14-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.14a.5.5 0 0 1 .96 0l1.58 6.14a2 2 0 0 0 1.44 1.44l6.14 1.58a.5.5 0 0 1 0 .96l-6.14 1.58a2 2 0 0 0-1.44 1.44l-1.58 6.14a.5.5 0 0 1-.96 0z" /></Icon>
          Isi pola
        </button>
        <button type="button" aria-label="Undo" title="Undo" className={iconBtn} disabled={!canUndo} onClick={() => dispatch({ type: 'undo' })}>
          <Icon><path d="M9 14 4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" /></Icon>
        </button>
        <button type="button" aria-label="Kosongkan" title="Kosongkan" className={iconBtn} disabled={empty} onClick={() => setSheet('kosongkan')}>
          <Icon><path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></Icon>
        </button>
      </div>
      {tab === 'dasar' && (
        <p className="text-sm text-ink/60">Tap warna (atau Tali kosong) untuk mengganti manik satu per satu. Tap manik di gelang untuk mulai dari situ.</p>
      )}

      <BeadTray
        catalog={catalog}
        tab={tab}
        onTab={t => { setTab(t); setGapMode(null); }}
        onPick={pickBead}
        onWord={() => setSheet('kata')}
        cordColor={catalog.cords.find(c => c.id === strand.cordId)?.swatch}
      />

      <div className="flex flex-col gap-2">
        {total !== null && (
          <p className="flex items-baseline justify-between px-1 text-ink">
            <span className="text-sm text-ink/70">{couple ? 'Harga sepasang' : 'Harga gelang'}</span>
            <span className="font-semibold">{rupiah(total)}</span>
          </p>
        )}
        <button
          type="button"
          disabled={!allPas}
          aria-describedby={!allPas && lanjutHint ? LANJUT_HINT_ID : undefined}
          onClick={() => router.push('/kartu')}
          className="min-h-12 w-full rounded-full bg-ink px-6 text-[15px] font-semibold text-white disabled:opacity-40"
        >
          Lanjut
        </button>
        {!allPas && lanjutHint && <p id={LANJUT_HINT_ID} className="text-center text-sm text-ink/70">{lanjutHint}</p>}
      </div>

      {sheet === 'pola' && (
        <PatternSheet
          catalog={catalog}
          initialModel={guessModel(strand, catalog)}
          onClose={() => setSheet(null)}
          onApply={(beadIds, pattern, model) => { dispatch({ type: 'applyPattern', beadIds, pattern, model }); setSelectedUid(undefined); setSheet(null); }}
        />
      )}
      {sheet === 'kosongkan' && (
        <Sheet title="Kosongkan gelang?" onClose={() => setSheet(null)}>
          <p className="mb-4 text-[15px] text-ink/80">Semua manik, hiasan, dan nama dilepas, tinggal tali polos. Masih bisa dibalikin pakai Undo.</p>
          <button
            type="button"
            onClick={() => { dispatch({ type: 'clear' }); setSelectedUid(undefined); setMenuUid(undefined); setSheet(null); }}
            className="min-h-12 w-full rounded-full bg-ink px-6 text-[15px] font-semibold text-white"
          >
            Ya, kosongkan
          </button>
        </Sheet>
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
