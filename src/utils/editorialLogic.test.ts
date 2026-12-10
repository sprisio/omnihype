import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateParagraphIllumination,
  getActivePolaroidPair,
  getNextCycleIndex,
  hasValidationErrors,
  validateInquiryForm,
  type PolaroidSlide,
} from './editorialLogic';

const MOCK_SLIDES: PolaroidSlide[] = [
  { id: '1', src: '/a.jpg', alt: 'A', caption: 'A', location: 'LA' },
  { id: '2', src: '/b.jpg', alt: 'B', caption: 'B', location: 'NYC' },
  { id: '3', src: '/c.jpg', alt: 'C', caption: 'C', location: 'Paris' },
  { id: '4', src: '/d.jpg', alt: 'D', caption: 'D', location: 'London' },
];

test('getNextCycleIndex wraps cleanly around array length', () => {
  assert.equal(getNextCycleIndex(0, 4), 1);
  assert.equal(getNextCycleIndex(3, 4), 0);
  assert.equal(getNextCycleIndex(-1, 4), 0);
  assert.equal(getNextCycleIndex(2, 0), 0);
});

test('getActivePolaroidPair always returns two distinct photographs when multiple slides exist', () => {
  for (let i = 0; i < MOCK_SLIDES.length; i++) {
    const pair = getActivePolaroidPair(MOCK_SLIDES, i);
    assert.ok(pair);
    assert.notEqual(pair.primary.id, pair.secondary.id);
  }
  assert.equal(getActivePolaroidPair([], 0), null);
});

test('calculateParagraphIllumination peaks at viewport center and dims at edges', () => {
  const center = calculateParagraphIllumination(0.5);
  const entry = calculateParagraphIllumination(0);
  const exit = calculateParagraphIllumination(1);
  const nearCenter = calculateParagraphIllumination(0.45);
  const outerBand = calculateParagraphIllumination(0.2);

  assert.equal(center, 1);
  assert.equal(entry, 0.28);
  assert.equal(exit, 0.28);
  assert.ok(nearCenter > 0.85 && nearCenter < 1);
  assert.ok(outerBand < 0.55 && outerBand > 0.28);
});

test('validateInquiryForm rejects empty and malformed inputs with role-aware messages', () => {
  const creatorErrors = validateInquiryForm({
    role: 'creator',
    fullName: '',
    email: 'invalid-email',
    handleOrCompany: '',
    message: 'too short',
  });

  assert.equal(hasValidationErrors(creatorErrors), true);
  assert.ok(creatorErrors.fullName);
  assert.ok(creatorErrors.email);
  assert.match(creatorErrors.handleOrCompany ?? '', /handle/i);
  assert.ok(creatorErrors.message);

  const brandErrors = validateInquiryForm({
    role: 'brand',
    fullName: 'Jordan Vance',
    email: 'jordan@atelier.co',
    handleOrCompany: '',
    message: 'Looking for Q3 flagship creator ambassadors across Europe and North America.',
  });

  assert.equal(hasValidationErrors(brandErrors), true);
  assert.match(brandErrors.handleOrCompany ?? '', /brand/i);
});

test('validateInquiryForm passes valid submissions cleanly', () => {
  const errors = validateInquiryForm({
    role: 'creator',
    fullName: 'Elena Rostova',
    email: 'elena@rostovastudio.com',
    handleOrCompany: '@elenarostova',
    message: 'Represented creator with 1.8M cross-platform audience seeking global partnerships.',
  });

  assert.equal(hasValidationErrors(errors), false);
});
