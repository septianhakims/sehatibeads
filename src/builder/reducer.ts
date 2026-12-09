import { findBead, makeUid, taliBead } from '@/catalog';
import type { Catalog, Strand } from '@/catalog';
import { ERROR_TEXT, insertWord, insertWordCentered, moveItem, placeHiasan, removeItem } from '@/bracelet/hiasan';
import type { EditResult } from '@/bracelet/hiasan';
import { makePartner } from '@/bracelet/partner';
import { buildBase } from '@/bracelet/pattern';
import type { ModelId, PatternId } from '@/bracelet/pattern';
import { firstAvailableBase, resizeBase } from '@/bracelet/resize';

export type Mode = 'single' | 'couple';
export interface CardChoice { kind: 'biasa' | 'foto'; photoUrl?: string; text?: string; crop?: { x: number; y: number; zoom: number } }
export interface BuilderState {
  mode: Mode; active: 0 | 1;            // gelang aktif (1 hanya untuk couple)
  strands: Strand[];                    // panjang 1 (single) atau 2 (couple)
  source?: { kind: 'koleksi' | 'inspirasi' | 'bantu' | 'nol'; slug?: string };
  card: CardChoice; history: Strand[][]; message?: string;  // message = teks ERROR_TEXT terakhir, untuk toast
}
export type Action =
  | { type: 'start'; mode: Mode; strand: Strand; partner?: Strand; source: BuilderState['source'] }
  | { type: 'setCord'; cordId: string } | { type: 'setWrist'; wristCm: number }
  | { type: 'applyPattern'; beadIds: string[]; pattern: PatternId; seed?: number; model?: ModelId }
  | { type: 'tapBase'; beadId: string; atIndex?: number }
  | { type: 'placeHiasan'; beadId: string; atIndex: number }
  | { type: 'insertWord'; text: string; atIndex: number }        // atIndex -1 = terpusat (insertWordCentered)
  | { type: 'move'; uid: string; toIndex: number } | { type: 'remove'; uid: string }
  | { type: 'makePartner' } | { type: 'setActive'; index: 0 | 1 }
  | { type: 'setCard'; card: CardChoice } | { type: 'undo' } | { type: 'clear' } | { type: 'dismissMessage' };

export const HISTORY_LIMIT = 30;

export const initialState: BuilderState = { mode: 'single', active: 0, strands: [], card: { kind: 'biasa' }, history: [] };

// Ganti strand aktif dan dorong snapshot lama ke riwayat.
function commit(state: BuilderState, strands: Strand[], active: 0 | 1 = state.active): BuilderState {
  const history = [...state.history, state.strands].slice(-HISTORY_LIMIT);
  return { ...state, strands, active, history, message: undefined };
}

function withActive(state: BuilderState, next: Strand): BuilderState {
  return commit(state, state.strands.map((s, i) => (i === state.active ? next : s)));
}

function errorText(r: Extract<EditResult, { ok: false }>): string {
  const text = ERROR_TEXT[r.reason];
  return r.missing && r.missing.length > 0 ? text + r.missing.join(', ') : text;
}

function applyEdit(state: BuilderState, strand: Strand, result: EditResult): BuilderState {
  if (!result.ok) return { ...state, message: errorText(result) };
  if (result.strand === strand) return state;
  return withActive(state, result.strand);
}

export function reduce(state: BuilderState, action: Action, catalog: Catalog): BuilderState {
  switch (action.type) {
    case 'start': // desain baru: kartu juga mulai dari awal (tanpa foto/teks desain sebelumnya)
      return { ...state, mode: action.mode, strands: action.mode === 'couple' && action.partner ? [action.strand, action.partner] : [action.strand], source: action.source, active: 0, history: [], message: undefined, card: { kind: 'biasa' } };
    case 'setCard':
      return { ...state, card: action.card };
    case 'dismissMessage':
      return state.message === undefined ? state : { ...state, message: undefined };
    case 'setActive':
      if (state.mode !== 'couple' || !state.strands[action.index]) return state;
      return { ...state, active: action.index };
    case 'undo': {
      if (state.history.length === 0) return state;
      const strands = state.history[state.history.length - 1];
      const active = Math.min(state.active, strands.length - 1) as 0 | 1;
      return { ...state, strands, active, history: state.history.slice(0, -1), message: undefined };
    }
    case 'makePartner': {
      if (state.mode !== 'couple' || state.strands.length === 0) return state;
      return commit(state, [state.strands[0], makePartner(state.strands[0], catalog)], 1);
    }
  }

  const strand = state.strands[state.active];
  if (!strand) return state;

  switch (action.type) {
    case 'setCord':
      if (action.cordId === strand.cordId) return state;
      return withActive(state, resizeBase({ ...strand, cordId: action.cordId }, catalog));
    case 'setWrist':
      if (action.wristCm === strand.wristCm) return state;
      return withActive(state, resizeBase({ ...strand, wristCm: action.wristCm }, catalog));
    case 'applyPattern': {
      const next = buildBase(strand, action.beadIds, action.pattern, catalog, action.seed, action.model);
      if (next === strand) return { ...state, message: ERROR_TEXT.habis };
      return withActive(state, next);
    }
    case 'tapBase': {
      const bead = findBead(catalog, action.beadId);
      if (bead.layer !== 'dasar') return state;
      if (!bead.available) return { ...state, message: ERROR_TEXT.habis };
      const at = action.atIndex;
      const target = at === undefined ? undefined : strand.items[at];
      const replaceable = target !== undefined && findBead(catalog, target.beadId).layer === 'dasar';
      if (replaceable && target.beadId === action.beadId) return state;
      const items = replaceable
        ? strand.items.map((it, i) => (i === at ? { ...it, beadId: action.beadId } : it))
        : [...strand.items, { uid: makeUid(), beadId: action.beadId }];
      return withActive(state, resizeBase({ ...strand, items }, catalog));
    }
    case 'placeHiasan':
      return applyEdit(state, strand, placeHiasan(strand, action.beadId, action.atIndex, catalog));
    case 'insertWord':
      return applyEdit(
        state,
        strand,
        action.atIndex === -1 ? insertWordCentered(strand, action.text, catalog) : insertWord(strand, action.text, action.atIndex, catalog),
      );
    case 'move': {
      const next = moveItem(strand, action.uid, action.toIndex, catalog);
      return next === strand ? state : withActive(state, next);
    }
    case 'remove': {
      const next = removeItem(strand, action.uid, catalog);
      return next === strand ? state : withActive(state, next);
    }
    case 'clear': {
      // Kosong = tali polos (keputusan pemilik 2026-12-09). Katalog tanpa tali kosong: polos satu warna.
      const base = taliBead(catalog) ?? firstAvailableBase(catalog);
      if (!base) return state;
      return withActive(state, buildBase({ ...strand, items: [] }, [base.id], 'seling', catalog));
    }
  }
}
