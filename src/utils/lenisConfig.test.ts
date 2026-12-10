import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createLenisOptions,
  easeOutExpo,
  parseInternalAnchorId,
  shouldEnableLenis,
} from './lenisConfig';

test('shouldEnableLenis disables smooth scroll when prefers-reduced-motion is active', () => {
  assert.equal(shouldEnableLenis(false), true);
  assert.equal(shouldEnableLenis(true), false);
});

test('createLenisOptions returns smooth damped settings', () => {
  const opts = createLenisOptions();
  assert.equal(opts.lerp, 0.08);
  assert.equal(opts.duration, 1.2);
  assert.equal(opts.smoothWheel, true);
});

test('easeOutExpo maps [0, 1] monotonically to [0, 1]', () => {
  assert.equal(easeOutExpo(0), 0);
  assert.equal(easeOutExpo(1), 1);
  const mid = easeOutExpo(0.5);
  assert.ok(mid > 0.9 && mid < 1);
});

test('parseInternalAnchorId extracts valid section IDs and ignores non-anchor hrefs', () => {
  assert.equal(parseInternalAnchorId('#services'), 'services');
  assert.equal(parseInternalAnchorId('#philosophy'), 'philosophy');
  assert.equal(parseInternalAnchorId('#'), null);
  assert.equal(parseInternalAnchorId(''), null);
  assert.equal(parseInternalAnchorId(null), null);
  assert.equal(parseInternalAnchorId('mailto:hello@omnihypemedia.com'), null);
  assert.equal(parseInternalAnchorId('https://instagram.com'), null);
});
