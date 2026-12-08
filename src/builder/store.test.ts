import { beforeEach, expect, test } from 'vitest';
import { buildBase } from '@/bracelet/pattern';
import { strandOf } from '@/bracelet/test-utils';
import { getCatalog } from '@/catalog';
import { initialState } from './reducer';
import { useBuilder } from './store';

beforeEach(() => {
  sessionStorage.clear();
  useBuilder.setState(initialState);
});

test('dispatch updates state and persists without history', () => {
  const cat = getCatalog();
  const strand = buildBase(strandOf('senar', 16, []), ['pink', 'mutiara'], 'seling', cat);
  useBuilder.getState().dispatch({ type: 'start', mode: 'single', strand, source: { kind: 'nol' } });
  useBuilder.getState().dispatch({ type: 'clear' });
  expect(useBuilder.getState().strands).toHaveLength(1);
  expect(useBuilder.getState().history).toHaveLength(1);
  const saved = JSON.parse(sessionStorage.getItem('sehati-builder') as string);
  expect(saved.state.strands).toHaveLength(1);
  expect(saved.state).not.toHaveProperty('history');
  expect(saved.state).not.toHaveProperty('message');
});

test('data: photoUrl is not persisted', () => {
  useBuilder.getState().dispatch({ type: 'setCard', card: { kind: 'foto', photoUrl: 'data:image/png;base64,AAAA', text: 'hai' } });
  const saved = JSON.parse(sessionStorage.getItem('sehati-builder') as string);
  expect(saved.state.card.photoUrl).toBeUndefined();
  expect(saved.state.card.text).toBe('hai');
});

const save = (state: unknown, version = 1) => sessionStorage.setItem('sehati-builder', JSON.stringify({ state, version }));

test('rehidrasi membuang gelang yang memakai manik tidak dikenal', async () => {
  save({ mode: 'couple', active: 1, strands: [
    { cordId: 'senar', wristCm: 16, items: [{ uid: 'a', beadId: 'pink' }] },
    { cordId: 'senar', wristCm: 16, items: [{ uid: 'b', beadId: 'tidak-ada' }] },
  ], card: { kind: 'biasa', text: 'hai' } });
  await useBuilder.persist.rehydrate();
  const s = useBuilder.getState();
  expect(s.strands).toEqual([]);
  expect(s.mode).toBe('single');
  expect(s.active).toBe(0);
  expect(s.card).toEqual({ kind: 'biasa', text: 'hai' });
});

test('rehidrasi membuang gelang dengan tali tidak dikenal atau bentuk rusak', async () => {
  save({ mode: 'single', active: 0, strands: [{ cordId: 'kawat', wristCm: 16, items: [{ uid: 'a', beadId: 'pink' }] }] });
  await useBuilder.persist.rehydrate();
  expect(useBuilder.getState().strands).toEqual([]);
  save({ mode: 'single', active: 0, strands: [{ cordId: 'senar', wristCm: 16 }] });
  await useBuilder.persist.rehydrate();
  expect(useBuilder.getState().strands).toEqual([]);
});

test('rehidrasi data sah (termasuk versi lama) tetap utuh', async () => {
  const strand = { cordId: 'senar', wristCm: 16, items: [{ uid: 'a', beadId: 'pink' }] };
  save({ mode: 'single', active: 0, strands: [strand], card: { kind: 'biasa' } }, 0);
  await useBuilder.persist.rehydrate();
  expect(useBuilder.getState().strands).toEqual([strand]);
  expect(typeof useBuilder.getState().dispatch).toBe('function');
  expect(useBuilder.persist.getOptions().version).toBe(1);
});
