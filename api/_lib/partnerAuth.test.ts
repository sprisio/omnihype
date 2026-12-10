import assert from 'node:assert/strict';
import test from 'node:test';
import { verifyPartnerKey } from './partnerAuth';

test('verifyPartnerKey accepts exact matching passkeys and trims outer whitespace', () => {
  assert.equal(verifyPartnerKey('omni-secret-2026', 'omni-secret-2026'), true);
  assert.equal(verifyPartnerKey('  omni-secret-2026  ', 'omni-secret-2026'), true);
});

test('verifyPartnerKey rejects mismatched, empty, or unconfigured keys safely', () => {
  assert.equal(verifyPartnerKey('wrong-key', 'omni-secret-2026'), false);
  assert.equal(verifyPartnerKey('short', 'much-longer-secret-key'), false);
  assert.equal(verifyPartnerKey('', 'omni-secret-2026'), false);
  assert.equal(verifyPartnerKey('omni-secret-2026', ''), false);
  assert.equal(verifyPartnerKey(undefined, 'omni-secret-2026'), false);
  assert.equal(verifyPartnerKey('omni-secret-2026', undefined), false);
});
