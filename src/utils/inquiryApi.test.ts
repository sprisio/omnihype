import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatInquiryReference,
  isAdminEmail,
  parseInquiryPayload,
  parseInquiryStatus,
  parsePositiveIntId,
} from './inquiryApi.ts';

test('parseInquiryPayload accepts valid creator and brand inquiries and normalizes whitespace/email', () => {
  const creatorResult = parseInquiryPayload({
    role: 'creator',
    fullName: '  Maya Lin  ',
    email: '  MAYA@CreatorStudio.COM ',
    handleOrCompany: '  @mayalin  ',
    message: '  Seeking flagship fashion and tech partnerships across Q3 and Q4.  ',
  });

  assert.equal(creatorResult.ok, true);
  if (creatorResult.ok) {
    assert.deepEqual(creatorResult.data, {
      role: 'creator',
      fullName: 'Maya Lin',
      email: 'maya@creatorstudio.com',
      handleOrCompany: '@mayalin',
      message: 'Seeking flagship fashion and tech partnerships across Q3 and Q4.',
    });
  }

  const brandResult = parseInquiryPayload({
    role: 'brand',
    fullName: 'Elena Vance',
    email: 'elena@maisonvaleur.com',
    handleOrCompany: 'Maison Valeur',
    message: 'Launching a global creator campaign for our autumn fragrance debut.',
  });

  assert.equal(brandResult.ok, true);
});

test('parseInquiryPayload rejects invalid roles, non-string fields, and oversized inputs', () => {
  const badRole = parseInquiryPayload({
    role: 'admin',
    fullName: 'Test User',
    email: 'test@example.com',
    handleOrCompany: '@test',
    message: 'Valid length inquiry message here.',
  });
  assert.equal(badRole.ok, false);

  const nonStringPayload = parseInquiryPayload({
    role: 'creator',
    fullName: { $gt: '' },
    email: 'test@example.com',
    handleOrCompany: '@test',
    message: 'Valid length inquiry message here.',
  });
  assert.equal(nonStringPayload.ok, false);

  const oversized = parseInquiryPayload({
    role: 'brand',
    fullName: 'A'.repeat(150),
    email: 'brand@example.com',
    handleOrCompany: 'Acme',
    message: 'Valid length inquiry message here.',
  });
  assert.equal(oversized.ok, false);
  if (!oversized.ok) {
    assert.ok(oversized.fields?.fullName);
  }
});

test('parseInquiryStatus, parsePositiveIntId, formatInquiryReference, and isAdminEmail behave strictly', () => {
  assert.equal(parseInquiryStatus('REVIEWED'), 'reviewed');
  assert.equal(parseInquiryStatus('invalid'), null);
  assert.equal(parseInquiryStatus(null), null);

  assert.equal(parsePositiveIntId('42'), 42);
  assert.equal(parsePositiveIntId('0'), null);
  assert.equal(parsePositiveIntId('-5'), null);
  assert.equal(parsePositiveIntId('12abc'), null);

  assert.equal(formatInquiryReference(7), 'OHM-0007');
  assert.equal(formatInquiryReference(1024), 'OHM-1024');

  assert.equal(isAdminEmail('PATHAKDEEPANSHU88@gmail.com'), true);
  assert.equal(isAdminEmail('other@example.com'), false);
  assert.equal(isAdminEmail('lead@agency.com', 'lead@agency.com'), true);
});
