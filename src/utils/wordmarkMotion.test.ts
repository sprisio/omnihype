import test from 'node:test';
import assert from 'node:assert/strict';
import { getLetterMagnifyState } from './wordmarkMotion';

test('getLetterMagnifyState returns resting state with crimson O and charcoal remaining letters', () => {
  assert.deepEqual(getLetterMagnifyState(0, null), {
    scale: 1,
    y: 0,
    color: '#C81E25',
  });
  assert.deepEqual(getLetterMagnifyState(2, null), {
    scale: 1,
    y: 0,
    color: '#0D1117',
  });
});

test('getLetterMagnifyState magnifies hovered letter in crimson and softly lifts neighbors', () => {
  const hovered = getLetterMagnifyState(3, 3);
  const leftNeighbor = getLetterMagnifyState(2, 3);
  const rightNeighbor = getLetterMagnifyState(4, 3);
  const leadingO = getLetterMagnifyState(0, 3);

  assert.equal(hovered.scale, 1.32);
  assert.equal(hovered.color, '#C81E25');
  assert.equal(leftNeighbor.scale, 1.1);
  assert.equal(leftNeighbor.color, '#0D1117');
  assert.equal(rightNeighbor.scale, 1.1);
  assert.equal(leadingO.scale, 1);
  assert.equal(leadingO.color, '#C81E25');
});

test('getLetterMagnifyState keeps crimson color without scaling when reduced motion is enabled', () => {
  const hovered = getLetterMagnifyState(1, 1, true);
  assert.deepEqual(hovered, {
    scale: 1,
    y: 0,
    color: '#C81E25',
  });
});
