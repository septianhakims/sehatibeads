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
