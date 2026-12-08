'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Shell from '@/components/Shell';
import BraceletView from '@/components/BraceletView';
import { ERROR_TEXT, checkWord } from '@/bracelet/hiasan';
import { suggestDesigns } from '@/bracelet/suggest';
import type { Vibe } from '@/bracelet/suggest';
import { useBuilder } from '@/builder/store';
import { getCatalog, isValidWristCm } from '@/catalog';
import type { Strand } from '@/catalog';

const VIBES: { id: Vibe; label: string }[] = [
  { id: 'kalem', label: 'Kalem' },
  { id: 'ceria', label: 'Ceria' },
  { id: 'couple', label: 'Couple' },
];

const NAME_MAX = 12;

type Mode = 'single' | 'couple';
// Usulan beserta mode saat "Lihat usulan" ditekan, agar "Pakai desain ini" tidak memakai jawaban baru.
interface Shown { strands: Strand[]; mode: Mode; note?: string }

function nameNote(r: Exclude<ReturnType<typeof checkWord>, { ok: true }>): string {
  const why =
    r.reason === 'huruf-tidak-ada' ? ERROR_TEXT['huruf-tidak-ada'] + (r.missing ?? []).join(', ')
      : r.reason === 'terlalu-panjang' ? 'terlalu panjang untuk gelang ini'
        : ERROR_TEXT.habis;
  return `Nama tidak dipakai — ${why}`;
}

const chip = (on: boolean) =>
  `min-h-11 rounded-full border px-4 text-[15px] font-semibold ${on ? 'border-accent bg-soft text-ink' : 'border-ink/20 text-ink'}`;

export default function BantuClient() {
  const router = useRouter();
  const params = useSearchParams();
  const dispatch = useBuilder(s => s.dispatch);
  const catalog = getCatalog();
  const isCouple = params.get('mode') === 'couple';

  const cordParam = params.get('cord');
  const wristParam = Number(params.get('wrist'));
  const cordOk = catalog.cords.some(c => c.id === cordParam && c.available);
  const wristOk = isValidWristCm(wristParam, catalog);
  const valid = cordOk && wristOk && cordParam !== null;

  useEffect(() => {
    if (!valid) router.replace(isCouple ? `/rakit/tali?next=${encodeURIComponent('/rakit/bantu?mode=couple')}` : '/rakit/tali?next=/rakit/bantu');
  }, [valid, isCouple, router]);

  const [vibe, setVibeRaw] = useState<Vibe | undefined>(isCouple ? 'couple' : undefined);
  const [favorite, setFavoriteRaw] = useState<string>();
  const [name, setNameRaw] = useState('');
  const [shown, setShown] = useState<Shown>();
  // Jawaban berubah: usulan lama tidak berlaku lagi.
  const setVibe = (v: Vibe) => { setVibeRaw(v); setShown(undefined); };
  const setFavorite = (id: string) => { setFavoriteRaw(id); setShown(undefined); };
  const setName = (v: string) => { setNameRaw(v); setShown(undefined); };

  const dasar = useMemo(() => catalog.beads.filter(b => b.layer === 'dasar' && b.available), [catalog]);

  if (!valid) return null;

  function suggest() {
    if (!vibe || !favorite || cordParam === null) return;
    const trimmed = name.trim();
    const check = trimmed ? checkWord(trimmed, { cordId: cordParam, wristCm: wristParam, items: [] }, catalog) : { ok: true as const };
    const strands = suggestDesigns(
      { vibe, favoriteBeadId: favorite, ...(trimmed && check.ok ? { name: trimmed } : {}), cordId: cordParam, wristCm: wristParam },
      catalog,
    );
    setShown({ strands, mode: isCouple || vibe === 'couple' ? 'couple' : 'single', ...(check.ok ? {} : { note: nameNote(check) }) });
  }

  function pick(strand: Strand) {
    if (!shown) return;
    dispatch({ type: 'start', mode: shown.mode, strand, source: { kind: 'bantu' } });
    router.push('/rakit/editor');
  }

  return (
    <Shell>
      <div className="flex flex-col gap-6 pb-8 pt-2">
        <h1 className="font-serif text-4xl font-semibold text-ink">Bantu aku pilih</h1>

        <section aria-labelledby="vibe-h" className="flex flex-col gap-3">
          <h2 id="vibe-h" className="font-serif text-2xl font-semibold text-ink">Kamu suka yang mana?</h2>
          <div className="flex flex-wrap gap-2">
            {VIBES.map(v => (
              <button key={v.id} type="button" aria-pressed={vibe === v.id} onClick={() => setVibe(v.id)} className={chip(vibe === v.id)}>
                {v.label}
              </button>
            ))}
          </div>
        </section>

        <section aria-labelledby="fav-h" className="flex flex-col gap-3">
          <h2 id="fav-h" className="font-serif text-2xl font-semibold text-ink">Warna favorit</h2>
          <div className="flex flex-wrap gap-2">
            {dasar.map(b => (
              <button
                key={b.id}
                type="button"
                aria-pressed={favorite === b.id}
                onClick={() => setFavorite(b.id)}
                className={`flex items-center gap-2 ${chip(favorite === b.id)}`}
              >
                <span aria-hidden="true" className="h-4 w-4 rounded-full border border-ink/20" style={{ backgroundColor: b.tone }} />
                {b.name}
              </button>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <label htmlFor="bantu-nama" className="font-serif text-2xl font-semibold text-ink">
            Nama atau inisial <span className="font-sans text-sm font-normal text-ink/70">(boleh dikosongkan)</span>
          </label>
          <input
            id="bantu-nama"
            type="text"
            maxLength={NAME_MAX}
            value={name}
            onChange={e => setName(e.target.value)}
            aria-describedby={shown?.note ? 'bantu-nama-catatan' : undefined}
            className="min-h-12 rounded-2xl border border-ink/20 px-4 text-ink"
          />
          {shown?.note && <p id="bantu-nama-catatan" role="status" className="text-sm text-ink">{shown.note}</p>}
        </section>

        <button
          type="button"
          disabled={!vibe || !favorite}
          onClick={suggest}
          className="min-h-12 w-full rounded-full bg-ink px-6 text-[15px] font-semibold text-white disabled:opacity-40"
        >
          Lihat usulan
        </button>

        {shown && shown.strands.length > 0 && (
          <section aria-label="Usulan desain" className="flex flex-col gap-5">
            {shown.strands.map((strand, i) => (
              <div key={i} className="flex flex-col items-center gap-3 rounded-2xl border border-ink/10 p-4">
                <BraceletView strand={strand} catalog={catalog} size={200} />
                <button
                  type="button"
                  onClick={() => pick(strand)}
                  className="min-h-12 w-full rounded-full border border-ink/30 px-6 text-[15px] font-semibold text-ink"
                >
                  Pakai desain ini
                </button>
              </div>
            ))}
          </section>
        )}
      </div>
    </Shell>
  );
}
