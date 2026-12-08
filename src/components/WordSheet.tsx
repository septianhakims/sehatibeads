'use client';

import { useState } from 'react';
import Sheet from './Sheet';

// initial = kata yang sudah ada di sambungan; kalau ada, kata itu diganti (tombol "Ganti").
interface Props { onSubmit: (text: string) => void; onClose: () => void; initial?: string }

export default function WordSheet({ onSubmit, onClose, initial }: Props) {
  const [text, setText] = useState(initial ?? '');
  return (
    <Sheet title="Ketik nama" onClose={onClose}>
      <form
        className="flex flex-col gap-3"
        onSubmit={e => { e.preventDefault(); if (text.trim()) onSubmit(text); }}
      >
        <label className="flex flex-col gap-1 text-sm text-ink">
          Nama atau kata
          <input
            value={text}
            onChange={e => setText(e.target.value)}
            autoComplete="off"
            className="min-h-11 rounded-xl border border-ink/20 px-3 text-base text-ink"
          />
        </label>
        <button
          type="submit"
          disabled={!text.trim()}
          className="min-h-12 w-full rounded-full bg-ink px-6 text-[15px] font-semibold text-white disabled:opacity-40"
        >
          {initial ? 'Ganti' : 'Masukkan'}
        </button>
      </form>
    </Sheet>
  );
}
